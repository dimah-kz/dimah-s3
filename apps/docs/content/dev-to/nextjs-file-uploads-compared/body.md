Every Next.js app that takes a file picks one of two paths. Either the file travels through your server, or the browser sends it straight to storage and your server only signs. The tools differ in who stores the file, and in how much of the work after the upload they take on: checks, downloads, deletes, and records.

This post walks through seven options, from a Server Action to a full file framework, with what each one does well and where it stops. I maintain dimah-s3, one of the seven, so every option gets a "pick it when" that is true, and every fact comes from the tool's own docs, checked on December 7, 2026. The sources are at the end.

## The two paths

|        | Through your server                                                             | Straight to storage                                                   |
| ------ | ------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| How    | The browser posts the file to a Server Action or route handler, which stores it | Your server signs a short-lived URL or token, and the browser uploads |
| Size   | Server Actions take 1 MB by default. On Vercel, a function takes 4.5 MB of body | The storage's own limit: 5 GiB in one PUT on S3, more with multipart  |
| Cost   | Every byte passes through your function                                         | Your server handles small JSON requests                               |
| Checks | You hold the bytes, so checking them is easy                                    | You have to check what arrived, after the fact                        |

Options 1 and 2 are the plain versions of each path. The other five are tools that build on the second one.

## 1. A Server Action or a route handler

The simplest upload is a form that posts to your server:

**`app/actions.ts`**

```ts
"use server";

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const s3 = new S3Client({ region: process.env.S3_REGION });

export async function uploadAvatar(formData: FormData) {
  // Check the session here too.
  const file = formData.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    throw new Error("Pick an image");
  }

  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: `avatars/${crypto.randomUUID()}`,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
    }),
  );
}
```

No CORS, no client library, and the bytes are right there to resize or scan. The limits come from the path. Server Actions accept 1 MB by default, and raising it takes `experimental.serverActions.bodySizeLimit`. A route handler skips that default, but on Vercel a function takes at most 4.5 MB of request body, and every byte costs function time.

**Pick it when** files are small, such as avatars or CSV imports, the app runs on a server you control, or you need to process the bytes on the way in.

## 2. Presigned URLs with the AWS SDK

Your server signs a `PutObject` URL with `@aws-sdk/s3-request-presigner`, and the browser PUTs the file to it. The file never touches your server, so the platform limits above stop mattering.

