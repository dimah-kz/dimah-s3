Amazon S3 is where most apps keep user files. Getting a file from the browser into a bucket is the part every app builds again.

Sending the file through a Next.js route handler works until it doesn't. On Vercel, a function accepts at most 4.5 MB in its request body, and every byte you pass through costs function time. A presigned URL fixes both: your server signs a short-lived URL, and the browser uploads straight to S3.

This guide builds that in a Next.js App Router app with dimah-s3. At the end you have a dropzone that uploads images to a private bucket, an IAM user that can reach that one bucket, object keys scoped to the signed-in user, and an image that shows the upload through a signed link.

## How it works

1. The browser asks your server to upload `photo.png` on the `avatar` route.
2. Your server checks the session, picks the object key, and signs a PUT URL for that file's exact size and type.
3. The browser uploads the file straight to S3.
4. Your server reads the stored object with `HeadObject` and runs `onConfirmed` with the size and type S3 reports.

Your AWS keys stay on the server the whole time. The browser only ever names a route.

## Create the bucket

In the S3 console, create a **General purpose** bucket in the region closest to your users. Keep the defaults: **Block all public access** on, and Object Ownership set to **Bucket owner enforced**. Uploads stay private, and your app shows them through signed links.

Note the bucket name and its region code, such as `eu-central-1`.

## Create an IAM user for the app

The app needs credentials for this bucket and nothing else. In IAM, create a user with no console access, and add this inline policy. Replace `your-bucket-name` in both ARNs:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "Objects",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:PutObjectAcl",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:AbortMultipartUpload",
        "s3:ListMultipartUploadParts"
      ],
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    },
    {
      "Sid": "Bucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::your-bucket-name"
    }
  ]
}
```

| Action                                                   | Why the app needs it                                                        |
| -------------------------------------------------------- | --------------------------------------------------------------------------- |
| `s3:PutObject`                                           | Signs uploads, single and multipart                                         |
| `s3:PutObjectAcl`                                        | Every upload carries an ACL header, `private` by default                    |
| `s3:GetObject`                                           | Reads the stored object to confirm the upload, and signs download links     |
| `s3:DeleteObject`                                        | Deletes files, and removes an upload that fails the checks                  |
| `s3:AbortMultipartUpload`, `s3:ListMultipartUploadParts` | Multipart uploads, when you turn them on                                    |
| `s3:ListBucket`                                          | Without it, S3 answers `403` instead of `404` when an object does not exist |

Then open the user's **Security credentials** tab and create an access key for **Application running outside AWS**. Copy both values: AWS shows the secret only once.

On AWS compute, such as Lambda, ECS, or EC2, skip the access key. Attach the policy to the role your code runs as, and leave `credentials` out of the `S3Client` below: the SDK finds the role's credentials itself.

## Allow your app in bucket CORS

The browser talks to S3 directly, so S3 must allow your app's origin. In the bucket's **Permissions** tab, edit **Cross-origin resource sharing (CORS)**:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://your-app.example"],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["Content-Disposition", "Content-Encoding"],
    "MaxAgeSeconds": 3000
  }
]
```

Without it, the browser blocks the upload with a CORS error, even though the URL is signed correctly. The bucket never needs `DELETE`: deletes run on your server. Keep `localhost` on a development bucket only.

## Install the packages

You need React 19.2 and Node.js 22 or newer.

```bash
npm i @dimah-s3/server @dimah-s3/core @dimah-s3/react @fuma-translate/react @aws-sdk/client-s3
```

## Configure the server

**`.env`**

```bash
S3_REGION="eu-central-1"
S3_ACCESS_KEY_ID="your-access-key-id"
S3_SECRET_ACCESS_KEY="your-secret-access-key"
S3_BUCKET="your-bucket-name"

# Signs upload tickets. Generate one with: openssl rand -base64 32
DIMAH_S3_SECRET="your-generated-secret"
```

Leave out `S3_ENDPOINT`: the SDK derives the endpoint from the region.

