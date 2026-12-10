A quota caps what each owner stores: bytes, files, or both, often per plan. The browser declares a file's size before it uploads, and only the stored object can be trusted, so a quota checks twice: at upload with the declared size, to refuse early, and at confirm with the size the storage reports. The [`db()`](https://s3.dimah.dev/docs/db) plugin does both from its rows. This guide builds on [Authentication](https://s3.dimah.dev/docs/guides/authentication).

### Define the plans

Give your user and organization tables a `plan` column that your billing webhook sets. Then map each plan to its caps:

**`lib/plans.ts`**

```ts
import type { DbQuota } from "@dimah-s3/db";
import { prisma } from "@/lib/prisma";

export const plans = {
  free: { maxBytes: 1024 ** 3, maxFiles: 500 }, // 1 GiB, 500 files
  pro: { maxBytes: 100 * 1024 ** 3 }, // 100 GiB
} satisfies Record<string, DbQuota>;

export type Plan = keyof typeof plans;

// The plan of a scope: `user:{id}`, or `org:{id}` with Organizations.
export async function planOf(scope: string): Promise<Plan> {
  const [kind, id] = scope.split(":");
  const owner =
    kind === "org"
      ? await prisma.organization.findUnique({
          where: { id },
          select: { plan: true },
        })
      : await prisma.user.findUnique({ where: { id }, select: { plan: true } });
  return owner?.plan === "pro" ? "pro" : "free";
}
```

### Set the quota

The `quota` function receives the scope `resolveScope` returned:

**`lib/s3.ts`**

```ts
import { db } from "@dimah-s3/db";
import { dimahS3Db } from "@/lib/dimah-s3-db";
import { planOf, plans } from "@/lib/plans";

export const s3 = dimahS3({
  // client, bucket, guard, ticketSubject, routes
  plugins: [
    db({
      client: dimahS3Db,
      resolveScope: ({ locals }) =>
        locals.userId ? `user:${locals.userId}` : null,
      quota: async ({ scope }) => plans[await planOf(scope)],
    }),
  ],
});
```

- Usage is every active file of the scope, plus the declared size of uploads still in flight. A file that an upload replaces is left out.
- Over a cap, the call fails with `403 QUOTA_EXCEEDED`, and `params.limit` is `"bytes"` or `"files"`. When the check at confirm fails, the server deletes the object it refused.
- `quota` runs at upload, at confirm, and on the first page of a listing. Return `null` for no cap.

### Show the usage

Read the scope's usage on the server, and format it with [`formatFileSize`](https://s3.dimah.dev/docs/react/helpers#plain-formatters):

**`app/settings/storage/page.tsx`**

```tsx
import { formatFileSize } from "@dimah-s3/react/engine";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { planOf, plans } from "@/lib/plans";
import { s3 } from "@/lib/s3";
import { getUserId } from "@/lib/session";

export default async function StoragePage() {
  const userId = await getUserId(await headers());
  if (!userId) redirect("/sign-in");

  const scope = `user:${userId}`;
  const { totalBytes } = await s3.db.objects.usage(scope);
  const { maxBytes } = plans[await planOf(scope)];

  return (
    <p>
      {formatFileSize(totalBytes)} of {formatFileSize(maxBytes)} used
      <meter value={totalBytes} max={maxBytes} />
    </p>
  );
}
```

In a file manager, [`ObjectListUsage`](https://s3.dimah.dev/docs/ui/components/object-list) shows the same numbers against the caps.

### Explain the refusal

`UploadToasts` shows the error message. To offer an upgrade too, branch on the code:

**`components/upload-files.tsx`**

```tsx
"use client";

import { isS3ErrorCode } from "@dimah-s3/core";
import { useUpload } from "@dimah-s3/react";
import { Upload, UploadDropzone, UploadToasts } from "@dimah-s3/ui";
import { useState } from "react";

export function UploadFiles() {
  const [full, setFull] = useState(false);
  const upload = useUpload({
    route: "files",
    onError: (error) => setFull(isS3ErrorCode(error, "QUOTA_EXCEEDED")),
  });

  return (
    <>
      <Upload upload={upload}>
        <UploadDropzone />
      </Upload>
      <UploadToasts upload={upload} />
      {full ? (
        <p>
          Your storage is full. Delete files, or{" "}
          <a href="/settings/billing">upgrade your plan</a>.
        </p>
      ) : null}
    </>
  );
}
```

## Without db()

With your own [file records](https://s3.dimah.dev/docs/guides/file-records), sum the rows in two guards. The `size` column holds the declared size until confirm, then the stored one:

**`lib/s3.ts`**

```ts
import { s3Error } from "@dimah-s3/server";
import { planOf, plans } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

// Active files, and uploads still in flight, except the one being confirmed.
async function usedBytes(userId: string, exceptUploadToken?: string) {
  const { _sum } = await prisma.file.aggregate({
    _sum: { size: true },
    where: {
      userId,
      uploadToken: exceptUploadToken ? { not: exceptUploadToken } : undefined,
      OR: [
        { status: "active" },
        { status: "pending", expiresAt: { gt: new Date() } },
      ],
    },
  });
  return _sum.size ?? 0;
}

async function assertRoom(userId: string, size: number, exceptUploadToken?: string) {
  const { maxBytes } = plans[await planOf(`user:${userId}`)];
  if ((await usedBytes(userId, exceptUploadToken)) + size > maxBytes) {
    throw s3Error("QUOTA_EXCEEDED", { limit: "bytes" });
  }
}

files: route({
  upload: {
    // object, onStart, onConfirmed, onRejected: as in File records
    guard: ({ file, locals }) => assertRoom(locals.userId!, file.size),
    confirmGuard: ({ uploadToken, object, locals }) =>
      assertRoom(locals.userId!, object.size, uploadToken),
  },
}),
```

- `upload.guard` runs before anything is signed, with the declared size.
- `confirmGuard` runs after HeadObject, with the size S3 stored. A rejection deletes the object, and `onRejected` removes its row.
- Count files the same way, with `_count` in place of `_sum`.

## Check it works

1. Set `maxBytes` of the free plan to 1 MB, and upload a 2 MB file. The server answers `403` with the code `QUOTA_EXCEEDED` before the upload starts.
2. Upload a small file. The storage page counts it.
3. Delete it. The storage page drops back.

## Next steps

More in the docs:

- [Quota](https://s3.dimah.dev/docs/db/api#quota): Every cap, when each one is checked, and usage on listings.
- [File manager](https://s3.dimah.dev/docs/guides/file-manager): Folders, search, and the usage meter on the db() plugin.
- [Cleanup](https://s3.dimah.dev/docs/guides/cleanup): Uploads that never finish count until they expire. Purge them.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/storage-quotas), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