What you get is one signed request. Everything around it is yours to write: authorization, choosing the key, signing the size and type, checking the object after the upload, multipart for big files, then downloads and deletes. Each of those is a few lines, and each is easy to get wrong; [5 mistakes to avoid with presigned S3 uploads](https://s3.dimah.dev/blog/presigned-upload-mistakes) shows the common ones.

**Pick it when** you have one small upload flow and you are happy to own the code around it.

## 3. Vercel Blob

Vercel's object storage, with public or private stores, connected to your project from the dashboard. `put()` on the server sends the file through your function, so it shares the 4.5 MB limit. For larger files, Vercel Blob has client uploads: the browser calls `upload()` from `@vercel/blob/client`, and your route runs `handleUpload`, which authorizes the upload in `onBeforeGenerateToken` and hears about the finished file in `onUploadCompleted`.

`onUploadCompleted` is a webhook from Vercel to your app, so on `localhost` it needs a tunnel such as ngrok before it fires.

**Pick it when** you deploy on Vercel and want storage in the same dashboard and bill, with no bucket, IAM policy, or CORS to set up. Files live in Vercel Blob, and the records around them, such as who owns what, are yours to write.

## 4. UploadThing

A hosted file service. You declare file routes on your server with `f({ image: { maxFileSize: "4MB" } })`, authorize in `.middleware()`, and save the result in `.onUploadComplete()`. `createRouteHandler` serves them, and React components come from `generateUploadButton` and `generateUploadDropzone`, or the `useUploadThing` hook. UploadThing stores the files and serves them from `https://<APP_ID>.ufs.sh/f/<FILE_KEY>`. `UTApi` on your server deletes, renames, and signs URLs for private files.

**Pick it when** you want no infrastructure at all: a typed file router, components, storage, delivery, and support in one plan. The files live in UploadThing's storage. If you move them later, see [Move from UploadThing to your own S3 bucket](https://s3.dimah.dev/blog/migrate-from-uploadthing).

## 5. Better Upload

An upload toolkit for your own S3-compatible bucket. You declare `route()`s on the server and mount them with an adapter for Next.js and other frameworks, with ready S3 clients such as `aws()` and `cloudflare()`. The client side is the `useUploadFile` and `useUploadFiles` hooks, plus shadcn components such as an upload dropzone. Large files go up with multipart.

**Pick it when** the upload is the whole job and you want a small API on your own bucket. For what comes after the upload, it has standalone S3 helpers, and the rest is yours to build.

## 6. Uppy

A client uploader from Transloadit: the Dashboard UI, imports from Google Drive, Dropbox, or a URL through its Companion server, a webcam, Tus, and Golden Retriever to restore uploads after a crash. Its `@uppy/aws-s3` plugin uploads straight to S3, signed in one of three ways: your endpoint returns a presigned URL for each request, the browser signs with temporary credentials, or Companion signs.

**Pick it when** the uploader itself is the product: many sources, a webcam, Tus. You still write the backend that signs, and everything after the upload.

## 7. dimah-s3

The full-stack S3 framework for TypeScript, built on AWS SDK v3, for a bucket you own. You declare named routes on your server, and the browser only ever names a route:

**`lib/s3.ts`**

```ts
import { dimahS3, route } from "@dimah-s3/server";

export const s3 = dimahS3({
  client: s3Client, // your S3Client
  bucket: process.env.S3_BUCKET!,
  routes: {
    avatar: route({
      upload: { fileTypes: ["image/*"], maxFileSize: 2 * 1024 * 1024 },
      download: true,
      delete: true,
    }),
  },
});
```

The server runs your guards, picks the key, signs the exact size and type, and checks the stored object with `HeadObject` before your `onConfirmed` hook runs. Large files go up in parts and resume after a reload. The same route governs private downloads and deletes, with React hooks and shadcn components for each. Two optional plugins add the rest: `db()` for ownership, folders, and quotas, and `share()` for links with an expiry and a password.

**Pick it when** files are a feature of your app, not one form field: users upload, view, download, delete, and share, and you want one policy for all of it, in your bucket. It is the wrong pick when you want no bucket to run (UploadThing or Vercel Blob), or only the upload step (Better Upload).

## Which one?

| If you want                                                | Pick                             |
| ---------------------------------------------------------- | -------------------------------- |
| Small files, processed on the server                       | A Server Action or route handler |
| One upload flow, and you are happy to own the code         | Presigned URLs with the AWS SDK  |
| Storage inside your Vercel project, with nothing to set up | Vercel Blob                      |
| No infrastructure, a typed file router, managed delivery   | UploadThing                      |
| Only the upload step, on your bucket, in a small API       | Better Upload                    |
| A rich uploader UI with remote sources and Tus             | Uppy, plus a backend you write   |
| The whole file lifecycle, on your bucket                   | dimah-s3                         |

## At a glance

|                      | Where files live      | Large files                      | After the upload                  |
| -------------------- | --------------------- | -------------------------------- | --------------------------------- |
| Server Action, route | Wherever you put them | Capped by your platform          | You write it                      |
| AWS SDK presign      | Your bucket           | Multipart, if you write it       | You write it                      |
| Vercel Blob          | Vercel Blob           | Client uploads                   | The Blob SDK on your server       |
| UploadThing          | UploadThing storage   | Handled by the service           | `UTApi` on your server            |
| Better Upload        | Your bucket           | Multipart                        | Standalone S3 helpers             |
| Uppy                 | Your bucket or server | S3 multipart or Tus              | Your backend                      |
| dimah-s3             | Your bucket           | Multipart, resume after a reload | Download, delete, records, shares |

For a feature-by-feature table of the four libraries, see the [comparison](https://s3.dimah.dev/docs/comparison).

## Sources

Checked on December 7, 2026, against the official docs: [Next.js `serverActions`](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions), [Vercel Blob client uploads](https://vercel.com/docs/vercel-blob/client-upload), UploadThing's [file routes](https://docs.uploadthing.com/file-routes), [App Router setup](https://docs.uploadthing.com/getting-started/appdir), [working with files](https://docs.uploadthing.com/working-with-files), and [UTApi](https://docs.uploadthing.com/api-reference/ut-api), [Better Upload's quickstart](https://better-upload.com/docs/quickstart), and [Uppy's AWS S3 plugin](https://uppy.io/docs/aws-s3/).

More in the docs:

- [Comparison](https://s3.dimah.dev/docs/comparison): dimah-s3, UploadThing, Better Upload, and Uppy, feature by feature.
- [Quickstart](https://s3.dimah.dev/docs/quickstart): Your first upload route on Next.js, Hono, Express, or SvelteKit.
- [Move from UploadThing](https://s3.dimah.dev/blog/migrate-from-uploadthing): Map file routes and components, then copy your files across.

---

I maintain dimah-s3, the open-source (MIT) library this post uses. This post first appeared on the [dimah-s3 blog](https://s3.dimah.dev/blog/nextjs-file-uploads-compared).

{% github dimah-kz/dimah-s3 %}
