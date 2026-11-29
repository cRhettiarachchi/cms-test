# Beachside survey deployment handoff

**29 November 2026 · Beachside use case sheet live in Tokyo.** Stack `beachside-survey-ecs` reached `UPDATE_COMPLETE`. Service `beachside-survey` runs ARM64 task definition revision 6. The HTTPS gateway accepts requests from the configured operator IPv4 address.

The 17-question English and Japanese survey is published as form **4**. Both respondent pages matched the import fixture, including the choices, upload configuration and confirmation messages. Existing forms 1 and 3 retained their published questions and modification timestamps. [English survey](https://be-d587df6e406c415297fa54a0a32db3f0.ecs.ap-northeast-1.on.aws/forms/4?locale=en) · [Japanese survey](https://be-d587df6e406c415297fa54a0a32db3f0.ecs.ap-northeast-1.on.aws/forms/4?locale=ja) · [Staff editor](https://be-d587df6e406c415297fa54a0a32db3f0.ecs.ap-northeast-1.on.aws/admin/collections/forms/4)

The running task uses the immutable ECR image for signed source commit `cfd248f7064ed626d6540ff43053ee99be774038`.

```text
977324179069.dkr.ecr.ap-northeast-1.amazonaws.com/beachside-survey@sha256:6842ccb11a598a9f05f26c2b9f103cf5dde3e06890006c4d21d321232987fac3
```

## Goal and definition of done

Deploy the Next.js and Payload survey to the personal AWS account in Tokyo using Beachside’s release pattern. Build one image per Git commit, push it to private ECR, and deploy that same image digest to ECS Fargate. A successful release serves the survey over HTTPS and preserves submissions in PostgreSQL and uploads in private S3 when an ECS task is replaced.

The product goal is for Customer Success to publish another survey without an engineering deployment. Signed-out respondents can submit answers and files, and staff can review each file against its question. A later integration should write one row per submission to a private Google Sheet. [Original requirements and architecture](HANDOFF.md)

## What is ready

**Respondent languages.** Select a locale in the form editor and use **Preview** to get a shareable link to the published form in that language. Respondents can switch between **English** and **日本語** while keeping their answers. Links without a locale use the browser's preferred supported language and default to English. [Japanese respondent link](https://be-d587df6e406c415297fa54a0a32db3f0.ecs.ap-northeast-1.on.aws/forms/1?locale=ja) · [English respondent link](https://be-d587df6e406c415297fa54a0a32db3f0.ecs.ap-northeast-1.on.aws/forms/1?locale=en)

**English and Japanese form editing.** Open a form in the staff admin, use **Locale** to select **English** or **日本語 (ja)**, and save the translated title, question labels, choices and confirmation message. Staff can also select the language of the admin interface in their account preferences. English is the default content language and supplies missing translations. The migration copies existing form content and version history to English. PostgreSQL retains the previous English columns and synchronizes them during rolling releases.

**JSON form import.** Staff open **Forms → ⋯ → Import Forms**, choose a JSON array shaped like the sample, review the preview, and click **Start Import**. The importer creates drafts, including when the file specifies a published status. [Example JSON](demo/fixtures/use-case-sheet.json)

A browser test against the release image imported two drafts into an upgraded PostgreSQL database. Both were hidden from respondents until published. The original form and staff login survived the upgrade, and a staff-only download matched the uploaded JSON in S3-compatible storage. On ECS revision 2, CloudWatch recorded the completed import migration, the existing survey returned HTTP 200, and anonymous access to the import preview returned HTTP 401.

- **Source.** The internal clone is at `~/Documents/projects/cms-test`. Commit `114395d` on `main` includes the production scripts, Dockerfile, SQLite migration, and configurable data directory.
- **Previous release test.** The PostgreSQL image published on 28 November connected to a disposable PostgreSQL 17.12 instance over verified TLS, applied the migration, and created all 41 tables. A signed-out respondent submitted zero hours and a PNG. PostgreSQL stored the answer and media link, and an S3 emulator stored the image. After replacing the app container, the staff login could read the original answers and image bytes. The migration and survey seed each ran once.
- **Hosted test.** Signed-out submission 1 returned the zero-hours answer and linked the image question to media 1. Anonymous reads of the submission and file returned HTTP 403. ECS replaced task `8c525f1c65764445b52e2d032f8cf778` with `ccfec978d8d440ff84998d9fd6798255`. The replacement served the original published form with the same creation timestamp, and the private S3 object matched the submitted PNG byte-for-byte. First-staff setup subsequently completed. The remaining check is to open [submission 1 in Payload](https://be-d587df6e406c415297fa54a0a32db3f0.ecs.ap-northeast-1.on.aws/admin/collections/form-submissions/1) as staff and open its linked image.
- **Previous SQLite release.** ECR tag `98fb28e866875428a3b44847e6808a80cf8b40dd` used SQLite and disk uploads. Its digest was `sha256:166a33a91a6eff2a81b742b957d492eaca68d9486f064ba0f942ab7ea12f6b5a`.
- **AWS.** CLI profile `personal` authenticated as IAM user `beachside-survey-deployer` in account `977324179069` and published the image to the `beachside-survey` repository in `ap-northeast-1`. The repository uses immutable tags. The administrator granted ECS deployment permissions through the access stack on 29 November.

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

**29 November 2026.** The Tokyo ECR digest matches the release above, RDS reports `available`, and all four S3 public-access blocks are enabled. After the administrator created `beachside-survey-ecs-access`, the existing `personal` profile could inspect the survey cluster and start the `beachside-survey-ecs` workload stack with its dedicated CloudFormation role.

### Grant deployment access once

As an administrator in account `977324179069`, open CloudFormation in Tokyo and choose **Create stack → With new resources (standard)**. Choose **Choose an existing template → Upload a template file** and select [survey-ecs-access.yaml](infra/survey-ecs-access.yaml). Name the stack `beachside-survey-ecs-access`, keep the defaults, acknowledge creation of IAM resources with custom names, and submit. Wait for `CREATE_COMPLETE`. The template creates four service roles and attaches a managed policy to the existing IAM user `beachside-survey-deployer`.

The user can create and update the Tokyo workload stack with the designated CloudFormation service role, inspect deployment status and logs, and replace tasks on the survey service. The administrator owns the access stack and its roles. Keep it in place while the workload runs. [CloudFormation service roles](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-iam-servicerole.html)

### Launch the ECS rehearsal

The [ECS template](infra/survey-ecs.yaml) runs one ARM64 Fargate task with 0.5 vCPU and 1 GiB of memory. Its execution role reads the two application secrets. Its task role can access the survey bucket's `media/` prefix. ECS Gateway supplies the HTTPS hostname and certificate. The load balancer accepts traffic from one workstation IPv4 address for first-staff setup and synthetic testing. The task uses a public IP for outbound access and accepts application traffic from the load balancer. Fargate, the load balancer, public IPv4 addresses, Secrets Manager and logs incur charges. [ECS Gateway](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/gateway-overview.html)

After the access stack completes, run the following from the repository root. Include the dedicated service role on every create and update request. The template defaults to the verified database, image, VPC and subnets.

```sh
export AWS_PROFILE=personal
survey_operator_ip=$(curl -4fsS https://checkip.amazonaws.com) &&
aws cloudformation create-stack --region ap-northeast-1 \
  --stack-name beachside-survey-ecs --template-body file://infra/survey-ecs.yaml \
  --role-arn arn:aws:iam::977324179069:role/beachside-survey-cloudformation \
  --parameters "ParameterKey=OperatorIpv4,ParameterValue=$survey_operator_ip" \
  --tags Key=Project,Value=beachside-survey-ecs
aws cloudformation wait stack-create-complete --region ap-northeast-1 --stack-name beachside-survey-ecs
```

Once the stack completes, look up the active route from the same workstation:

```sh
survey_route=$(aws ecs list-gateway-routes --region ap-northeast-1 \
  --gateway beachside-survey --cluster beachside-survey --service beachside-survey \
  --status ACTIVE --query 'gatewayRoutes[0].gatewayRouteArn' --output text)
aws ecs describe-gateway-route --region ap-northeast-1 --gateway-route-arn "$survey_route" \
  --query 'gatewayRoute.serviceUrl' --output text
```

Open `/admin` on that hostname and create the first staff account. Open `/forms/1` signed out, submit a uniquely labeled synthetic answer with a PNG, and verify the question, answer and attachment as staff. Record the running task ARN, then replace it:

```sh
aws ecs list-tasks --region ap-northeast-1 --cluster beachside-survey --service-name beachside-survey
aws ecs update-service --region ap-northeast-1 --cluster beachside-survey \
  --service beachside-survey --force-new-deployment --query 'service.serviceName'
aws ecs wait services-stable --region ap-northeast-1 --cluster beachside-survey --services beachside-survey
aws ecs list-tasks --region ap-northeast-1 --cluster beachside-survey --service-name beachside-survey
```

Confirm the task ARN changed, then reopen the submission and download the same file as staff. Check that a signed-out request for the attachment is denied. The public-upload requirements for a wider rollout are in [HANDOFF.md](HANDOFF.md).

To retire the compute rehearsal, use an administrator identity, save the `PayloadSecretArn` stack output, and delete `beachside-survey-ecs`. The database and uploads belong to separate resources. Task definition revisions are retained for rollback. To recreate the service against the same database, pass the saved ARN as `ExistingPayloadSecretArn`.
