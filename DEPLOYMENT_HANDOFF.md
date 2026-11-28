# Beachside survey deployment handoff

**28 November 2026 · PostgreSQL and S3 image published to private ECR in Tokyo.** The immutable tag is the signed source commit `60cc99712d6f0b861359bd368dd94217de82fb33`. ECR returned the same manifest and image configuration as the tested Linux ARM64 image. Use this digest for the ECS task.

```text
977324179069.dkr.ecr.ap-northeast-1.amazonaws.com/beachside-survey@sha256:32530363e7914c0d21826e4f3d4ad8f68b83c6a6c63d4c4ca703a5017c7a3809
```

## Goal and definition of done

Deploy the Next.js and Payload survey to the personal AWS account in Tokyo using Beachside’s release pattern. Build one image per Git commit, push it to private ECR, and deploy that same image digest to ECS Fargate. A successful release serves the survey over HTTPS and preserves submissions in PostgreSQL and uploads in private S3 when an ECS task is replaced.

The product goal is for Customer Success to publish another survey without an engineering deployment. Signed-out respondents can submit answers and files, and staff can review each file against its question. A later integration should write one row per submission to a private Google Sheet. [Original requirements and architecture](HANDOFF.md)

## What is ready

- **Source.** The internal clone is at `~/Documents/projects/cms-test`. Commit `114395d` on `main` includes the production scripts, Dockerfile, SQLite migration, and configurable data directory.
- **Release test.** The published image connected to a disposable PostgreSQL 17.12 instance over verified TLS, applied the migration, and created all 41 tables. A signed-out respondent submitted zero hours and a PNG. PostgreSQL stored the answer and media link, and an S3 emulator stored the image. After replacing the app container, the staff login could read the original answers and image bytes. The migration and survey seed each ran once.
- **Previous SQLite release.** ECR tag `98fb28e866875428a3b44847e6808a80cf8b40dd` used SQLite and disk uploads. Its digest was `sha256:166a33a91a6eff2a81b742b957d492eaca68d9486f064ba0f942ab7ea12f6b5a`.
- **AWS.** CLI profile `personal` authenticated as IAM user `beachside-survey-deployer` in account `977324179069` and published the image to the `beachside-survey` repository in `ap-northeast-1`. The repository uses immutable tags. ECS deployment permissions are pending.

## Run the local app with S3 uploads

The local app uses the private Tokyo bucket `beachside-survey-uploads-977324179069-ap-northeast-1` for the `media` collection. Local development uses SQLite by default. The published image uses PostgreSQL in production and takes the upload bucket from `S3_BUCKET`.

**Verified against AWS.** The `personal` profile created the bucket as `beachside-survey-deployer`. All four Block Public Access settings are on, ownership is bucket-owner-enforced, and default encryption is SSE-S3 (AES-256). The [survey uploads IAM policy](infra/survey-uploads-access.json) scopes file operations to `media/`.

A signed-out submission to the local development server uploaded a synthetic PNG. Staff retrieved the same bytes through Payload, and a direct S3 read confirmed the stored contents. Anonymous downloads were denied through both Payload and S3. Deleting the test upload through Payload removed the S3 object.

For a database that already has disk uploads, copy those files under `media/` using their existing filenames before switching storage. This clone had no existing files to migrate.

The gitignored `demo/.env` in this clone includes the following settings alongside its existing `PAYLOAD_SECRET`. The AWS SDK reads credentials from the named profile.

```dotenv
S3_BUCKET=beachside-survey-uploads-977324179069-ap-northeast-1
AWS_REGION=ap-northeast-1
AWS_PROFILE=personal
```

Leaving `S3_BUCKET` unset selects disk storage. [Payload S3 adapter](https://payloadcms.com/docs/upload/storage-adapters#s3-storage)

## Connect the survey app to PostgreSQL

On 28 November 2026, the Tokyo CloudShell VPC environment `survey-setup` connected to the private RDS instance and ran the [login bootstrap](infra/survey-postgres-bootstrap.sql). A separate connection authenticated as `survey_app` to `beachside` over TLS 1.3 with hostname verification. The login has permission to create tables in the public schema. The initial Payload migration created all 41 tables in one test transaction. That transaction was rolled back, leaving the first production app startup to apply and record the migration and seed the survey.

Run the app in VPC `vpc-086322435608f8671` with the client security group `sg-07ed480105b09949c`. Configure the following environment variables on the survey task. Inject `PGPASSWORD` from the `password` field of the Secrets Manager secret `beachside-survey/db-app`. The production build includes the Tokyo RDS CA bundle.

```dotenv
PGHOST=beachside-survey.cvey4qqk8hse.ap-northeast-1.rds.amazonaws.com
PGPORT=5432
PGDATABASE=beachside
PGUSER=survey_app
```

## PostgreSQL costs and shutdown

The Tokyo CloudFormation stack `beachside-survey-db` created the private RDS instance `beachside-survey`. At 730 running hours, the on-demand estimate is US$18.25 for the instance, $2.76 for 20 GiB of gp3 storage, and $0.80 for two Secrets Manager secrets. The total is about **$0.72 per day or $21.81 per month**, before credits, tax, and any additional usage or billable backups. RDS charges for running time even when the survey receives no traffic. [Tokyo RDS rates](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/current/ap-northeast-1/index.json) · [Tokyo Secrets Manager rates](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AWSSecretsManager/current/ap-northeast-1/index.json)

**Pause for up to seven days.** Using an AWS console identity with permission to stop the instance, open **Tokyo → RDS → Databases → beachside-survey → Actions → Stop temporarily**. The survey cannot access PostgreSQL while it is stopped. Compute charges pause. Storage and the two secrets still cost about $0.12 per day together, plus any billable backups. Choose **Actions → Start** to resume early. AWS automatically restarts the instance after seven consecutive days. [AWS temporary stop guide](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html)

**Retire the database permanently.** Use an administrator or another identity with cleanup permissions. The survey deployer policy is scoped to provisioning. All steps below apply to the survey database in Tokyo.

1. Take the survey offline if it is running. Detach the survey client security group from any ECS tasks or CloudShell VPC environment using it so CloudFormation can remove it.
2. In **RDS → Databases → beachside-survey → Modify**, turn off **Deletion protection**, continue, and apply immediately. Then in **CloudFormation → Stacks → beachside-survey-db**, choose **Delete** and wait for `DELETE_COMPLETE`. The stack takes a final snapshot. [RDS deletion guide](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html) · [CloudFormation snapshot behavior](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html)
3. A snapshot lets you restore survey records later and can incur storage charges. When you are ready to give up recovery, delete the survey's final and other manual snapshots under **RDS → Snapshots → Manual**, and any remaining copies under **Automated backups → Retained**. [RDS backup charges after deletion](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_DeleteInstance.html)
4. The stack retains `beachside-survey/db-admin` and `beachside-survey/db-app`. In **Secrets Manager**, open each secret, choose **Actions → Delete secret**, and schedule deletion. AWS stops charging for a secret once deletion is scheduled. The S3 uploads bucket and ECR image have separate billing. [Secrets Manager deletion guide](https://docs.aws.amazon.com/secretsmanager/latest/userguide/manage_delete-secret.html)

## Resume from the internal drive

1. Provision the ARM64 Fargate service with the digest above, the private database settings, and the S3 bucket. When Payload first connects to RDS, it applies the migration and seeds the survey.
2. Verify that a submission and attachment persist after replacing a task. Automate subsequent releases with GitHub Actions.
