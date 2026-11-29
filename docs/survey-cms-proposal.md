# Proposal to use Payload CMS for Customer Success surveys

**Decision requested.** Approve a time-boxed CS pilot using the existing Payload implementation. Defer broad customer distribution until the production and reporting checks below pass. Payload is a good fit if CS expects to run several surveys and revise them regularly. The pilot should establish whether a CSM can complete that cycle independently, and whether Sales can use the evidence it produces.

## The requirement

CS and Sales need credible examples of customer impact for economic buyers. The first survey collects the market, work produced, time with and without Beachside, and supporting images. Some respondents have no Beachside account. The requested operating model includes a TheSEA address, private Google Sheets reporting with one row per response, and new or revised questionnaires that CS can publish. The original brief describes six languages. Staff read access, retention and acceptable sizes for source artwork need decisions from their owners. [Project requirements and phases](../HANDOFF.md#product-scope-and-decisions)

| Required outcome | What the pilot can demonstrate today | Work before calling the requirement complete |
| --- | --- | --- |
| Respond without a Beachside account | A signed-out user can complete the responsive, 17-question use case sheet, switch between English and Japanese, attach images and receive confirmation. | Provide the customer hostname, open the intended routes safely and validate the other requested languages with their content owners. |
| CS authors and operates surveys | Staff can create, duplicate or import a draft, edit field settings and translations, publish, and share a locale-specific link. | Demonstrate this with a CSM using a second survey. Add explicit intake closure with an enforced submission cutoff and a useful closed page. |
| Historical results remain interpretable | Payload keeps form versions. Answers and attachments are recorded against field names and the form ID. | Pin each submission to the exact published revision shown to that respondent. Provide revision-specific links where historical questionnaires must remain accessible. Test a response started before an edit and submitted afterward. |
| Collect useful, private evidence | Staff can open a submission and find the files for its upload question. The gallery caps the count and aggregate size. | Test representative PSD, TIFF and RAW files. Confirm whether originals must be preserved, because the browser may resize large JPEG, PNG and WebP files. Define file vetting, retention and authorized readers. |
| Give staff an exportable private Sheet | The database already creates a submission ID that reporting can use. Staff can review source records in Payload. | Implement Google Workspace authorization, durable sync, retry and reconciliation. Confirm whether Sales should read the Sheet as well as submit forms. |

## Benefits and trade-offs

| Benefit | Cost or risk | How to judge it |
| --- | --- | --- |
| Editors reuse a single field definition for authoring, the respondent page and stable answer keys. Routine copy, option and translation changes can ship without an engineering release. | Configuring many blocks can be harder for occasional editors than filling out a template. New controls, calculations and languages still need engineering. | Give CS a bilingual template and observe one unassisted edit, import and publication. Record every step that requires a developer. |
| Payload provides authentication, drafts, version history, APIs and a form builder. The team can retain the Beachside design and control storage in AWS. | The team owns application upgrades, schema migrations, uptime, backups and access controls. A plugin upgrade can affect the custom renderer or the importer. | Assign a service owner and run an upgrade and recovery rehearsal using an existing form, attachment and translation. [Technical implementation](survey-technical-overview.md) |
| Anonymous intake lowers customer friction. Private S3 storage keeps evidence under company control and separate from the reporting Sheet. | Public uploads consume capacity and can contain sensitive artwork. Staff file permissions require a separate access decision. | Enforce limits and validate answers on the server. Test authorization with respondent, CS and Sales identities against the data owner’s access decision. |
| The application can serve the original multilingual question while reporting a stable option value. | Question text and choices can change over time. Multi-select and “Other” answers are currently serialized into a string, which can make downstream analysis ambiguous. | Agree on reporting columns and stable keys before launch. Preserve a structured value or a revision snapshot where reliable analysis needs it. |

## Alternatives considered

| Approach | Best fit | Main trade-off for Beachside |
| --- | --- | --- |
| **Payload on ECS** | Repeated, branded surveys with bilingual authoring and evidence tied to individual questions. | The existing implementation covers much of the intake workflow. Production operations, revision tracking and Sheets delivery still have owners and delivery costs. |
| **A fixed form in the existing product** | One stable questionnaire with infrequent changes. | Reuses product deployment and identity conventions. Engineering would own each structural revision, or would need to build the editor, draft lifecycle and localization workflow separately. |
| **A managed survey product** | Standard questionnaires where reducing application operations matters most. | Before selecting a vendor, trial signed-out file upload, branded multilingual links, private file permissions and reliable Sheets export at the required file sizes. Procurement and data handling terms may determine suitability. |

## Pilot and release decision

1. **CS owns the authoring test.** Starting with the supplied template, a CSM creates a second survey, changes a choice, translates it, previews both languages, and publishes it without a code change. A signed-out teammate must be unable to view its draft and must be able to submit the published form on a phone.
2. **Engineering owns evidence integrity.** Submit a known zero-hour value, multiple selections and two files attached to different upload questions. Verify the saved values and file associations as staff after replacing the ECS task. Before using results in buyer reporting, validate required answers, allowed choices and derived metrics on the server against the recorded form revision.
3. **Engineering and CS own the reporting test.** Persist a pending sync record with the submission in the same database transaction. Let a worker deliver it to a protected Sheet keyed by submission ID. Reserve a stable row per ID and update that row on retry. Simulate a timeout after Google accepted a write, then reconcile by ID. The pass condition is one durable submission, exactly one reporting row and file links that require staff access. Keep reporting views separate from the worker-owned tab so manual row reordering cannot break the mapping. [Transactional outbox pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
4. **Platform and the data owner approve external access.** Confirm the customer domain, permitted staff roles, file policy, recovery procedure and support owner. Close a test survey and verify that an already-open browser cannot submit after closure. [Production deployment recommendation](survey-production-deployment.md)

Proceed to wider rollout when CS can operate the second survey and the reporting and access tests pass. If the next questionnaire still needs substantial engineering, compare that measured effort with a fixed form or managed product before committing to long-term CMS ownership.
