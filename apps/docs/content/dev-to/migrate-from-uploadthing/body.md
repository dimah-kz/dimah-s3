UploadThing is a quick way to start: a typed file router, components, and storage you never set up. Teams move off it when they want the files in their own bucket, in the region they choose, at their provider's prices, next to the rest of their data, with access rules that live in their code.

This guide moves a Next.js App Router app from UploadThing to dimah-s3, the full-stack S3 framework for TypeScript. The parts that feel familiar stay: named routes, a server hook that runs after the upload, and a dropzone. They now run on an S3-compatible bucket you own, such as Amazon S3 or Cloudflare R2.

You can move one route at a time. Both libraries run side by side on their own route handlers, `/api/uploadthing` and `/api/s3`, until the last file has moved.

## What maps to what

| UploadThing                                         | dimah-s3                                                                      |
| --------------------------------------------------- | ----------------------------------------------------------------------------- |
| `UPLOADTHING_TOKEN`                                 | Your bucket's credentials, plus `DIMAH_S3_SECRET` to sign upload tickets      |
| `createUploadthing()` and a `FileRouter`            | `dimahS3({ client, bucket, routes })`                                         |
| `f({ image: { maxFileSize: "4MB" } })`              | `route({ upload: { fileTypes: ["image/*"], maxFileSize: 4 * 1024 * 1024 } })` |
| `maxFileCount`                                      | `maxFiles` on `useUpload`                                                     |
| `.input(schema)`                                    | `clientMetadata`, read in `upload.object` and `upload.guard`                  |
| `.middleware()`, returning metadata                 | The instance or route `guard`, returning `{ locals }`                         |
| `.onUploadComplete({ metadata, file })`             | `upload.onConfirmed({ key, object, locals })`, after a `HeadObject` check     |
| `createRouteHandler()` at `/api/uploadthing`        | `toNextJsHandler(s3)` at `/api/s3/[...s3]`                                    |
| `generateUploadDropzone()`                          | `Upload` and `UploadDropzone` from `@dimah-s3/ui`                             |
| `useUploadThing(endpoint)` and `startUpload(files)` | `useUpload({ route })` and `handleFiles(files)`                               |
| `onClientUploadComplete`                            | `onSuccess(result, file)`                                                     |
| `file.ufsUrl`                                       | The object `key`, shown with `ObjectImage`, or a URL on your CDN              |
| `utapi.generateSignedURL(key)`                      | `download: true` on the route, then `useObjectUrl` or `useDownload`           |
| `utapi.deleteFiles(keys)`                           | `delete` on the route, then `useDelete`, or `s3.api.deleteMany` on the server |

## Set up the bucket

Create a bucket, credentials that can reach it, and a CORS rule that allows your app's origin. Follow the guide for your provider, then come back:

