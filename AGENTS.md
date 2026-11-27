# Repository Guidelines

## Project structure

The standalone Next.js and Payload CMS app lives in `demo/`. Start with `demo/src/payload.config.ts` for collections, access rules, and SQLite setup. On startup, Payload seeds `demo/fixtures/use-case-sheet.json` only when the Forms collection is empty. To change a survey in an existing database, edit it in the admin UI.

Under `demo/src/app/`, `(site)/forms/[id]/` contains the public survey page, its React renderer, progress calculation, and CSS module. The `admin/` and `api/` routes expose Payload’s staff interface and REST API. Keep local credentials, SQLite files, and respondent uploads out of commits.

## Local development

Run these commands from `demo/` in order.

1. `nvm install` selects the Node.js version pinned in `.nvmrc` (24.22.3).
2. `npm ci` installs dependencies from the lockfile.
3. Generate `PAYLOAD_SECRET` in `demo/.env` using the first-run command in [HANDOFF.md](HANDOFF.md).
4. `npm run dev` starts the app at `http://127.0.0.1:3217`. Create the first staff account at `/admin`.

Run `npx --no-install tsc --noEmit` to check strict TypeScript types. The only package script is `dev`.

## Coding style

Follow the surrounding TypeScript and TSX. Use two-space indentation, single quotes for imports, and omit trailing semicolons. Use PascalCase for components (`RespondentForm`), camelCase for helpers (`countAnswered`), and kebab-case for feature filenames (`survey-progress.ts`). Keep survey styles in `survey.module.css`. This handoff has no configured formatter or linter.

## Testing

Validation is manual alongside the type check. No automated suite or coverage threshold is configured.

1. Duplicate the Use Case Sheet in `/admin/collections/forms`. Verify a signed-out visitor cannot open the draft, then publish it.
2. Open the duplicate’s `/forms/<id>` in a private window. Enter zero for Hours saved and then clear it. The progress count should rise and fall by one.
3. Submit synthetic answers and an image. In `/admin/collections/form-submissions`, verify the answers and the file’s association with its upload question.

## Commits and pull requests

This handoff includes no Git history. Use a short, imperative commit subject such as `Fix progress count for cleared fields`. In a pull request, describe the affected workflow and report the checks you ran. Include a screenshot for visible survey changes.
