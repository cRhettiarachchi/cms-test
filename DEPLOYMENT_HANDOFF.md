# Beachside survey deployment handoff

**27 November 2026 · The local ARM64 container test passed.** The next release step is to commit the libSQL packaging fix and publish an image built from that commit to ECR.

## Goal and definition of done

Deploy the Next.js and Payload survey to the personal AWS account in Tokyo using Beachside’s release pattern. Build one image per Git commit, push it to private ECR, and deploy that same image digest to ECS Fargate. A successful release serves the survey over HTTPS and preserves submissions in PostgreSQL and uploads in private S3 when an ECS task is replaced.

The product goal is for Customer Success to publish another survey without an engineering deployment. Signed-out respondents can submit answers and files, and staff can review each file against its question. A later integration should write one row per submission to a private Google Sheet. [Original requirements and architecture](HANDOFF.md)

## What is ready

- **Source.** The internal clone is at `~/Documents/projects/cms-test`. Commit `114395d` on `main` includes the production scripts, Dockerfile, SQLite migration, and configurable data directory.
- **Build and test.** The image built from `114395d` returned HTTP 500 because the standalone output omitted the native libSQL driver. The fix in `demo/next.config.mjs` includes the Linux driver in the build. A signed-out browser submitted a survey with zero hours and a PNG to the rebuilt ARM64 container. Staff API checks confirmed the same submission ID, upload question, media ID, and image bytes before and after replacing the container on the same volume.
- **AWS.** CLI profile `personal` last authenticated as IAM user `beachside-survey-deployer` in account `977324179069`, region `ap-northeast-1`. Its deployment permissions cover creating and pushing to the `beachside-survey` ECR repository in Tokyo. That repository was absent at the last check. ECS deployment permissions are pending.

## Resume from the internal drive

1. Commit the verified packaging fix. Build the Linux ARM64 image from that commit and tag it with its Git SHA.
2. Push the image to the private `beachside-survey` ECR repository in Tokyo using `--profile personal` and record the digest.
3. Configure PostgreSQL and private S3 storage, then provision the Fargate service and GitHub Actions release workflow. Verify persistence again after replacing a Fargate task.
