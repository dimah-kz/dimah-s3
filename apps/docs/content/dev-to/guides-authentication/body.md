Every app that takes uploads does two checks on the server: it reads the session before it signs anything, and it checks that the caller owns a file before it hands out or deletes that file. dimah-s3 has no auth of its own. The instance [`guard`](https://s3.dimah.dev/docs/server/hooks/global-guard) reads your session, and the [`db()`](https://s3.dimah.dev/docs/db) plugin, which we recommend, records who owns each file. This guide sets both up in a Next.js app from the [Quickstart](https://s3.dimah.dev/docs/quickstart). [Without db()](https://s3.dimah.dev/docs/guides/authentication#without-db) checks ownership with key prefixes instead.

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
    // the next steps
  },
});
```

- The guard runs before every call. Without a session, the call stops with `401 UNAUTHORIZED` before anything is signed.
- `locals` is typed by the `DimahS3Locals` declaration, and reaches every route guard, hook, and plugin of the call.
- [`ticketSubject`](https://s3.dimah.dev/docs/server/upload-tickets#binding-a-ticket-to-a-user) binds each upload ticket to the user who started it.

### Create the database tables

Follow the first three steps of [Database Setup](https://s3.dimah.dev/docs/db/setup): install `@dimah-s3/db`, create its two tables with Drizzle, Prisma, or Kysely, and wrap your connection in a client:

**`lib/dimah-s3-db.ts`**

```ts
import { DimahS3Db } from "@dimah-s3/db";
import { prismaAdapter } from "@dimah-s3/db/adapters/prisma";
import { prisma } from "@/lib/prisma";

export const dimahS3Db = DimahS3Db.client(
  prismaAdapter({ prisma, provider: "postgresql" }),
);
```

### Give each file an owner

Register `db()`, and resolve each caller's scope from the user the guard set:

**`lib/s3.ts`**

```ts
import { db } from "@dimah-s3/db";
import { route } from "@dimah-s3/server";
import { dimahS3Db } from "@/lib/dimah-s3-db";

export const s3 = dimahS3({
  // client, bucket, guard, ticketSubject
  plugins: [
    db({
      client: dimahS3Db,
      resolveScope: ({ locals }) =>
        locals.userId ? `user:${locals.userId}` : null,
    }),
  ],
  routes: {
    files: route({
      upload: {
        maxFileSize: 20 * 1024 * 1024, // 20 MB
        // files/{userId}/{uuid}/{name}
        object: ({ locals }) => ({ keyFolder: locals.userId }),
      },
      download: true,
      delete: true,
    }),
  },
});
```

- Each file's row keeps the scope that uploaded it. Another user who sends that key gets `404 OBJECT_NOT_FOUND`, so `download: true` and `delete: true` are safe here.
- The same rows give you [listings and folders](https://s3.dimah.dev/docs/guides/file-manager) and [quotas](https://s3.dimah.dev/docs/guides/storage-quotas).
- `keyFolder` only keeps the bucket organized by user.

## Without db()

Without the plugin, nothing records who owns a key. The server writes every key under the uploader's folder, so check that folder on download and delete:

**`lib/s3.ts`**

```ts
// Keys of the files route: files/{userId}/{uuid}/{name}
function assertOwner(key: string, userId?: string) {
  if (!userId || !key.startsWith(`files/${userId}/`)) {
    throw s3Error("FORBIDDEN");
  }
}

files: route({
  upload: {
    maxFileSize: 20 * 1024 * 1024,
    object: ({ locals }) => ({ keyFolder: locals.userId }),
  },
  download: {
    guard: ({ key, locals }) => assertOwner(key, locals.userId),
  },
  delete: {
    guard: ({ key, locals }) => assertOwner(key, locals.userId),
  },
}),
```

The prefix check is an ownership check, because the client never picks a key. For a record of each file in your own table, see [File records](https://s3.dimah.dev/docs/guides/file-records).

## Call routes from your server

Server Actions, jobs, and scripts call routes through [`s3.api`](https://s3.dimah.dev/docs/server/setup#server-side-api-s3api) and `s3.put`. With a request, pass its headers, and the guard reads the session as usual. A job has no request: seed `locals` with the user it acts for, and the guard's first line lets it through.

```ts
// In a Server Action
await s3.api.deleteMany({ route: "files", keys }, { headers: await headers() });

// In a job that acts for one user
await s3.api.deleteMany({ route: "files", keys }, { locals: { userId } });
```

## Rate limits

The instance guard runs before anything is signed, so a rate limit belongs there. Throw `s3Error("TOO_MANY_REQUESTS")` when the caller is over theirs, and the client gets `429`. This one uses [Upstash Ratelimit](https://upstash.com/docs/redis/sdks/ratelimit-ts/overview), and limits only the calls that start an upload:

**`lib/s3.ts`**

```ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const uploadLimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(30, "1 m"), // 30 upload starts a minute
});

export const s3 = dimahS3({
  // client, bucket, ticketSubject, plugins, routes
  guard: async ({ request, locals, operation }) => {
    if (locals.userId) return;
    const userId = await getUserId(request.headers);
    if (!userId) throw s3Error("UNAUTHORIZED");
    if (operation === "upload" || operation === "multipart.init") {
      const { success } = await uploadLimit.limit(userId);
      if (!success) throw s3Error("TOO_MANY_REQUESTS");
    }
    return { locals: { userId } };
  },
});
```

## Check it works

1. Signed out, open `http://localhost:3000/api/s3/routes`. The server answers `401` with the code `UNAUTHORIZED`.
2. Signed in, upload a file. In the bucket, its key starts with `files/{your id}/`, and its row in `storage_object` has the scope `user:{your id}`.
3. Signed in as another user, download that key with [`useDownload`](https://s3.dimah.dev/docs/react/hooks/download). The server answers `404` with the code `OBJECT_NOT_FOUND` (`403 FORBIDDEN` without `db()`).

## Next steps

More in the docs:

- [File records](https://s3.dimah.dev/docs/guides/file-records): A row for every upload, from db() or from your own table.
- [Attachments](https://s3.dimah.dev/docs/guides/attachments): Files a form attaches to a post or a message, checked on the server.
- [Organizations](https://s3.dimah.dev/docs/guides/organizations): Files that belong to a team, with permissions for writes.
- [Security](https://s3.dimah.dev/docs/server/security): The full model: keys, tickets, guards, and ownership.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/authentication), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
