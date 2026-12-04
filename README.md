# dimah-s3

[![npm version](https://img.shields.io/npm/v/@dimah-s3/server?style=flat-square&logo=npm&logoColor=white&label=npm&color=CB3837)](https://www.npmjs.com/package/@dimah-s3/server)
[![GitHub stars](https://img.shields.io/github/stars/dimah-kz/dimah-s3?style=flat-square&logo=github&logoColor=white&label=stars&color=F5C518)](https://github.com/dimah-kz/dimah-s3)
[![documentation](https://img.shields.io/badge/docs-s3.dimah.dev-0F766E?style=flat-square&logo=readthedocs&logoColor=white&label=documentation)](https://s3.dimah.dev/docs)
[![license](https://img.shields.io/github/license/dimah-kz/dimah-s3?style=flat-square&color=4B5563)](./LICENSE)

**S3 file uploads for React and Next.js, on a bucket you own.**

Your server signs a short-lived URL, the browser uploads straight to your
bucket, and S3 credentials never leave the backend. It works with Amazon S3,
Cloudflare R2, MinIO, ArvanCloud, and any other S3-compatible store. You get
upload, download, and delete, with headless React hooks and optional
[shadcn](https://ui.shadcn.com) components.

Think of it as an open-source [UploadThing](https://uploadthing.com) alternative
that runs on your own storage: no hosted file service in between, and you pay
only your storage provider. The API design is inspired by
[Better Auth](https://www.better-auth.com).

<p align="center">
  <a href="https://s3.dimah.dev/docs/ui/components/object-list">
    <img src=".github/assets/file-browser.png" width="720" alt="The dimah-s3 file browser: folders, files with type icons, storage usage, search, sort, and an Upload files button" />
  </a>
</p>

## Why dimah-s3

- **Your bucket, your keys.** The browser sends a route name. Your server picks
  the object key and runs your auth and quota checks.
- **Verified uploads.** The server confirms each upload with `HeadObject`, so
  size and type come from S3, not from the browser.
- **The whole lifecycle.** Upload, private download, and guarded delete, with
  multipart uploads that resume after a reload.
- **Headless or ready-made UI.** React hooks for your own UI, or upload fields,
  avatar uploads, and a file browser from the shadcn registry.
- **Optional extras.** Track ownership, folders, and quotas in your database,
  and share files with expiring, password-protected links.
- **Any server.** Adapters for Next.js, Hono, Express, Fastify, Elysia,
  SvelteKit, and plain Node.js.

## Get started

Start a new app with uploads already set up:

```bash
npx @dimah-s3/cli create my-app
```

Or add it to an existing app with the [Quickstart](https://s3.dimah.dev/docs/quickstart).
Here is the core of it in Next.js. The Quickstart adds the S3 client, the
provider, and the styles.

```ts
// lib/s3.ts
import { dimahS3, route, s3Error } from "@dimah-s3/server";
import { awsS3 } from "./aws-s3"; // your S3Client
import { getSession } from "./auth";

export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  routes: {
    avatar: route({
      guard: async ({ request }) => {
        const session = await getSession(request);
        if (!session) throw s3Error("UNAUTHORIZED");
      },
      upload: { fileTypes: ["image/*"], maxFileSize: 2 * 1024 * 1024 },
      download: true,
      delete: true,
    }),
  },
});
```

```ts
// app/api/s3/[...s3]/route.ts
import { toNextJsHandler } from "@dimah-s3/server/next";
import { s3 } from "@/lib/s3";

export const { GET, POST, PUT, PATCH, DELETE } = toNextJsHandler(s3);
```

```tsx
// components/avatar-upload.tsx
"use client";

import { useUpload } from "@dimah-s3/react";
import {
  Upload,
  UploadDropzone,
  UploadDropzoneTrigger,
  UploadStatus,
} from "@dimah-s3/ui";

export function AvatarUpload() {
  const upload = useUpload({ route: "avatar" });

  return (
    <Upload upload={upload}>
      <UploadDropzone>
        <UploadDropzoneTrigger />
        <UploadStatus />
      </UploadDropzone>
    </Upload>
  );
}
```

Provider setup: [Amazon S3](https://s3.dimah.dev/docs/providers/aws-s3) ·
[Cloudflare R2](https://s3.dimah.dev/docs/providers/cloudflare-r2) ·
[MinIO](https://s3.dimah.dev/docs/providers/minio) ·
[ArvanCloud](https://s3.dimah.dev/docs/providers/arvancloud)

## Packages

| Package                                                              | What it does                                                     |
| -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [`@dimah-s3/server`](https://www.npmjs.com/package/@dimah-s3/server) | Routes, guards, and presigning, with framework adapters          |
| [`@dimah-s3/react`](https://www.npmjs.com/package/@dimah-s3/react)   | Headless hooks for upload, download, delete, and listings        |
| [`@dimah-s3/ui`](https://www.npmjs.com/package/@dimah-s3/ui)         | shadcn components: upload fields, avatar upload, file browser    |
| [`@dimah-s3/core`](https://www.npmjs.com/package/@dimah-s3/core)     | The shared protocol, typed client, and error codes               |
| [`@dimah-s3/db`](https://www.npmjs.com/package/@dimah-s3/db)         | Optional plugin: ownership, folders, and quotas in your database |
| [`@dimah-s3/share`](https://www.npmjs.com/package/@dimah-s3/share)   | Optional plugin: expiring, password-protected share links        |
| [`@dimah-s3/cli`](https://www.npmjs.com/package/@dimah-s3/cli)       | Starter apps with uploads already set up                         |

Keep every `@dimah-s3/*` package on the same version.

## How it compares

[UploadThing](https://uploadthing.com) stores your files on its own service.
[Better Upload](https://better-upload.com) focuses on the upload step.
[Uppy](https://uppy.io) is a client-side uploader for your own backend.
dimah-s3 covers upload, confirm, download, and delete on a bucket you control.
See the [comparison](https://s3.dimah.dev/docs/comparison) for the details.

dimah-s3 does not wrap the whole S3 API. List, copy, tagging, and the rest stay
in your own code with
[`@aws-sdk/client-s3`](https://www.npmjs.com/package/@aws-sdk/client-s3).

## For coding agents

The docs are available as [llms.txt](https://s3.dimah.dev/llms.txt) and
[llms-full.txt](https://s3.dimah.dev/llms-full.txt), and each docs page is
Markdown at its URL plus `.md`. To teach the agent in your app how to use
dimah-s3:

```bash
npx skills add dimah-kz/dimah-s3
```

## Upgrading from 1.x

Follow the [upgrade guide](https://s3.dimah.dev/docs/migration-2-0). 1.x is no
longer maintained. Its code is on the [`v1`](https://github.com/dimah-kz/dimah-s3/tree/v1)
branch and its docs at [v1.s3.dimah.dev](https://v1.s3.dimah.dev/docs).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Before you open an issue, see
[Report an issue](https://s3.dimah.dev/docs/report-an-issue). Report
vulnerabilities via [SECURITY.md](./SECURITY.md).

If dimah-s3 saves you time, a star on GitHub helps other developers find it.

## License

[MIT](./LICENSE)