**`lib/s3.ts`**

```ts
import { S3Client } from "@aws-sdk/client-s3";
import { dimahS3, route } from "@dimah-s3/server";

const awsS3 = new S3Client({
  region: process.env.S3_REGION,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  // Required: the SDK default (WHEN_SUPPORTED) breaks presigned uploads.
  requestChecksumCalculation: "WHEN_REQUIRED",
});

export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  routes: {
    avatar: route({
      upload: {
        fileTypes: ["image/png", "image/jpeg", "image/webp"],
        maxFileSize: 2 * 1024 * 1024, // 2 MB
        onConfirmed: async ({ key, object }) => {
          // object.size comes from S3, not from the browser.
          console.log("Stored", key, object.size);
        },
      },
      download: true,
    }),
  },
});
```

The route name, `avatar`, is all the browser can send. The server picks the key, `avatar/{uuid}/{name}`, and signs the file's exact size and type into the URL. S3 rejects a body of any other length, so the browser cannot pick the key, the bucket, or a bigger file.

`requestChecksumCalculation` matters. With the SDK default, the signed URL carries a checksum computed before the browser has sent a byte, and S3 rejects the real file. dimah-s3 refuses to sign with that setting, so the mistake shows up on the first upload, not in production.

`DIMAH_S3_SECRET` must be at least 32 characters and the same on every server instance. See [Upload tickets](https://s3.dimah.dev/docs/server/upload-tickets).

## Mount the route handler

**`app/api/s3/[...s3]/route.ts`**

```ts
import { toNextJsHandler } from "@dimah-s3/server/next";
import { s3 } from "@/lib/s3";

export const { GET, POST, PUT, PATCH, DELETE } = toNextJsHandler(s3);
```

## Add the client and the UI

The UI needs Tailwind CSS v4 and [shadcn](https://ui.shadcn.com/docs/installation).

```bash
npm i @dimah-s3/ui @base-ui/react class-variance-authority cn lucide-react shadcn tw-animate-css
```

Add the dimah-s3 styles to your global CSS, after the Tailwind imports:

**`app/globals.css`**

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@dimah-s3/ui/styles.css";
```

Create the client, then wrap your app in its provider:

**`lib/s3-client.ts`**

```ts
"use client";

import { createS3Client } from "@dimah-s3/react";

export const s3Client = createS3Client();
export const S3Provider = s3Client.Provider;
```

**`app/layout.tsx`**

```tsx
import { Toaster } from "@dimah-s3/ui";
import { S3Provider } from "@/lib/s3-client";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <S3Provider>{children}</S3Provider>
        <Toaster />
      </body>
    </html>
  );
}
```

## Add the dropzone

**`components/avatar-upload.tsx`**

```tsx
"use client";

import { useUpload } from "@dimah-s3/react";
import { Upload, UploadDropzone, UploadToasts } from "@dimah-s3/ui";

export function AvatarUpload() {
  const upload = useUpload({ route: "avatar" });

  return (
    <>
      <Upload upload={upload}>
        <UploadDropzone />
      </Upload>
      <UploadToasts upload={upload} />
    </>
  );
}
```

Render `<AvatarUpload />` on a page and drop an image. The server signs the upload, the browser sends the file to S3, and your terminal logs the size S3 stored.

## Scope uploads to the signed-in user

So far anyone can upload. Check the session in the instance `guard`, and use the user's id to shape the key and to save the upload. `getSession` stands for your auth library's session lookup, and `db` for your database client:

**`lib/s3.ts`**

```ts
import { S3Client } from "@aws-sdk/client-s3";
import { dimahS3, route, s3Error } from "@dimah-s3/server";

declare module "@dimah-s3/server" {
  interface DimahS3Locals {
    userId?: string;
  }
}

const awsS3 = new S3Client({
  region: process.env.S3_REGION,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
});

