# Beachside CS survey handoff

27 November 2026 · Local MVP and deployment planning

This folder contains the working Payload CMS evaluation and its current published survey. The original request began with one Use Case Sheet. The goal of the MVP expanded to testing whether a Customer Success manager can create and run the next survey without engineering. The app currently runs locally. The AWS architecture and release pipeline below are proposals.

## Open the demo in another directory

Copy the whole folder, or copy `demo/` into your preferred workspace. The app is standalone. The source of truth for the initial survey is [use-case-sheet.json](demo/fixtures/use-case-sheet.json). A fresh working directory gets its own SQLite database, locally stored uploads, and first admin account.

Run these commands from the handoff folder. The demo was developed with Node 24.22.3. With nvm, `nvm install` in `demo/` selects the included version.

~~~sh
cd demo
npm ci
node -e "const fs=require('node:fs'); if (!fs.existsSync('.env')) fs.writeFileSync('.env','PAYLOAD_SECRET='+require('node:crypto').randomBytes(48).toString('hex')+'\n',{flag:'wx',mode:0o600})"
npm run dev
~~~

- **Staff:** Open [the local admin](http://127.0.0.1:3217/admin/collections/forms), create the first local admin account, and open **Forms → Use Case Sheet**. Duplicate it, edit the fields, save a draft, and publish. **Preview** opens the published respondent page.
- **Respondents:** Open [the seeded survey](http://127.0.0.1:3217/forms/1). Test with a private browser window to exercise the signed-out path. Each published form uses `/forms/<id>`.
- **Results:** An admin can review entries in [Form Submissions](http://127.0.0.1:3217/admin/collections/form-submissions). Use synthetic answers and files for evaluation.
- **If the original demo still occupies port 3217:** From the copy, run `npx --no-install next dev --webpack --hostname 127.0.0.1 --port 3218` and use port 3218 in the links above. Both instances remain independent.

## What works today

| Part | Behavior in the demo |
| --- | --- |
| Survey authoring | Payload 3.94.2 with its official Form Builder. Staff create, duplicate, edit, save drafts, publish, and preview forms. Next.js serves the admin and respondent pages in one app. |
| Current example | **Brand**, **Market**, **Hours saved**, **Deliverables produced**, and **image**. The original seed had four fields. The handoff seeds the fifth upload field from the saved editor configuration. Brand is required. The image field currently has no configured MIME allowlist or per-field size limit. |
| Respondent experience | A published form renders at its numeric link and accepts submissions without login. Inputs are generated from the form definition. Files go through Payload’s submission endpoint into local media storage. Media reads require a signed-in user in this demo. |
| Completion bar | Each answered question contributes one unit, including optional fields. Whitespace-only answers and empty file selections contribute zero. Numeric zero is an answer. Multiple files in one upload question count once. Clearing a field moves progress backward. Message blocks are excluded. |
| Persistence | SQLite stores forms, versions, accounts, and submissions in the running copy. Uploaded bytes live in its `uploads/` directory. The handoff carries application source and the published form definition. Each installation generates its own credentials and runtime data. |

A clean copy passed TypeScript checking, served all five fields and the progress bar to a signed-out respondent, and saved a synthetic response with an image linked to its upload question. The earlier evaluation also exercised draft duplication and the progress calculation. The public link currently identifies the **form** and shows its current published definition. A permanently version-specific respondent link is still a design requirement. A simple interim practice is to publish significant revisions as duplicates with their own links.

## Product scope and decisions

CS and Sales want to collect time saved, deliverables, markets, and performance evidence for economic buyers. Some respondents have no Beachside account. The brief describes a responsive prototype with six languages. The local respondent interface currently uses English. The shared Claude reference supplied the design target; its survey styling still needs a rendered screenshot or the actual form export for an accurate match. [Original CS request and system diagrams](https://app.notion.com/p/theseaai/CS-request-42573d8df43f8063a859d76664b7211c)

| Phase | Intended outcome |
| --- | --- |
| 1 | Publish the Use Case Sheet on a TheSEA address. Accept signed-out submissions and large files. Give CS one row per completed submission in a private, exportable Google Sheet. Sales can submit responses. Confirm with the data owner before granting Sales read access. |
| 2 | Add or revise a survey using a definition shared by the page and backend. Preserve existing links and record which questions each respondent saw. |
| 3 | CS can create, preview, publish, run, and close a survey without an engineering deployment. Test authoring in the MVP. Closing intake and immutable version links still need implementation. |

**Google Sheets is approved and preferred for staff.** The proposed design saves the full submission with an ID before confirming receipt. Sheets sync runs independently and can retry without duplicating a row. Each file stays associated with its upload question. The Sheet should contain stable links that check staff access before issuing short-lived downloads. The actual Sheets integration, work-account authorization, retry mechanism, and retention period are open work.

**JSON authoring:** Payload stores a structured list of field blocks. The included JSON is an example of the native document shape. Payload’s optional Import/Export plugin accepts an array of documents and can add an import action to the Forms collection. The MVP currently uses the fixture to seed a fresh database. For self-service import, the proposed experience is to create a draft, review it visually, and publish. The fixture records the existing form’s *published* status; a future staff importer should explicitly set new imports to draft. [Payload Form Builder](https://payloadcms.com/docs/plugins/form-builder) · [Payload Import/Export](https://payloadcms.com/docs/plugins/import-export)

## Hosting and releases

**Existing Beachside infrastructure.** The separate webserver repo contains a Python FastAPI service. Its checked-in production workflow targets Amazon ECS in Tokyo. Its dev and integration DNS records point to distinct AWS load balancers. The integration hostname begins with `int.webserver`. These observations came from repository configuration. Live AWS settings, staff roles, and edge rate limits were not verified. The current Payload sandbox is an independent Node/Next.js app. The earlier suggestion to serve static HTML from FastAPI was a different implementation option.

**Preferred personal demo architecture.** The user wants to rehearse a real release. Run a dedicated Payload service on ECS Fargate in a personal AWS account, use RDS PostgreSQL for durable records, and use private S3 storage for uploads. Place HTTPS routing in front of the service, keep credentials in Secrets Manager, and define the infrastructure in code. A separate service lets survey traffic have its own capacity. A shared database or ingress can still be affected. Request limits, upload quotas, database connection limits, and a way to pause intake belong in the launch design.

~~~mermaid
flowchart TD
    participantBrowser["Respondent browser"] -->|Open form and submit answers| app["HTTPS endpoint and Payload on ECS"]
    app -->|Save answers, form version and file references| db["RDS PostgreSQL"]
    app -->|Authorize a bounded upload| participantBrowser
    participantBrowser -->|Upload bytes directly| files["Private S3 bucket"]
    db -->|Pending submissions| sync["Sheets sync with retry"]
    sync -->|One row per submission| sheet["Private Google Sheet"]
    staff["Authorized staff"] -->|Open a stable file link from the Sheet| app
    app -->|After staff access check, issue a temporary download link| staff
    staff -->|Download file| files
~~~

The diagram describes a target. Today the browser posts files to the local Payload process. Before enabling public uploads, implement and test server-side validation of submission answers against the published definition, file ownership and limits, staff-only attachment access, and a practical file size for representative PSD, TIFF, and RAW files. Confirm the retention period with the data owner.

**CI/CD proposal.** Beachside’s dev workflow builds and pushes a commit-tagged image to ECR. Production selects a previously uploaded image, deploys the task definition, and waits for service stability. The proposed personal demo follows the same promotion model.

1. On a pull request, run type checks, tests, and a production build. Exercise publish → signed-out submission.
2. On merge, build one container image, push to ECR, and record its digest. GitHub Actions can assume an AWS role using OIDC.
3. Run reviewed, backward-compatible Payload database migrations as a one-off ECS task. Deploy the service after the migration succeeds.
4. Wait for health checks, smoke-test a respondent link, and verify saved responses still exist after task replacement. Promote the same image digest with approval when a second environment is introduced.

The source copy currently has a local development script. A production build/start command, Dockerfile, PostgreSQL and S3 adapters, migrations, AWS infrastructure, and CI workflows still need to be added. No personal AWS resources were provisioned during this evaluation. [Payload deployment](https://payloadcms.com/docs/production/deployment) · [ECS deployment rollback](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-circuit-breaker.html) · [GitHub Actions OIDC on AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)

## Where to continue

| File in the demo | Purpose |
| --- | --- |
| [Payload configuration](demo/src/payload.config.ts) | Collections, access rules, form drafts, local storage, preview links, first-run seed. |
| [Published form fixture](demo/fixtures/use-case-sheet.json) | Portable copy of the latest public survey definition. |
| [Respondent page](demo/src/app/%28site%29/forms/%5Bid%5D/page.tsx) | Loads a published form by its numeric ID. |
| [Form renderer](demo/src/app/%28site%29/forms/%5Bid%5D/respondent-form.tsx) | Displays field blocks, posts answers and uploads, and handles confirmation. |
| [Progress calculation](demo/src/app/%28site%29/forms/%5Bid%5D/survey-progress.ts) and [form styles](demo/src/app/%28site%29/forms/%5Bid%5D/survey.module.css) | Controls completion counting and the appearance of the public form. |

**Next pilot:** Give a CSM the Use Case Sheet. Ask them to create a second survey, add a choice and a multi-file upload, publish, and send it to a teammate. First verify that the teammate can submit signed out, staff can review the answers and files, and the original form link still works. Once Sheets and AWS are connected, repeat with an interrupted sync and an ECS redeployment. The acceptance test is one recoverable submission, one Sheet row, working staff file links, and no engineering deployment to publish the second survey.

