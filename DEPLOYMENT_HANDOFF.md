# Beachside survey deployment handoff

**27 November 2026 · Resume at the local container smoke test.** The production build passed and the Linux ARM64 image built locally. The container submission and upload test is still pending. No image has been published to ECR and no ECS service has been deployed.

## Goal and definition of done

Deploy the Next.js and Payload survey to the personal AWS account in Tokyo using Beachside’s release pattern. Build one image per Git commit, push it to private ECR, and deploy that same image digest to ECS Fargate. A successful release serves the survey over HTTPS and preserves submissions in PostgreSQL and uploads in private S3 when an ECS task is replaced.

The product goal is for Customer Success to publish another survey without an engineering deployment. Signed-out respondents can submit answers and files, and staff can review each file against its question. A later integration should write one row per submission to a private Google Sheet. [Original requirements and architecture](HANDOFF.md)

## What is ready

- **Source.** GitHub repo `cRhettiarachchi/cms-test`, branch `main`. The first commit is `cf834d3`. The production scripts, Dockerfile, SQLite migration, and configurable data directory are still local changes.
- **Build.** Node 24.22.3 completed the production build and TypeScript check. Docker built `beachside-survey:smoke` in the `colima-beachside` context from an internal-drive copy. Buildx hit a macOS metadata error on the external drive.
- **AWS.** CLI profile `personal` last authenticated as IAM user `beachside-survey-deployer` in account `977324179069`, region `ap-northeast-1`. Its deployment permissions cover creating and pushing to the `beachside-survey` ECR repository in Tokyo. That repository was absent at the last check. ECS deployment permissions are pending.

## Resume from the internal drive

1. Open the internal clone (suggested path `~/Development/cms-test`). Check `git status` and whether `demo/Dockerfile` exists. For a clean clone of `cf834d3`, run the following from the repo root. The patch was verified against that commit. If macOS has cleared it, the edited originals are in `/Volumes/CORSAIR/Development/beachside-survey-handoff`.

   ```sh
   patch=/private/tmp/beachside-release.6gi46KaK/deployment.patch
   git apply --check "$patch" && git apply --whitespace=nowarn "$patch"
   ```

2. Run `docker --context colima-beachside ps -a` to check whether the interrupted run created `survey-smoke-6gi46`. Test locally with a runtime `PAYLOAD_SECRET` and a named volume mounted at `/app/data`. Open `/forms/1` signed out, submit synthetic answers and an image, then verify the answers and linked image in `/admin/collections/form-submissions`. Replace the container using the same volume and secret and verify the entry again.
3. After the test passes, commit the deployment files. Build from that commit, tag the image with its SHA, push it to ECR using `--profile personal`, and record the digest. The next milestone is provisioning the Fargate service, durable storage, and GitHub Actions release workflow.