export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  // Runs before every call.
  guard: async ({ request }) => {
    const session = await getSession(request);
    if (!session) throw s3Error("UNAUTHORIZED");
    return { locals: { userId: session.userId } };
  },
  ticketSubject: ({ locals }) => locals.userId,
  routes: {
    avatar: route({
      upload: {
        fileTypes: ["image/png", "image/jpeg", "image/webp"],
        maxFileSize: 2 * 1024 * 1024, // 2 MB
        // avatar/users/{userId}/{uuid}/{name}
        object: ({ locals }) => ({ keyFolder: `users/${locals.userId}` }),
        onConfirmed: async ({ key, locals }) => {
          await db.user.update({
            where: { id: locals.userId },
            data: { avatarKey: key },
          });
        },
      },
      download: true,
    }),
  },
});
```

- The guard runs before every call. Without a session, the upload stops with `401 UNAUTHORIZED` before anything is signed.
- `ticketSubject` binds each upload's signed ticket to the user who started it, so nobody else can confirm or continue that upload.
- `onConfirmed` runs only after S3 has the file, at least once per upload. The update above is safe to repeat.
- `keyFolder` only shapes the key. It does not stop a signed-in user from asking for another user's key. For avatars that is fine. For private documents, check ownership in `download.guard`, as [Security](https://s3.dimah.dev/docs/server/security#enforce-ownership) shows.

## Show the file

The bucket is private, so a plain S3 URL returns `403`. `ObjectImage` signs a short-lived GET URL on the `avatar` route and signs it again before it expires. Read `avatarKey` from your database in a server component, and pass it down:

**`components/avatar.tsx`**

```tsx
"use client";

import { ObjectImage } from "@dimah-s3/ui";

export function Avatar({ avatarKey }: { avatarKey: string | null }) {
  return (
    <ObjectImage
      route="avatar"
      objectKey={avatarKey}
      alt="Your avatar"
      className="size-16 rounded-full object-cover"
      fallback={<div className="bg-muted size-16 rounded-full" />}
    />
  );
}
```

For files everyone may see, such as product photos, put CloudFront in front of the bucket and build plain URLs instead, as the [Amazon S3 guide](https://s3.dimah.dev/docs/providers/aws-s3#public-files) shows.

## Before you ship

- **Check the bytes.** The browser declares the type. `verifyContent: true` reads the first bytes of the stored object after the upload and deletes a file that is not what it claims. See [Content verification](https://s3.dimah.dev/docs/server/routes#content-verification).
- **Large files.** `upload: { multipart: true }` sends big files in parts that upload in parallel and resume after a reload. Add an S3 lifecycle rule that aborts incomplete multipart uploads. See [Resumable multipart uploads from the browser](https://s3.dimah.dev/blog/resumable-multipart-uploads).
- **Deletes.** `delete: true` lets anyone who passes the guard delete a key they know. Check ownership in `delete.guard`.
- **Profile pictures.** [Avatar Upload](https://s3.dimah.dev/docs/ui/components/avatar-upload) is an image button that shows the current picture and uploads a new one.

For what goes wrong when these checks are missing, read [5 mistakes to avoid with presigned S3 uploads](https://s3.dimah.dev/blog/presigned-upload-mistakes).

## Or start from a template

The CLI creates a Next.js app with uploads in place. Fill in `.env` with your AWS values and run it.

```bash
npx @dimah-s3/cli create my-app
```

More in the docs:

- [Amazon S3](https://s3.dimah.dev/docs/providers/aws-s3): Region, CORS, and public files on S3 in the docs.
- [Security](https://s3.dimah.dev/docs/server/security): Where keys, tickets, guards, and ownership checks belong.
- [Quickstart](https://s3.dimah.dev/docs/quickstart): The same setup for Hono, Express, and SvelteKit.

---

I maintain dimah-s3, the open-source (MIT) library this post uses. This post first appeared on the [dimah-s3 blog](https://s3.dimah.dev/blog/aws-s3-nextjs-uploads). The code is on [GitHub](https://github.com/dimah-kz/dimah-s3).
