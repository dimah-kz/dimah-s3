A form that takes files uploads them first, then submits their keys with the rest of its fields. Those keys come from the browser. Before the server links one to a record, it checks that the key is a confirmed upload of this user that no other record holds. From then on, readers reach the file through its record, not through who uploaded it. This guide builds on [Authentication](https://s3.dimah.dev/docs/guides/authentication) and [File records](https://s3.dimah.dev/docs/guides/file-records), with posts as the record.

`db()` lets only the uploader's scope read a file. That fits when every reader shares that scope, such as the members of an organization: see [With db()](https://s3.dimah.dev/docs/guides/attachments#with-db). For records other users read, such as posts, keep your own record of each attachment, as in [Without db()](https://s3.dimah.dev/docs/guides/attachments#without-db).

## With db()

With the scopes from [Organizations](https://s3.dimah.dev/docs/guides/organizations), add `attachments` to the organization routes. Then check each submitted key against its row before you link it:

**`lib/attachments.ts`**

```ts
import { s3 } from "@/lib/s3";

// True when every key is a confirmed upload of this scope to `attachments`.
export async function ownedUploads(keys: string[], scope: string) {
  const rows = await Promise.all(
    keys.map((key) =>
      s3.db.objects.find({ bucket: process.env.S3_BUCKET!, key }),
    ),
  );
  return rows.every(
    (row) =>
      row?.status === "active" &&
      row.route === "attachments" &&
      row.scope === scope,
  );
}
```

- Call it in the Server Action that saves the record, with the caller's scope (`org:{organizationId}`), and refuse the form when it returns `false`.
- Link each key in a table of yours with a unique `key` column, so a file belongs to one record.
- `db()` still checks every download and delete, so only members reach the files.
- Files the form never linked stay in the scope. List them with `s3.db.objects.list(scope, { route: "attachments" })`, and delete the ones your table does not link, as in [Cleanup](https://s3.dimah.dev/docs/guides/cleanup).

## Without db()

The attachment table is the table from File records, with a `postId`. It records the upload, and later the post that holds it.

### Add the tables

**`prisma/schema.prisma`**

```prisma
model Post {
  id          String       @id @default(cuid())
  authorId    String
  body        String
  published   Boolean      @default(true)
  attachments Attachment[]
}

model Attachment {
  id          String   @id @default(cuid())
  key         String   @unique
  uploadToken String   @unique
  userId      String
  postId      String?
  post        Post?    @relation(fields: [postId], references: [id], onDelete: SetNull)
  name        String
  type        String?
  size        Int
  status      String   @default("pending") // "pending" | "active"
  expiresAt   DateTime
  createdAt   DateTime @default(now())

  @@index([postId])
  @@index([userId, status])
}
```

`postId` stays `null` until a form links the file. Deleting a post sets it back to `null`, and the [last step](https://s3.dimah.dev/docs/guides/attachments#remove-files-nobody-linked) removes the file.

### Add the attachments route

**`lib/s3.ts`**

```ts
import { route, s3Error } from "@dimah-s3/server";
import { prisma } from "@/lib/prisma";

export const s3 = dimahS3({
  // client, bucket, guard, ticketSubject, plugins
  routes: {
    attachments: route({
      plugins: { db: false }, // the Attachment table is the record
      upload: {
        fileTypes: ["image/*", "application/pdf"],
        maxFileSize: 10 * 1024 * 1024, // 10 MB
        object: ({ locals }) => ({ keyFolder: locals.userId }),
        onStart: async ({ uploadToken, key, file, expiresAt, locals }) => {
          await prisma.attachment.create({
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
          await prisma.attachment.updateMany({
            where: { uploadToken, status: "pending" },
            data: { status: "active", size: object.size, type: object.type },
          });
        },
        onRejected: async ({ uploadToken }) => {
          await prisma.attachment.deleteMany({ where: { uploadToken } });
        },
      },
      download: {
        guard: async ({ key, locals }) => {
          const file = await prisma.attachment.findUnique({
            where: { key },
            include: { post: true },
          });
          // Linked: whoever may read the post. Not linked yet: its uploader.
          const canRead = file?.post
            ? file.post.published || file.post.authorId === locals.userId
            : file?.userId === locals.userId;
          if (!canRead) throw s3Error("OBJECT_NOT_FOUND");
        },
      },
      delete: {
        guard: async ({ key, locals }) => {
          const file = await prisma.attachment.findUnique({ where: { key } });
          if (!file || file.userId !== locals.userId) {
            throw s3Error("OBJECT_NOT_FOUND");
          }
        },
        onDeleted: async ({ key }) => {
          await prisma.attachment.deleteMany({ where: { key } });
        },
      },
    }),
  },
});
```

- `plugins: { db: false }` keeps `db()` off this route. `db()` would let only the uploader download, and a post's readers are other users. Leave the line out when you have no `db()`.
- The download guard is where the record decides. Replace `published || authorId` with your own rule for who reads a post.
- The upload hooks are the ones from [File records](https://s3.dimah.dev/docs/guides/file-records#write-the-row-from-the-upload-hooks).

### Upload in the form

[`UploadField`](https://s3.dimah.dev/docs/ui/components/upload-field) submits the key of each uploaded file as a hidden input, so the form posts them with its other fields:

**`app/posts/new/post-form.tsx`**

```tsx
"use client";

import { useUpload } from "@dimah-s3/react";
import {
  UploadDropzone,
  UploadField,
  UploadFieldValue,
  UploadToasts,
} from "@dimah-s3/ui";
import { createPost } from "./actions";

export function PostForm() {
  const upload = useUpload({ route: "attachments", maxFiles: 5 });

  return (
    <form action={createPost} className="space-y-4">
      <textarea name="body" required />
      <UploadField upload={upload} name="attachments" maxFiles={5}>
        <UploadDropzone />
        <UploadFieldValue />
      </UploadField>
      <UploadToasts upload={upload} />
      <button type="submit" disabled={upload.isPending}>
        Post
      </button>
    </form>
  );
}
```

Removing a file from the field keeps the stored object. The last step deletes it.

### Link the files on submit

**`app/posts/new/actions.ts`**

```ts
"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/session";

const MAX_ATTACHMENTS = 5;

export async function createPost(formData: FormData) {
  const userId = await getUserId(await headers());
  if (!userId) throw new Error("Sign in to post.");

  const keys = [...new Set(formData.getAll("attachments").map(String))];
  if (keys.length > MAX_ATTACHMENTS) throw new Error("Too many attachments.");

  const post = await prisma.$transaction(async (tx) => {
    const post = await tx.post.create({
      data: { authorId: userId, body: String(formData.get("body")) },
    });
    const { count } = await tx.attachment.updateMany({
      where: { key: { in: keys }, userId, status: "active", postId: null },
      data: { postId: post.id },
    });
    if (count !== keys.length) {
      throw new Error("An attachment is missing, not yours, or already used.");
    }
    return post;
  });
  redirect(`/posts/${post.id}`);
}
```

- One `updateMany` is the whole check. A key of another user, an upload that never confirmed, or a file another post holds is not updated, the count falls short, and the transaction drops the post.
- `maxFiles` on the field is a limit in the browser. `MAX_ATTACHMENTS` is the one that holds.

### Show the attachments

**`app/posts/[id]/page.tsx`**

```tsx
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AttachmentList } from "./attachment-list";

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // Check that the viewer may read the post, with the rule of the download guard.
  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      attachments: {
        select: { key: true, name: true, size: true, type: true },
      },
    },
  });
  if (!post) notFound();

  return (
    <article>
      <p>{post.body}</p>
      <AttachmentList files={post.attachments} />
    </article>
  );
}
```

**`app/posts/[id]/attachment-list.tsx`**

```tsx
"use client";

import { useDownload } from "@dimah-s3/react";
import { DownloadToasts, ObjectCard } from "@dimah-s3/ui";

type AttachmentRow = {
  key: string;
  name: string;
  size: number;
  type: string | null;
};

export function AttachmentList({ files }: { files: AttachmentRow[] }) {
  const download = useDownload({ route: "attachments" });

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
        />
      ))}
      <DownloadToasts download={download} />
    </div>
  );
}
```

For an image inline in the post, render [`ObjectImage`](https://s3.dimah.dev/docs/ui/components/object-image) with the same route and key.

### Remove files nobody linked

Files that no post holds a day after upload were removed from a form, left behind by a closed tab, or belonged to a deleted post. Delete them from a scheduled job, as their uploader:

**`scripts/sweep-attachments.ts`**

```ts
import { prisma } from "@/lib/prisma";
import { s3 } from "@/lib/s3";

const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

// Up to 100 files a run. Schedule it hourly.
const stale = await prisma.attachment.findMany({
  where: { postId: null, createdAt: { lt: dayAgo } },
  take: 100,
});

for (const [userId, files] of Map.groupBy(stale, (file) => file.userId)) {
  await s3.api.deleteMany(
    { route: "attachments", keys: files.map((file) => file.key) },
    { locals: { userId } },
  );
}
```

The delete guard passes because `locals.userId` is the uploader, and `onDeleted` removes each row.

## Check it works

1. Post with two files. Both rows get the post's id, and another signed-in user downloads them from the post.
2. Change a hidden `attachments` input to another user's key, or to a key an earlier post holds, and submit. The action throws, and no post is created.
3. Upload a file, remove it from the field, and leave. A day later, the sweep deletes the object and its row.
4. Signed in as another user, download a key no post holds. The server answers `404` with the code `OBJECT_NOT_FOUND`.

## Next steps

More in the docs:

- [Forms](https://s3.dimah.dev/docs/react/forms): UploadField with React Hook Form or TanStack Form, and its rules.
- [Object Card](https://s3.dimah.dev/docs/ui/components/object-card): Download and delete actions for one stored file.
- [Cleanup](https://s3.dimah.dev/docs/guides/cleanup): Purge unfinished uploads, and delete files when an account goes.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/attachments), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
