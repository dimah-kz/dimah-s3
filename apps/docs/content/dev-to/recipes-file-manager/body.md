This recipe builds a file manager in a Next.js app: each user gets their own folders and files, with search, sort, list and grid views, drag and drop, rename, move, delete, and a usage meter against a quota. It runs on the [`db()`](https://s3.dimah.dev/docs/db) plugin, which keeps one row per object in your database and checks ownership on every call. [`examples/with-db`](https://github.com/dimah-kz/dimah-s3/tree/main/examples/with-db) is the complete app.

It needs a dimah-s3 server from the [Quickstart](https://s3.dimah.dev/docs/quickstart), and a database that Drizzle, Prisma, or Kysely can reach.

### Create the tables and the database client

Follow the first three steps of [Database Setup](https://s3.dimah.dev/docs/db/setup): install `@dimah-s3/db`, create its tables, and wrap your connection in a client. You then have `dimahS3Db`:

**`lib/dimah-s3-db.ts`**

```ts
import { DimahS3Db } from "@dimah-s3/db";
import { prismaAdapter } from "@dimah-s3/db/adapters/prisma";
import { prisma } from "@/lib/prisma";

// Drizzle and Kysely adapters: see Database Setup.
export const dimahS3Db = DimahS3Db.client(
  prismaAdapter({ prisma, provider: "postgresql" }),
);
```

### Register db() with your session

`getSession` loads the caller, and `resolveScope` turns them into the owner of their files. A `null` scope rejects the call with `401 UNAUTHORIZED`, so the plugin needs no guard of yours:

**`lib/s3.ts`**

```ts
import { db } from "@dimah-s3/db";
import { dimahS3, route } from "@dimah-s3/server";
import { auth } from "@/lib/auth"; // Better Auth here; any auth works
import { awsS3 } from "@/lib/aws-s3";
import { dimahS3Db } from "@/lib/dimah-s3-db";

export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  plugins: [
    db({
      client: dimahS3Db,
      getSession: (request) =>
        auth.api.getSession({ headers: request.headers }),
      resolveScope: ({ session }) =>
        session ? `user:${session.user.id}` : null,
      quota: { maxBytes: 1024 ** 3, maxFiles: 1000 }, // 1 GiB, 1,000 files
    }),
  ],
  routes: {
    files: route({
      upload: { maxFileSize: 100 * 1024 * 1024 }, // 100 MB
      download: true,
      delete: true,
    }),
  },
});
```

- Every object belongs to the scope that uploaded it. A caller from another scope gets `404 OBJECT_NOT_FOUND`, so `download: true` and `delete: true` are safe here: the plugin checks ownership on each call.
- Folders belong to the scope too. To give a team one shared tree, return a team scope such as `org:{orgId}`.
- The quota is checked at upload, and again at confirm with the size S3 stored. Over it, the upload fails with `403 QUOTA_EXCEEDED`.

### Add the plugin to the browser client

`dbClient()` adds the listing and folder actions to the React client:

**`lib/s3-client.ts`**

```ts
"use client";

import { dbClient } from "@dimah-s3/db/client";
import { createS3Client } from "@dimah-s3/react";

export const s3Client = createS3Client({
  plugins: [dbClient()],
});
export const S3Provider = s3Client.Provider;
```

Wrap the app in `S3Provider` and mount one `<Toaster />`, as in the [Quickstart](https://s3.dimah.dev/docs/quickstart#add-the-ui-and-the-provider).

### Render the file manager

[`ObjectList`](https://s3.dimah.dev/docs/ui/components/object-list) renders the catalog that `dbObjectSource` loads. Each hook you pass turns on a feature:

**`components/file-manager.tsx`**

```tsx
"use client";

import { dbObjectSource } from "@dimah-s3/db/client";
import {
  useDelete,
  useDownload,
  useObjectList,
  useObjectListSelection,
  useUpload,
} from "@dimah-s3/react";
import {
  ObjectList,
  ObjectListContent,
  ObjectListHeader,
  ObjectListSearch,
  ObjectListSortMenu,
  ObjectListUploadStatus,
  ObjectListUsage,
  ObjectListViewToggle,
  UploadTrigger,
} from "@dimah-s3/ui";
import { s3Client } from "@/lib/s3-client";

export function FileManager() {
  const api = s3Client.useApi();
  const list = useObjectList({
    ...dbObjectSource(api.db, { route: "files" }),
    defaultSort: { field: "updatedAt", direction: "desc" },
  });
  const selection = useObjectListSelection(list);
  const upload = useUpload({ route: "files", maxFiles: 20, append: true });
  const download = useDownload({ route: "files" });
  const remove = useDelete({ route: "files" });

  return (
    <ObjectList
      list={list}
      selection={selection}
      upload={upload}
      download={download}
      delete={remove}
      height="32rem"
    >
      <ObjectListHeader>
        <ObjectListSearch />
        <ObjectListSortMenu />
        <ObjectListViewToggle />
        <UploadTrigger size="sm" />
      </ObjectListHeader>
      <ObjectListUsage />
      <ObjectListUploadStatus />
      <ObjectListContent />
    </ObjectList>
  );
}
```

**`app/files/page.tsx`**

```tsx
import { FileManager } from "@/components/file-manager";

export default function FilesPage() {
  return (
    <main className="mx-auto w-full max-w-4xl p-6">
      <FileManager />
    </main>
  );
}
```

| You do                                    | What happens                                              |
| ----------------------------------------- | --------------------------------------------------------- |
| Drop files on the list                    | They upload into the open folder                          |
| Click **New folder**, or drop a folder    | A folder in your database. The S3 keys never change       |
| Drag a row onto a folder, or **Move to…** | The row moves. The object stays where it is in the bucket |
| **Rename**                                | The name in your database changes. The S3 key does not    |
| Select rows, then Delete                  | The objects go from S3 and their rows are marked deleted  |
| Search                                    | Searches the open folder and the folders below it         |

## Check it works

1. Create a folder, open it, and drop two files. Both appear in the folder, and the usage line counts them.
2. Drag one file to the root and rename it. Its key in the bucket does not change.
3. Signed in as another user, the list is empty.

## Share files and folders

The [`share()`](https://s3.dimah.dev/docs/share) plugin builds on these rows. It gives a file or a folder a link anyone can open, with an expiry, a password, and a download limit, and you can revoke it. Add it with its table and the [visitor page](https://s3.dimah.dev/docs/share/visitor-page), then add **Share** to each row's menu with [`ShareLinkDialog`](https://s3.dimah.dev/docs/ui/components/share-link-dialog). `examples/with-db` shows the whole wiring.

## Next steps

More in the docs:

- [Database API](https://s3.dimah.dev/docs/db/api): Folders, moves, attributes, and quotas on the server and in the browser.
- [Object List](https://s3.dimah.dev/docs/ui/components/object-list): Every part, prop, and feature of the file browser.
- [Share links](https://s3.dimah.dev/docs/share): Links to files and folders, with expiry and passwords.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/recipes/file-manager), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