- [Upload files to AWS S3 from Next.js](https://s3.dimah.dev/blog/aws-s3-nextjs-uploads#create-the-bucket)
- [Upload files to Cloudflare R2 from Next.js](https://s3.dimah.dev/blog/cloudflare-r2-nextjs-uploads#create-the-bucket-and-a-token)

Then install the packages:

```bash
npm i @dimah-s3/server @dimah-s3/core @dimah-s3/react @fuma-translate/react @aws-sdk/client-s3
```

## Rewrite the file router

Here is a typical UploadThing route: an avatar, for signed-in users only, saved on the user once it is uploaded.

**`app/api/uploadthing/core.ts`**

```ts
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();

export const fileRouter = {
  avatar: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const session = await getSession(req);
      if (!session) throw new UploadThingError("Unauthorized");
      return { userId: session.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await db.user.update({
        where: { id: metadata.userId },
        data: { avatarUrl: file.ufsUrl },
      });
    }),
} satisfies FileRouter;
```

The same route in dimah-s3. `getSession` and `db` stand for your auth and database code, as above:

**`lib/s3.ts`**

```ts
import { S3Client } from "@aws-sdk/client-s3";
import { dimahS3, route, s3Error } from "@dimah-s3/server";

declare module "@dimah-s3/server" {
  interface DimahS3Locals {
    userId?: string;
  }
}

const client = new S3Client({
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT, // leave unset on Amazon S3
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
});

export const s3 = dimahS3({
  client,
  bucket: process.env.S3_BUCKET!,
  guard: async ({ request, locals }) => {
    // Set only by trusted server code, such as the script that moves files.
    if (locals.userId) return;
    const session = await getSession(request);
    if (!session) throw s3Error("UNAUTHORIZED");
    return { locals: { userId: session.userId } };
  },
  ticketSubject: ({ locals }) => locals.userId,
  routes: {
    avatar: route({
      upload: {
        fileTypes: ["image/*"],
        maxFileSize: 4 * 1024 * 1024, // 4 MB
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

Four things change on the way:

- **Middleware becomes a guard.** The guard runs before every call, and what it returns as `locals` reaches every later hook, as middleware metadata did. An HTTP request can never set `locals`, so a value that is already there came from your own server code.
- **You store a key, not a URL.** UploadThing hands you a URL on its CDN. In your bucket the key is the stable name, and the URL depends on how you serve the file. Add an `avatarKey` column next to `avatarUrl`.
- **`onConfirmed` trusts S3.** It runs after the server has read the stored object with `HeadObject`, so `object.size` is the size S3 holds. It runs at least once per upload, so keep the write safe to repeat, as this update is.
- **Errors carry stable codes.** Throw `s3Error("UNAUTHORIZED")` instead of an `UploadThingError`. The client gets the code and an English message.

## Mount the route handler

Add the dimah-s3 handler next to the UploadThing one. Keep `app/api/uploadthing` until every route has moved.

**`app/api/s3/[...s3]/route.ts`**

```ts
import { toNextJsHandler } from "@dimah-s3/server/next";
import { s3 } from "@/lib/s3";

export const { GET, POST, PUT, PATCH, DELETE } = toNextJsHandler(s3);
```

## Swap the components

The UI needs Tailwind CSS v4 and [shadcn](https://ui.shadcn.com/docs/installation). Install it, add the styles, and wrap the app in the provider, as in the [Quickstart](https://s3.dimah.dev/docs/quickstart#add-the-ui-and-the-provider):

```bash
npm i @dimah-s3/ui @base-ui/react class-variance-authority cn lucide-react shadcn tw-animate-css
```

**`lib/s3-client.ts`**

```ts
"use client";

import { createS3Client } from "@dimah-s3/react";

export const s3Client = createS3Client();
export const S3Provider = s3Client.Provider;
```

Then replace the dropzone. Before:

**`components/avatar-upload.tsx`**

```tsx
"use client";

import { useRouter } from "next/navigation";
import { UploadDropzone } from "@/utils/uploadthing";

export function AvatarUpload() {
  const router = useRouter();

  return (
    <UploadDropzone
      endpoint="avatar"
      onClientUploadComplete={() => router.refresh()}
      onUploadError={(error) => alert(error.message)}
    />
  );
}
```

After:

**`components/avatar-upload.tsx`**

```tsx
"use client";

import { useUpload } from "@dimah-s3/react";
import { Upload, UploadDropzone, UploadToasts } from "@dimah-s3/ui";
import { useRouter } from "next/navigation";

export function AvatarUpload() {
  const router = useRouter();
  const upload = useUpload({
    route: "avatar",
    onSuccess: () => router.refresh(),
  });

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

`UploadToasts` shows progress, the result, and errors such as a file that is too large, so `onUploadError` has nothing left to do. For a custom UI built on `useUploadThing`, `startUpload(files)` becomes `upload.handleFiles(files)`, and `isUploading` becomes `upload.isPending`.

## Show the files

The bucket is private by default. `ObjectImage` signs a short-lived URL on the route and signs it again before it expires. Until every file has moved, some users still have only an UploadThing URL, so render whichever the row has:

**`components/avatar.tsx`**

```tsx
"use client";

import { ObjectImage } from "@dimah-s3/ui";

type Props = { avatarKey: string | null; avatarUrl: string | null };

export function Avatar({ avatarKey, avatarUrl }: Props) {
  if (!avatarKey && avatarUrl) {
    return <img src={avatarUrl} alt="" className="size-16 rounded-full" />;
  }

  return (
    <ObjectImage
      route="avatar"
      objectKey={avatarKey}
      alt=""
      className="size-16 rounded-full object-cover"
      fallback={<div className="bg-muted size-16 rounded-full" />}
    />
  );
}
```

For files everyone may see, put a CDN in front of the bucket and build plain URLs from the key instead, as the [providers guide](https://s3.dimah.dev/docs/providers#make-files-public) shows.

## Move the existing files

New uploads now land in your bucket. The old ones are still on UploadThing. This script copies each one through the same `avatar` route, so the route's limits, its key layout, and its `onConfirmed` hook all apply, and the hook writes `avatarKey` as it would for a new upload.

**`scripts/move-avatars.mts`**

```ts
import { UTApi } from "uploadthing/server";
import { s3 } from "@/lib/s3";

const utapi = new UTApi();

// File names by key. listFiles pages through every file of the app.
const names = new Map<string, string>();
for (let offset = 0; ; offset += 500) {
  const page = await utapi.listFiles({ limit: 500, offset });
  for (const file of page.files) names.set(file.key, file.name);
  if (!page.hasMore) break;
}

const users = await db.user.findMany({
  where: { avatarUrl: { not: null }, avatarKey: null },
});

for (const user of users) {
  // UploadThing URLs end in /f/<FILE_KEY>.
  const fileKey = new URL(user.avatarUrl!).pathname.split("/").pop()!;
  // A signed URL opens private files too.
  const { ufsUrl } = await utapi.generateSignedURL(fileKey, { expiresIn: 300 });
  const response = await fetch(ufsUrl);
  if (!response.ok) {
    console.error("Skipped", user.id, response.status);
    continue;
  }
  const body = await response.blob();

  try {
    await s3.put(
      {
        route: "avatar",
        name: names.get(fileKey) ?? fileKey,
        type: body.type || undefined,
        body,
      },
      { locals: { userId: user.id } },
    );
    console.log("Moved", user.id);
  } catch (error) {
    // Over maxFileSize or a type the route does not accept.
    console.error("Rejected", user.id, error);
  }
}
```

Run it with your environment loaded:

```bash
npx tsx --env-file=.env scripts/move-avatars.mts
```

- `locals: { userId }` tells the guard who the file belongs to. It skips the session check, and the key and the database row land on the right user.
- The query skips users who already have an `avatarKey`, so you can run the script again after a failure. When it moves nothing, every file is across.
- If `lib/s3.ts` imports modules that only load inside Next.js, run the same loop from a temporary route handler instead, and remove it afterwards.

## Switch UploadThing off

When no row depends on an UploadThing URL:

1. Delete the old files with `utapi.deleteFiles(keys)`, or from the UploadThing dashboard.
2. Drop the `avatarUrl` column.
3. Remove `app/api/uploadthing`, `utils/uploadthing.ts`, the `NextSSRPlugin` in your layout, and UploadThing's Tailwind helper.
4. Uninstall `uploadthing` and `@uploadthing/react`, and delete `UPLOADTHING_TOKEN`.

## When to stay on UploadThing

Moving trades a plan for your storage provider's bill, plus the work of running a bucket: credentials, CORS, a CDN for public files, and your own monitoring. Stay on UploadThing when you want none of that, when its bundled support matters to you, or when your usage fits a plan with room to spare. The [comparison](https://s3.dimah.dev/docs/comparison#dimah-s3-or-uploadthing) covers the trade in more detail.

More in the docs:

- [Comparison](https://s3.dimah.dev/docs/comparison): dimah-s3, UploadThing, Better Upload, and Uppy, feature by feature.
- [Next.js uploads compared](https://s3.dimah.dev/blog/nextjs-file-uploads-compared): Seven ways to take a file in Next.js, and when to pick each.
- [Security](https://s3.dimah.dev/docs/server/security): Where keys, tickets, guards, and ownership checks belong.

---

I maintain dimah-s3, the open-source (MIT) library this post uses. This post first appeared on the [dimah-s3 blog](https://s3.dimah.dev/blog/migrate-from-uploadthing).

{% github dimah-kz/dimah-s3 %}
