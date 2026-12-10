A file manager needs a record of every file: who owns it, which folder holds it, and how much the owner stores. Folders live in that record, not in the storage keys, so a rename or a move never copies bytes. The [`db()`](https://s3.dimah.dev/docs/db) plugin keeps these rows, checks ownership on every call, and serves the listings that [`ObjectList`](https://s3.dimah.dev/docs/ui/components/object-list) renders. This guide builds on [Authentication](https://s3.dimah.dev/docs/guides/authentication), which registered `db()`. [`examples/with-db`](https://github.com/dimah-kz/dimah-s3/tree/main/examples/with-db) is a complete app.

### Add a quota

`resolveScope` names the owner of the caller's files, from the `locals` your instance guard set. Add a `quota` to the same `db()`:

**`lib/s3.ts`**

```ts
import { db } from "@dimah-s3/db";
import { dimahS3, route } from "@dimah-s3/server";
import { dimahS3Db } from "@/lib/dimah-s3-db";

export const s3 = dimahS3({
  // client, bucket, guard, ticketSubject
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
- The quota is checked at upload, and again at confirm with the size S3 stored. Over it, the upload fails with `403 QUOTA_EXCEEDED`. For a quota per plan, see [Storage quotas](https://s3.dimah.dev/docs/guides/storage-quotas).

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

An upload that starts and never confirms leaves a `pending` row, which counts against the quota until it expires. Schedule the purge job from [Cleanup](https://s3.dimah.dev/docs/guides/cleanup#purge-unfinished-uploads) to remove those rows and their objects.

## Share files and folders

[`share()`](https://s3.dimah.dev/docs/share) builds on these rows. It gives a file or a folder a link anyone can open, with an expiry, a password, and a download limit, until you revoke it. Add its table and the [visitor page](https://s3.dimah.dev/docs/share/visitor-page), then add **Share** to each row's menu with [`ShareLinkDialog`](https://s3.dimah.dev/docs/ui/components/share-link-dialog), as `examples/with-db` does.

## Without db()

`ObjectList` renders any source, not only `db()`. Pass [`useObjectList`](https://s3.dimah.dev/docs/react/hooks/object-list) a `query` that reads a page of your own [file records](https://s3.dimah.dev/docs/guides/file-records):

**`components/file-manager.tsx`**

```tsx
const list = useObjectList({
  query: ({ cursor, sort, search, signal }) =>
    fetchFiles({ cursor, sort, search, signal }), // your endpoint
  getId: (file) => file.id,
  getFile: (file) => ({
    name: file.name,
    objectKey: file.key,
    size: file.size,
  }),
});
```

Folders, moves, renames, and the quota are then yours to build: a `folderId` column, endpoints that change it, and the checks in [Storage quotas](https://s3.dimah.dev/docs/guides/storage-quotas#without-db). That is most of what `db()` does, which is why this guide uses it.

## Check it works

1. Create a folder, open it, and drop two files. Both land in the folder, and the usage line counts them.
2. Drag one file to the root and rename it. Its key in the bucket does not change.
3. Signed in as another user, the list is empty.

## Next steps

More in the docs:

- [Database API](https://s3.dimah.dev/docs/db/api): Folders, moves, attributes, and quotas on the server and in the browser.
- [Object List](https://s3.dimah.dev/docs/ui/components/object-list): Every part, prop, and feature of the file browser.
- [Share links](https://s3.dimah.dev/docs/share): Links to files and folders, with expiry and passwords.
- [Cleanup](https://s3.dimah.dev/docs/guides/cleanup): Purge unfinished uploads, and delete files when an account goes.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/file-manager), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
