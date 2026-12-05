# dimah-s3

[![npm version](https://img.shields.io/npm/v/@dimah-s3/server?style=flat-square&logo=npm&logoColor=white&label=npm&color=CB3837)](https://www.npmjs.com/package/@dimah-s3/server)
[![documentation](https://img.shields.io/badge/docs-s3.dimah.dev-0F766E?style=flat-square&logo=readthedocs&logoColor=white&label=documentation)](https://s3.dimah.dev/docs)
[![license](https://img.shields.io/github/license/dimah-kz/dimah-s3?style=flat-square&color=4B5563)](./LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/dimah-kz/dimah-s3?style=flat-square&logo=github&logoColor=white&label=stars&color=4B5563)](https://github.com/dimah-kz/dimah-s3/stargazers)

**The standard file backend for the bucket you own.**

dimah-s3 is the full-stack S3 framework for TypeScript. Upload, download,
delete, browse, and share files on your own S3-compatible bucket, with routes
and guards on your server, a typed client and React hooks, shadcn components,
and plugins. It builds on AWS SDK v3.

<p align="center">
  <a href="https://s3.dimah.dev/docs/ui/components/object-list">
    <img src=".github/assets/file-browser.png" width="720" alt="The dimah-s3 file browser: folders, files with type icons, storage usage, search, sort, and an Upload files button" />
  </a>
</p>

## Why

> Every app I built stored files, and every time I wrote the same backend
> again. dimah-s3 brings the [Better Auth](https://www.better-auth.com)
> architecture to files. You keep your bucket, and dimah-s3 defines the
> standard file backend on top of it.
>
> — [Dimah](https://dimah.dev), creator of dimah-s3 ·
> [Read the story](https://s3.dimah.dev/docs#why-i-built-dimah-s3)

## Quick start

```bash
npx @dimah-s3/cli create my-app
```

Or add it to an existing app with the [Quickstart](https://s3.dimah.dev/docs/quickstart):

```ts
// lib/s3.ts
import { dimahS3, route, s3Error } from "@dimah-s3/server";

export const s3 = dimahS3({
  client: awsS3, // your S3Client
  bucket: process.env.S3_BUCKET!,
  routes: {
    avatar: route({
      guard: async ({ request }) => {
        if (!(await getSession(request))) throw s3Error("UNAUTHORIZED");
      },
      upload: { fileTypes: ["image/*"], maxFileSize: 2 * 1024 * 1024 },
      download: true,
      delete: true,
    }),
  },
});

// app/api/s3/[...s3]/route.ts
import { toNextJsHandler } from "@dimah-s3/server/next";

export const { GET, POST, PUT, PATCH, DELETE } = toNextJsHandler(s3);
```

```tsx
// components/avatar-upload.tsx
"use client";

import { useUpload } from "@dimah-s3/react";
import { Upload, UploadDropzone } from "@dimah-s3/ui";

export function AvatarUpload() {
  const upload = useUpload({ route: "avatar" });

  return (
    <Upload upload={upload}>
      <UploadDropzone />
    </Upload>
  );
}
```

Works with Amazon S3, Cloudflare R2, MinIO, ArvanCloud, and any
S3-compatible store, on Next.js, Hono, Express, Fastify, Elysia, SvelteKit,
or plain Node.js.

## Packages

Start with the server. Add the rest when your app needs it.

| Package                                                | Layer                                                                   |
| ------------------------------------------------------ | ----------------------------------------------------------------------- |
| [`@dimah-s3/server`](https://s3.dimah.dev/docs/server) | Routes, guards, hooks, and presigning, with framework adapters          |
| [`@dimah-s3/react`](https://s3.dimah.dev/docs/react)   | Headless hooks: upload, multipart resume, download, delete, file lists  |
| [`@dimah-s3/ui`](https://s3.dimah.dev/docs/ui)         | shadcn components: upload fields, avatar upload, file browser, previews |
| [`@dimah-s3/db`](https://s3.dimah.dev/docs/db)         | Plugin: ownership, folders, listings, and quotas in your database       |
| [`@dimah-s3/share`](https://s3.dimah.dev/docs/share)   | Plugin: expiring, password-protected links to files and folders         |
| [`@dimah-s3/core`](https://s3.dimah.dev/docs/core)     | The typed protocol, fetch client, and error catalog                     |
| [`@dimah-s3/cli`](https://s3.dimah.dev/docs/cli)       | Next.js, Vite, and Hono starters with everything set up                 |

## Docs

[Documentation](https://s3.dimah.dev/docs) ·
[Comparison](https://s3.dimah.dev/docs/comparison) ·
[Providers](https://s3.dimah.dev/docs/providers) ·
[Upgrade from 1.x](https://s3.dimah.dev/docs/migration-2-0)

**Coding agents:** [llms.txt](https://s3.dimah.dev/llms.txt), every page as
Markdown at its URL plus `.md`, and the docs of the installed version in
`node_modules/@dimah-s3/core/docs/`. Teach your app's agent with
`npx skills add dimah-kz/dimah-s3`.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) and
[Report an issue](https://s3.dimah.dev/docs/report-an-issue). Report
vulnerabilities through [SECURITY.md](./SECURITY.md).

If dimah-s3 saves you from writing another file backend, star the repository.
It helps other developers find it.

[MIT](./LICENSE) © [Dimah](https://dimah.dev)
