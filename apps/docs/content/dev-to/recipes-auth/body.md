This recipe puts a dimah-s3 route behind the auth your app already has. Only signed-in users can upload, each user's files land in their own folder, and a user can download or delete only their own files. It uses the Next.js App Router and builds on the [Quickstart](https://s3.dimah.dev/docs/quickstart).

### Read the user from the session

Write one helper that returns the signed-in user's id, or `null`. It takes the request headers, so the same function works in the dimah-s3 guard and in your Server Components:

**Better Auth**

**`lib/session.ts`**

```ts
import { auth } from "@/lib/auth"; // your betterAuth() instance

export async function getUserId(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  return session?.user.id ?? null;
}
```

**Clerk**

**`lib/session.ts`**

```ts
import { auth } from "@clerk/nextjs/server";

// Clerk reads the request itself, so the headers are not needed.
export async function getUserId(_headers: Headers) {
  const { userId } = await auth();
  return userId;
}
```

`auth()` needs `clerkMiddleware()` to run on `/api/s3`. Clerk's default matcher covers API routes.

**Auth.js**

**`lib/session.ts`**

```ts
import { auth } from "@/auth"; // your NextAuth() export

// Auth.js reads the request itself, so the headers are not needed.
export async function getUserId(_headers: Headers) {
  const session = await auth();
  return session?.user?.id ?? null;
}
```

Auth.js leaves `user.id` out of the session by default. Add it in the `session` callback, as Auth.js's [extending the session](https://authjs.dev/guides/extending-the-session) guide shows.

### Guard every call

Read the user in the instance [`guard`](https://s3.dimah.dev/docs/server/hooks/global-guard), and pass the id on as `locals`. Shape each key with it, and check it on download and delete:

**`lib/s3.ts`**

```ts
import { dimahS3, route, s3Error } from "@dimah-s3/server";
import { awsS3 } from "@/lib/aws-s3"; // your S3Client, as in the Quickstart
import { getUserId } from "@/lib/session";

declare module "@dimah-s3/server" {
  interface DimahS3Locals {
    userId?: string;
  }
}

// Every key a user uploads starts with files/users/{userId}/.
function assertOwner(key: string, userId?: string) {
  if (!userId || !key.startsWith(`files/users/${userId}/`)) {
    throw s3Error("FORBIDDEN");
  }
}

export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  guard: async ({ request }) => {
    const userId = await getUserId(request.headers);
    if (!userId) throw s3Error("UNAUTHORIZED");
    return { locals: { userId } };
  },
  ticketSubject: ({ locals }) => locals.userId,
  routes: {
    files: route({
      upload: {
        maxFileSize: 20 * 1024 * 1024, // 20 MB
        // files/users/{userId}/{uuid}/{name}
        object: ({ locals }) => ({ keyFolder: `users/${locals.userId}` }),
      },
      download: {
        guard: ({ key, locals }) => assertOwner(key, locals.userId),
      },
      delete: {
        guard: ({ key, locals }) => assertOwner(key, locals.userId),
      },
    }),
  },
});
```

- The guard runs before every call. Without a session, the call stops with `401 UNAUTHORIZED` before anything is signed.
- An HTTP request can never set `locals`, so `locals.userId` always comes from your session.
- The server writes every key, under the uploader's own folder, so the prefix check in `assertOwner` is an ownership check: nobody can upload into another user's folder.
- [`ticketSubject`](https://s3.dimah.dev/docs/server/upload-tickets#binding-a-ticket-to-a-user) binds each upload ticket to its user, so a leaked ticket is useless to anyone else.

The browser client calls `/api/s3` on your own origin, so the session cookie goes with every call. For a server on another origin, pass `credentials` to `createS3Client`, as [React Setup](https://s3.dimah.dev/docs/react/setup) shows.

### Upload from a page

Nothing changes on the client. Render the dropzone from the Quickstart on a page that only signed-in users reach:

**`components/file-upload.tsx`**

```tsx
"use client";

import { useUpload } from "@dimah-s3/react";
import { Upload, UploadDropzone, UploadToasts } from "@dimah-s3/ui";

export function FileUpload() {
  const upload = useUpload({ route: "files" });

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

## Check it works

1. Signed out, open `http://localhost:3000/api/s3/routes`. The server answers `401` with the code `UNAUTHORIZED`.
2. Signed in, upload a file. In the bucket, its key starts with `files/users/{your id}/`.
3. Signed in as another user, download that key with [`useDownload`](https://s3.dimah.dev/docs/react/hooks/download). The server answers `403` with the code `FORBIDDEN`.

## Common mistakes

- **Taking the user id from the client.** A user id in `clientMetadata`, a header, or the body is whatever the caller sends. Read it from the session in the guard.
- **`download: true` or `delete: true` with no guard.** Any signed-in user can then reach any key they know under the route. Keep the ownership guards, or use [`db()`](https://s3.dimah.dev/docs/db).
- **Saving only after the client says it is done.** Save in [`onConfirmed`](https://s3.dimah.dev/docs/server/hooks/upload), which runs after the server has read the stored object. The next recipe shows how.

## Next steps

More in the docs:

- [Save uploads to your database](https://s3.dimah.dev/docs/recipes/save-to-database): Write a row per file with Prisma or Drizzle, and list it.
- [Build a file manager](https://s3.dimah.dev/docs/recipes/file-manager): Folders, search, move, and quotas on the db() plugin.
- [Security](https://s3.dimah.dev/docs/server/security): The full model: keys, tickets, guards, and ownership.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/recipes/auth), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
