An app needs to know which files exist, who owns them, and how big they are. The usual answer is one row per file, written by your server once the storage has the object, from the size and type the storage reports. The [`db()`](https://s3.dimah.dev/docs/db) plugin keeps these rows for you. This guide also builds them in your own table, for files that need columns and relations of your own. It builds on [Authentication](https://s3.dimah.dev/docs/guides/authentication).

## With db()

Authentication registered `db()`, so every upload already has a row in `storage_object`. Read the rows on the server with `s3.db`:

```ts
const scope = `user:${userId}`;

// The newest files of one route, 50 at a time
const { objects, nextCursor } = await s3.db.objects.list(scope, {
  route: "files",
  sort: { field: "createdAt", direction: "desc" },
});

// One row, whatever its status
const file = await s3.db.objects.find({ bucket: process.env.S3_BUCKET!, key });
```

- A row is `pending` from the start of an upload, `active` once S3 confirmed the object, and `deleted` after a delete. `list` returns active rows unless you pass `status`.
- `size` and `contentType` come from HeadObject at confirm, not from the browser.
- Point your own records at a file by its key, as [Attachments](https://s3.dimah.dev/docs/guides/attachments#with-db) does. Store the key, never a URL: build the URL when you show the file.
- Your own JSON on each row goes in [attributes](https://s3.dimah.dev/docs/db/api#attributes). Every row field is in [`StorageObject`](https://s3.dimah.dev/docs/db/api#dbobjects).

## Without db()

The same row in your own table takes three upload hooks and a guard. With `db()` registered, add `plugins: { db: false }` to the route to keep only your own rows.

### Add the table

**Prisma**

**`prisma/schema.prisma`**

```prisma
model File {
  id          String   @id @default(cuid())
  key         String   @unique
  uploadToken String   @unique
  userId      String
  name        String
  type        String?
  size        Int // bytes: declared until confirm, then what S3 stored
  status      String   @default("pending") // "pending" | "active"
  expiresAt   DateTime // an upload not confirmed by then never will be
  createdAt   DateTime @default(now())

  @@index([userId, status])
}
```

**Drizzle**

**`db/schema.ts`**

```ts
import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const file = pgTable(
  "file",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    key: text("key").notNull().unique(),
    uploadToken: text("upload_token").notNull().unique(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    type: text("type"),
    // bytes: declared until confirm, then what S3 stored
    size: integer("size").notNull(),
    status: text("status", { enum: ["pending", "active"] })
      .notNull()
      .default("pending"),
    // an upload not confirmed by then never will be
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("file_user_status_idx").on(table.userId, table.status)],
);
```

An `integer` holds files up to 2 GB. Use a 64-bit column for larger ones. The examples below use Prisma.

### Write the row from the upload hooks

**`lib/s3.ts`**

```ts
import { dimahS3, route } from "@dimah-s3/server";
import { prisma } from "@/lib/prisma";

export const s3 = dimahS3({
  // client, bucket, guard, ticketSubject
  routes: {
    files: route({
      upload: {
        maxFileSize: 100 * 1024 * 1024, // 100 MB
        object: ({ locals }) => ({ keyFolder: locals.userId }),
        onStart: async ({ uploadToken, key, file, expiresAt, locals }) => {
          await prisma.file.create({
            data: {
              key,
              uploadToken,
              userId: locals.userId!,
              name: file.name,
              size: file.size,
              expiresAt,
            },
          });
        },
        onConfirmed: async ({ uploadToken, object }) => {
          await prisma.file.updateMany({
            where: { uploadToken, status: "pending" },
            data: { status: "active", size: object.size, type: object.type },
          });
        },
        onRejected: async ({ uploadToken }) => {
          await prisma.file.deleteMany({ where: { uploadToken } });
        },
      },
    }),
  },
});
```

- `onStart` runs before the browser sends a byte, so every upload has a row, even one that never finishes. Its `file` is what the browser declared.
- `onConfirmed` gets `object` from HeadObject: the size and type S3 stored. It runs at least once per upload, and a replay finds no pending row, so it changes nothing twice.
- `onRejected` runs when confirm refused the object, for its size, type, or content, and deleted it.

### Check ownership from the row

**`lib/s3.ts`**

```ts
import { s3Error, type ObjectContext } from "@dimah-s3/server";

// Another user's key gets the same 404 as a key that does not exist.
async function ownFile({ key, locals }: ObjectContext) {
  const file = await prisma.file.findUnique({ where: { key } });
  if (!file || file.userId !== locals.userId) {
    throw s3Error("OBJECT_NOT_FOUND");
  }
}

files: route({
  upload: {
    // as above
  },
  download: { guard: ownFile },
  delete: {
    guard: ownFile,
    onDeleted: async ({ key }) => {
      await prisma.file.deleteMany({ where: { key } });
    },
  },
}),
```

Delete is idempotent: `onDeleted` also runs for a key that never landed, so the row of an unfinished upload goes too.

### List the files

Read the rows in a Server Component, and render each one with [`ObjectCard`](https://s3.dimah.dev/docs/ui/components/object-card):

**`app/files/page.tsx`**

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { FileCards } from "@/components/file-cards";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/session";

export default async function FilesPage() {
  const userId = await getUserId(await headers());
  if (!userId) redirect("/sign-in");

  const files = await prisma.file.findMany({
    where: { userId, status: "active" },
    select: { key: true, name: true, size: true, type: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return <FileCards files={files} />;
}
```

**`components/file-cards.tsx`**

```tsx
"use client";

import { useDelete, useDownload } from "@dimah-s3/react";
import { DeleteToasts, DownloadToasts, ObjectCard } from "@dimah-s3/ui";
import { useRouter } from "next/navigation";

type FileRow = { key: string; name: string; size: number; type: string | null };

export function FileCards({ files }: { files: FileRow[] }) {
  const router = useRouter();
  const download = useDownload({ route: "files" });
  const remove = useDelete({ route: "files" });

  return (
    <div className="grid gap-2">
      {files.map((file) => (
        <ObjectCard
          key={file.key}
          objectKey={file.key}
          fileName={file.name}
          fileSize={file.size}
          contentType={file.type}
          download={download}
          delete={remove}
          onDeleted={() => router.refresh()}
        />
      ))}
      <DownloadToasts download={download} />
      <DeleteToasts delete={remove} />
    </div>
  );
}
```

A row of an upload that never confirms stays `pending`. Remove those on a schedule, as in [Cleanup](https://s3.dimah.dev/docs/guides/cleanup#without-db).

## Check it works

1. Upload a file. Its row is `active`, with the size S3 stored.
2. Start a large upload and close the tab. Its row stays `pending` until `expiresAt`, and the list leaves it out.
3. Signed in as another user, download the first key with [`useDownload`](https://s3.dimah.dev/docs/react/hooks/download). The server answers `404` with the code `OBJECT_NOT_FOUND`.

## Next steps

More in the docs:

- [Attachments](https://s3.dimah.dev/docs/guides/attachments): Link uploaded files to a post or a message, checked on the server.
- [Storage quotas](https://s3.dimah.dev/docs/guides/storage-quotas): Cap what each user stores, from these rows.
- [Upload Hooks](https://s3.dimah.dev/docs/server/hooks/upload): Every upload hook, its context, and what happens when one throws.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/file-records), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
