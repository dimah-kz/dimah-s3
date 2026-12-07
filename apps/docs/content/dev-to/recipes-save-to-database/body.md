This recipe keeps a table of your own with one row per uploaded file: its key, its owner, and the name, size, and type S3 stored. The server writes the row after it has checked the object in the bucket, checks ownership against it on download and delete, and removes it when the file is deleted.

It builds on [Upload files with Better Auth, Clerk, or Auth.js](https://s3.dimah.dev/docs/recipes/auth), which provides `getUserId` and the guard that sets `locals.userId`. For folders, quotas, and listing endpoints without a table of your own, use the [`db()` plugin](https://s3.dimah.dev/docs/recipes/save-to-database#when-to-use-the-db-plugin) instead.

### Add the table

**Prisma**

**`prisma/schema.prisma`**

```prisma
model File {
  id        String   @id @default(cuid())
  key       String   @unique
  userId    String
  name      String
  size      Int // up to 2 GiB; use BigInt for larger files
  type      String
  createdAt DateTime @default(now())

  @@index([userId])
}
```

```bash
npx prisma migrate dev --name files
```

**Drizzle**

**`db/schema.ts`**

```ts
import {
  bigint,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const files = pgTable(
  "files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull().unique(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    size: bigint("size", { mode: "number" }).notNull(),
    type: text("type").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("files_user_id_idx").on(table.userId)],
);
```

```bash
npx drizzle-kit push
```

The key is unique: it is the file's stable name in the bucket, and what every download and delete names. Store the key, not a URL. A URL depends on how you serve the file, and a signed one expires.

### Write and remove rows from the route

Write the row in [`onConfirmed`](https://s3.dimah.dev/docs/server/hooks/upload), check it in the download and delete guards, and remove it in [`onDeleted`](https://s3.dimah.dev/docs/server/hooks/delete):

**Prisma**

**`lib/s3.ts`**

```ts
import { dimahS3, route, s3Error } from "@dimah-s3/server";
import { awsS3 } from "@/lib/aws-s3";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/session";

declare module "@dimah-s3/server" {
  interface DimahS3Locals {
    userId?: string;
  }
}

async function assertOwner(key: string, userId?: string) {
  const file = await prisma.file.findUnique({ where: { key } });
  if (!userId || file?.userId !== userId) throw s3Error("FORBIDDEN");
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
        object: ({ locals }) => ({ keyFolder: `users/${locals.userId}` }),
        onConfirmed: async ({ key, file, object, locals }) => {
          // Runs at least once per upload: the upsert makes a replay harmless.
          await prisma.file.upsert({
            where: { key },
            create: {
              key,
              userId: locals.userId!,
              name: object.name ?? file.name,
              size: object.size,
              type: object.type ?? "application/octet-stream",
            },
            update: {},
          });
        },
      },
      download: {
        guard: ({ key, locals }) => assertOwner(key, locals.userId),
      },
      delete: {
        guard: ({ key, locals }) => assertOwner(key, locals.userId),
        onDeleted: async ({ key }) => {
          await prisma.file.deleteMany({ where: { key } });
        },
      },
    }),
  },
});
```

**Drizzle**

**`lib/s3.ts`**

```ts
import { dimahS3, route, s3Error } from "@dimah-s3/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { files } from "@/db/schema";
import { awsS3 } from "@/lib/aws-s3";
import { getUserId } from "@/lib/session";

declare module "@dimah-s3/server" {
  interface DimahS3Locals {
    userId?: string;
  }
}

async function assertOwner(key: string, userId?: string) {
  const [file] = await db.select().from(files).where(eq(files.key, key));
  if (!userId || file?.userId !== userId) throw s3Error("FORBIDDEN");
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
        object: ({ locals }) => ({ keyFolder: `users/${locals.userId}` }),
        onConfirmed: async ({ key, file, object, locals }) => {
          // Runs at least once per upload: a replay hits the unique key.
          await db
            .insert(files)
            .values({
              key,
              userId: locals.userId!,
              name: object.name ?? file.name,
              size: object.size,
              type: object.type ?? "application/octet-stream",
            })
            .onConflictDoNothing({ target: files.key });
        },
      },
      download: {
        guard: ({ key, locals }) => assertOwner(key, locals.userId),
      },
      delete: {
        guard: ({ key, locals }) => assertOwner(key, locals.userId),
        onDeleted: async ({ key }) => {
          await db.delete(files).where(eq(files.key, key));
        },
      },
    }),
  },
});
```

- `onConfirmed` runs after the server has read the stored object with `HeadObject`. `object.size` and `object.type` are what S3 holds, not what the browser declared.
- It runs at least once per upload: a retried confirm runs it again for the same key. The unique key turns the second write into a no-op.
- The row is the ownership record, so the guards check it instead of the key prefix. A key with no row, such as an upload that never confirmed, is refused.

### List the user's files

Read the rows in a Server Component, and render them on the client with [`ObjectCard`](https://s3.dimah.dev/docs/ui/components/object-card), which adds the download and delete actions:

**`app/files/page.tsx`**

```tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/session";
import { FileList } from "./file-list";

export default async function FilesPage() {
  const userId = await getUserId(await headers());
  if (!userId) redirect("/sign-in");

  // Drizzle: db.select().from(files).where(eq(files.userId, userId))
  const files = await prisma.file.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return <FileList files={files} />;
}
```

**`app/files/file-list.tsx`**

```tsx
"use client";

import { useDelete, useDownload, useUpload } from "@dimah-s3/react";
import {
  DeleteToasts,
  DownloadToasts,
  ObjectCard,
  Upload,
  UploadDropzone,
  UploadToasts,
} from "@dimah-s3/ui";
import { useRouter } from "next/navigation";

type StoredFile = { key: string; name: string; size: number; type: string };

export function FileList({ files }: { files: StoredFile[] }) {
  const router = useRouter();
  const upload = useUpload({
    route: "files",
    maxFiles: 10,
    onSuccess: () => router.refresh(),
  });
  const download = useDownload({ route: "files" });
  const remove = useDelete({ route: "files" });

  return (
    <div className="flex flex-col gap-3">
      <Upload upload={upload}>
        <UploadDropzone />
      </Upload>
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
      <UploadToasts upload={upload} />
      <DownloadToasts download={download} />
      <DeleteToasts delete={remove} />
    </div>
  );
}
```

`onSuccess` runs after the server's `onConfirmed`, so the row exists when the page refreshes.

## Check it works

1. Upload a file on `/files`. A row appears in the table, with the size from S3.
2. Delete it from its card. The object and the row are both gone.
3. Signed in as another user, `/files` is empty, and a download of the first user's key answers `403` with the code `FORBIDDEN`.

## When to use the db() plugin

A table of your own fits a flat list of files per user. When the app needs folders, search and paging over many files, quotas, or share links, use [`db()`](https://s3.dimah.dev/docs/db). It keeps a row per object in its own tables, checks ownership on every call, and serves the listing endpoints that [`ObjectList`](https://s3.dimah.dev/docs/ui/components/object-list) reads. [Build a file manager](https://s3.dimah.dev/docs/recipes/file-manager) sets it up.

## Next steps

More in the docs:

- [Build a file manager](https://s3.dimah.dev/docs/recipes/file-manager): Folders, search, move, and quotas on the db() plugin.
- [Upload Hooks](https://s3.dimah.dev/docs/server/hooks/upload): Every upload hook, its context, and when it runs.
- [Delete Hooks](https://s3.dimah.dev/docs/server/hooks/delete): Authorize deletes and clean up after S3 removes an object.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/recipes/save-to-database), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
