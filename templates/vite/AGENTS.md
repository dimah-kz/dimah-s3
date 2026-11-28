<!-- BEGIN:dimah-s3-agent-rules -->

# Working with dimah-s3

Your training data may predate the installed dimah-s3 version. Before you write code that uses it, read the docs that match the installed version in `node_modules/@dimah-s3/core/docs/` (start at `README.md`, and resolve it from this app's package directory in a monorepo). If that folder is missing, install `@dimah-s3/core`, or start at https://s3.dimah.dev/llms.txt and add `.md` to any docs URL for Markdown. Keep every `@dimah-s3/*` package on the same version.

When dimah-s3 contradicts its docs, or this app needs a feature the library should own, tell the user instead of working around it in silence. Follow `report-an-issue.md` in those docs (or https://s3.dimah.dev/docs/report-an-issue.md) to check it and draft the issue, and never file one without the user's yes.

<!-- END:dimah-s3-agent-rules -->

# dimah-s3

Vite + React starter with [dimah-s3](https://s3.dimah.dev): Hono API via `@dimah-s3/server/hono`, `@dimah-s3/react` for the client, and `@dimah-s3/ui` for upload UI.

Uploads need `DIMAH_S3_SECRET` (at least 32 characters, the same on every instance) in `.env`. `create` generates one. Keep it and the `S3_*` credentials on the server only.

Docs: [Quickstart](https://s3.dimah.dev/docs/quickstart) · [Providers](https://s3.dimah.dev/docs/providers)
