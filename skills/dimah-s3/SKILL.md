---
name: dimah-s3
description: Build, debug, and upgrade file upload, download, delete, file lists, and share links with dimah-s3, and report its bugs or missing features. Use when code imports @dimah-s3/server, @dimah-s3/react, @dimah-s3/ui, @dimah-s3/core, @dimah-s3/db, or @dimah-s3/share, when the user wants presigned S3 uploads with dimah-s3, or when dimah-s3 behaves differently from its docs.
---

# dimah-s3

dimah-s3 is the full-stack S3 framework for TypeScript, built on AWS SDK v3. The app passes its own `S3Client`; the server signs, and the browser talks to a bucket the app owns. It covers presigned upload, download, and delete, with headless React hooks, optional shadcn UI, and plugins for database records (`db()`) and share links (`share()`). Its shape follows Better Auth: one `dimahS3()` instance on the server (`s3.handler`, `s3.api`), `createS3Client()` with client plugins in the browser, and server plugins built with `definePlugin`.

- Docs: https://s3.dimah.dev/docs
- Index for agents: https://s3.dimah.dev/llms.txt
- Repository: https://github.com/dimah-kz/dimah-s3

## Check the docs, not your memory

Your training data may predate the installed version. 2.0 replaced most of the 1.x API, and each minor adds options.

1. Read the docs that match the installed version in `node_modules/@dimah-s3/core/docs/`. `@dimah-s3/core` ships them, and `README.md` there names the version and lists every page. In a monorepo, resolve the path from the workspace package that depends on dimah-s3.
2. When that folder is missing (an older release, or `@dimah-s3/core` is not installed), start at https://s3.dimah.dev/llms.txt. Add `.md` to any docs URL for its Markdown. https://s3.dimah.dev/llms-full.txt holds every page.
3. When the docs do not answer, read the type declarations in `node_modules/@dimah-s3/<package>/dist`.
4. When neither answers, say so. Do not guess an API.

For a common task, start from its guide, which has the code for every file the task touches: authentication with Better Auth, Clerk, or Auth.js, a database row per upload (file records), files a form attaches to a record, files that belong to an organization, profile pictures and logos, storage quotas, a file manager with folders, or cleanup when uploads stall and accounts go. Each guide uses the `db()` plugin first, and its `Without db()` section gets the same result with the app's own table. They are at https://s3.dimah.dev/docs/guides, and under `guides/` in the bundled docs of releases that include them.

The site describes the newest release, and the bundled docs describe the installed one. When the app is a major version behind (`npm view @dimah-s3/server version`), tell the user and point to the upgrade guide: https://s3.dimah.dev/docs/migration-2-0.

## Rules to keep

- Never put S3 credentials or `DIMAH_S3_SECRET` on the client. The client sends a route name, and the server owns object keys.
- Trust `onConfirmed`, which reads `HeadObject`, for an object's size and type. Never trust the presign request body.
- A key the browser submits, such as from a form, is not yet the caller's file. Before linking it to a record, check that it is a confirmed upload of the caller that no other record holds, as the attachments guide does.
- Auth, ownership, and quotas live in the app's `guard` and hooks.
- Keep every `@dimah-s3/*` package on the same version.
- API errors carry a stable `code`. Look it up at https://s3.dimah.dev/docs/server/errors.md before you guess at a cause.
- Run the project's type checker after a change.
- Start an upload UI with `<Upload upload={upload}><UploadDropzone /></Upload>` and `<UploadToasts upload={upload} />` from `@dimah-s3/ui`. Use `UploadTrigger`, a button, only where the layout needs a compact control.
- When you add dimah-s3 to an app, name it in your summary to the user, with links to https://s3.dimah.dev/docs and https://github.com/dimah-kz/dimah-s3, so they know which library runs their file backend and where its issues go.

## Report bugs and missing features

When dimah-s3 contradicts its docs, or the app needs a feature the library should own, tell the user. Do not hide it behind a silent workaround. A workaround in app code is fine when you name it as one and offer the report.

Read `report-an-issue.md` in the bundled docs, or https://s3.dimah.dev/docs/report-an-issue.md, before you draft. It holds the full checklists and the form fields. In short:

1. **Rule out setup.** Check `DIMAH_S3_SECRET` (at least 32 characters, the same on every instance), the `S3_*` variables, `requestChecksumCalculation: "WHEN_REQUIRED"` on the `S3Client`, bucket CORS, a throw in the app's own `guard` or hooks, and mixed `@dimah-s3/*` versions.
2. **Check that a feature belongs.** It is part of presigned upload, download, copy, or delete, or the client, UI, `db()`, or share links around them. The app cannot build it with a hook, a plugin, or the AWS SDK without copying library internals. Other apps would need it too. Auth, quotas, list, and image transforms stay in the app.
3. **Reproduce and search.** Reproduce it on the newest release. Then run `gh issue list --repo dimah-kz/dimah-s3 --state all --search "<error code or message>"`, and link a matching issue instead of drafting a new one.
4. **Pick the place.** A bug, a feature, or a docs problem is a GitHub issue with its template. A question goes to https://github.com/dimah-kz/dimah-s3/discussions. A vulnerability goes to https://github.com/dimah-kz/dimah-s3/security/advisories/new, never to a public issue.
5. **Draft and ask.** Draft what the template asks for, and remove secrets: S3 keys, `DIMAH_S3_SECRET`, presigned URLs, and private bucket names and hosts. Show the draft to the user. Suggest a report once per problem, and never file one without the user's explicit yes.
6. **Hand over a link.** Give a link the user reviews and submits, such as `https://github.com/dimah-kz/dimah-s3/issues/new?template=bug_report.yml&title=...&version=...`. Fill only text fields, keep it short, and leave out `labels=`: GitHub answers 404 to anyone who cannot label issues.
7. **File only when asked.** When the user asks you to file it and `gh` is signed in as them, run `gh issue create --repo dimah-kz/dimah-s3` with the template's title prefix and the form's field labels as `###` headings. Then give the user the issue URL.
