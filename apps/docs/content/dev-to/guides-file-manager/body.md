A file manager needs a record of every file: who owns it, which folder holds it, and how much the owner stores. The [`db()`](https://s3.dimah.dev/docs/db) plugin keeps one row per object in your database, checks ownership on every call, and serves the listings that [`ObjectList`](https://s3.dimah.dev/docs/ui/components/object-list) renders. This guide builds on [Authentication](https://s3.dimah.dev/docs/guides/authentication). [`examples/with-db`](https://github.com/dimah-kz/dimah-s3/tree/main/examples/with-db) is a complete app.

### Create the tables and the database client

Follow the first three steps of [Database Setup](https://s3.dimah.dev/docs/db/setup): install `@dimah-s3/db`, create its tables with Drizzle, Prisma, or Kysely, and wrap your connection in a client. You then have `dimahS3Db`:

**`lib/dimah-s3-db.ts`**

```ts
import { DimahS3Db } from "@dimah-s3/db";
import { prismaAdapter } from "@dimah-s3/db/adapters/prisma";
import { prisma } from "@/lib/prisma";

export const dimahS3Db = DimahS3Db.client(
  prismaAdapter({ prisma, provider: "postgresql" }),
);
```

### Register db()

`resolveScope` names the owner of the caller's files, from the `locals` your instance guard set. A `null` scope rejects the call with `401 UNAUTHORIZED`:

**`lib/s3.ts`**

```ts
import { db } from "@dimah-s3/db";
import { dimahS3, route } from "@dimah-s3/server";
import { dimahS3Db } from "@/lib/dimah-s3-db";

export const s3 = dimahS3({
  // client, bucket, guard
  plugins: [
    db({
      client: dimahS3Db,
      resolveScope: ({ locals }) =>
        locals.userId ? `user:${locals.userId}` : null,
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

- Every object belongs to the scope that uploaded it, and a caller from another scope gets `404 OBJECT_NOT_FOUND`. That is why `download: true` and `delete: true` are safe here.
- Folders belong to the scope too. For one tree per team, return `org:{organizationId}` instead, with the organization from [Organizations](https://s3.dimah.dev/docs/guides/organizations).
- The quota is checked at upload, and again at confirm with the size S3 stored. Over it, the upload fails with `403 QUOTA_EXCEEDED`.

### Add the client plugin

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

### Render the file manager

`dbObjectSource` loads the rows, and each hook you pass to `ObjectList` turns on a feature:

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

Files dropped on the list upload into the open folder. **New folder**, **Rename**, and **Move to…** change rows in your database; the S3 keys never change. Search covers the open folder and the folders below it.

### Clean up unfinished uploads

An upload that starts and never confirms leaves a `pending` row, and maybe an object. Run [`purgeStale`](https://s3.dimah.dev/docs/db/purge) from a scheduled job, such as a daily cron:

**`scripts/purge-uploads.ts`**

```ts
import { s3 } from "@/lib/s3";

// Each pass cleans up to 100 expired uploads.
for (;;) {
  const { purged, more } = await s3.db.purgeStale();
  if (!more || purged === 0) break;
}

// Deleted rows are kept for audit. Drop the ones older than 30 days.
await s3.db.pruneDeleted({ olderThan: Date.now() - 30 * 24 * 60 * 60 * 1000 });
```

## Check it works

1. Create a folder, open it, and drop two files. Both land in the folder, and the usage line counts them.
2. Drag one file to the root and rename it. Its key in the bucket does not change.
3. Signed in as another user, the list is empty.

## Share files and folders

[`share()`](https://s3.dimah.dev/docs/share) builds on these rows. It gives a file or a folder a link anyone can open, with an expiry, a password, and a download limit, until you revoke it. Add its table and the [visitor page](https://s3.dimah.dev/docs/share/visitor-page), then add **Share** to each row's menu with [`ShareLinkDialog`](https://s3.dimah.dev/docs/ui/components/share-link-dialog), as `examples/with-db` does.

## Next steps

More in the docs:

- [Database API](https://s3.dimah.dev/docs/db/api): Folders, moves, attributes, and quotas on the server and in the browser.
- [Object List](https://s3.dimah.dev/docs/ui/components/object-list): Every part, prop, and feature of the file browser.
- [Share links](https://s3.dimah.dev/docs/share): Links to files and folders, with expiry and passwords.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/file-manager), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
