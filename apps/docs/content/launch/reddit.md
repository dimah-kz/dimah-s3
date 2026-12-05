# Reddit

Post in one community per day. Check each community's rules and flair first:
several allow self-made projects only in a weekly thread or on one weekday.

Reddit renders Markdown. Paste the body as it is.

## r/nextjs

**Title**

```text
I built an open-source UploadThing alternative: uploads from Next.js straight to your own S3 or R2 bucket
```

**Body**

````md
I kept writing the same file backend in Next.js apps, so I turned it into a framework: **dimah-s3**. _(Rewrite this sentence in your own words.)_

It sends files from the browser straight to your own S3-compatible bucket (Amazon S3, Cloudflare R2, MinIO). Files never pass through your route handlers, so the Vercel 4.5 MB request body limit does not apply.

How it works:

1. The browser names a route, like `avatar`.
2. Your server runs your auth check, picks the key, and signs a short-lived URL.
3. The browser uploads to the bucket.
4. The server confirms the file with `HeadObject`, then your `onConfirmed` runs with the size S3 reports.

The server is one config and one catch-all route:

```ts
export const { GET, POST, PUT, PATCH, DELETE } = toNextJsHandler(s3);
```

On the client there are headless hooks (`useUpload`, `useDownload`, `useDelete`) and optional shadcn components: a dropzone, an avatar upload, and a file browser.

It also does multipart uploads that resume after a reload, private downloads, guarded deletes, and has optional plugins for database records and share links.

- Docs: https://s3.dimah.dev/docs
- GitHub: https://github.com/dimah-kz/dimah-s3
- R2 guide: https://s3.dimah.dev/blog/cloudflare-r2-nextjs-uploads

It follows the Better Auth architecture: one server instance, a typed client, and plugins. It is MIT licensed. I would love feedback on the API, especially from anyone who has built this by hand before.
````

## r/reactjs

**Title**

```text
Headless React hooks and shadcn components for uploads to your own S3 bucket
```

**Body**

```md
I built **dimah-s3**, an open-source, full-stack S3 framework for React apps that store files in their own S3-compatible bucket. _(Rewrite this sentence in your own words.)_

The React side is what I would like feedback on:

- `useUpload` keeps state per file: progress, errors, retry, and cancel.
- Multipart uploads resume after a page reload.
- `useDownload` and `useDelete` use the same route rules as uploads.
- `useObjectList` drives a file browser from your own records. It does not call S3 ListObjects.
- Everything is headless. The optional UI is shadcn components you can install from the registry and change: dropzone, avatar upload, upload field, and a file browser.

The server signs each request, so S3 credentials never reach the browser. It has adapters for Next.js, Hono, Express, Fastify, Elysia, and SvelteKit.

- Live demo: https://s3.dimah.dev
- Docs: https://s3.dimah.dev/docs
- GitHub: https://github.com/dimah-kz/dimah-s3
```

## r/webdev (Showoff Saturday)

Saturday only.

**Title**

```text
[Showoff Saturday] dimah-s3: the standard file backend for your own S3 bucket, like UploadThing without the hosted storage
```

**Body**

```md
dimah-s3 is the full-stack S3 framework for TypeScript: uploads straight from the browser to a bucket you own (Amazon S3, Cloudflare R2, MinIO, and others), plus private downloads, guarded deletes, a file browser, and share links.

Your server signs a short-lived URL, the browser uploads straight to the bucket, and the server confirms the file with HeadObject. It comes with React hooks, optional shadcn components, and adapters for Next.js, Hono, Express, and more.

Demo: https://s3.dimah.dev
GitHub: https://github.com/dimah-kz/dimah-s3
```

## r/CloudFlare

Lead with the guide. The library is how the guide does it.

**Title**

```text
Guide: direct uploads from Next.js to R2 with presigned URLs and CORS
```

**Body**

```md
I wrote a step-by-step guide for uploading files from a Next.js app straight to R2: the API token, bucket CORS, a presigned PUT, and checking the stored size with HeadObject.

Two R2 details that cost me time: R2 has no presigned POST, so uploads must use PUT, and R2 ignores object ACLs, so public files need a custom domain on the bucket.

https://s3.dimah.dev/blog/cloudflare-r2-nextjs-uploads

The guide uses dimah-s3, an open-source library I maintain, but the CORS and R2 parts apply to any setup.
```
