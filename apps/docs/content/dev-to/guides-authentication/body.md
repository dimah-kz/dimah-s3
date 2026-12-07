dimah-s3 has no auth of its own. The instance [`guard`](https://s3.dimah.dev/docs/server/hooks/global-guard) reads your session once per call and returns the user as `locals`, and every route guard and hook after it reads `locals`. This guide sets that up in a Next.js app from the [Quickstart](https://s3.dimah.dev/docs/quickstart).

### Read the user from the session

Write one helper that returns the signed-in user's id, or `null`. It takes the request headers, so the guard and your Server Components can share it:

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

`auth()` needs `clerkMiddleware()` to run on `/api/s3`.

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

Auth.js leaves `user.id` out of the session until you add it in the `session` callback. See [Extending the session](https://authjs.dev/guides/extending-the-session).

### Set the user in the instance guard

**`lib/s3.ts`**

```ts
import { dimahS3, s3Error } from "@dimah-s3/server";
import { awsS3 } from "@/lib/aws-s3"; // your S3Client, as in the Quickstart
import { getUserId } from "@/lib/session";

declare module "@dimah-s3/server" {
  interface DimahS3Locals {
    userId?: string;
  }
}

export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  guard: async ({ request, locals }) => {
    // Set by your own server code only: an HTTP request never carries locals.
    if (locals.userId) return;
    const userId = await getUserId(request.headers);
    if (!userId) throw s3Error("UNAUTHORIZED");
    return { locals: { userId } };
  },
  ticketSubject: ({ locals }) => locals.userId,
  routes: {
    // the next step
  },
});
```

- The guard runs before every call. Without a session, the call stops with `401 UNAUTHORIZED` before anything is signed.
- `locals` is typed by the `DimahS3Locals` declaration, and reaches every route guard and hook of the call.
- [`ticketSubject`](https://s3.dimah.dev/docs/server/upload-tickets#binding-a-ticket-to-a-user) binds each upload ticket to the user who started it.

### Keep each user's files apart

Put every upload under its user's folder, and check that folder on download and delete:

**`lib/s3.ts`**

```ts
import { route } from "@dimah-s3/server";

// Keys of the files route: files/{userId}/{uuid}/{name}
function assertOwner(key: string, userId?: string) {
  if (!userId || !key.startsWith(`files/${userId}/`)) {
    throw s3Error("FORBIDDEN");
  }
}

export const s3 = dimahS3({
  // client, bucket, guard, ticketSubject
  routes: {
    files: route({
      upload: {
        maxFileSize: 20 * 1024 * 1024, // 20 MB
        object: ({ locals }) => ({ keyFolder: locals.userId }),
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

The server writes every key, under the folder of the user who uploads, so the prefix check is an ownership check. For records, folders, and quotas, use [`db()`](https://s3.dimah.dev/docs/db) instead, as in [File manager](https://s3.dimah.dev/docs/guides/file-manager).

## Call routes from your server

Server Actions, jobs, and scripts call routes through [`s3.api`](https://s3.dimah.dev/docs/server/setup#server-side-api-s3api) and `s3.put`. With a request, pass its headers, and the guard reads the session as usual. A job has no request: seed `locals` with the user it acts for, and the guard's first line lets it through.

```ts
// In a Server Action
await s3.api.deleteMany({ route: "files", keys }, { headers: await headers() });

// In a job that deletes an account's files
await s3.api.deleteMany({ route: "files", keys }, { locals: { userId } });
```

## Rate limits

The instance guard runs on every call, before anything is signed, so a rate limit belongs there. Throw `s3Error("TOO_MANY_REQUESTS")` when the caller is over theirs, and the client gets `429`.

## Check it works

1. Signed out, open `http://localhost:3000/api/s3/routes`. The server answers `401` with the code `UNAUTHORIZED`.
2. Signed in, upload a file. In the bucket, its key starts with `files/{your id}/`.
3. Signed in as another user, download that key with [`useDownload`](https://s3.dimah.dev/docs/react/hooks/download). The server answers `403` with the code `FORBIDDEN`.

## Next steps

More in the docs:

- [Organizations](https://s3.dimah.dev/docs/guides/organizations): Files that belong to a team, with permissions for writes.
- [Profile pictures and logos](https://s3.dimah.dev/docs/guides/profile-pictures): Public images with a long cache, replaced on each upload.
- [Security](https://s3.dimah.dev/docs/server/security): The full model: keys, tickets, guards, and ownership.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/authentication), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
