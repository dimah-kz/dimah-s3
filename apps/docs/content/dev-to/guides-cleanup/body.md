Files outlive what made them: an upload that never finished, a part of a multipart upload, an account that was deleted. Every app runs the same three jobs for them: purge unfinished uploads, let the bucket abort incomplete multipart uploads, and delete an owner's files with the owner. The [`db()`](https://s3.dimah.dev/docs/db) plugin knows every file and its owner, so each job is a few lines. This guide builds on [Authentication](https://s3.dimah.dev/docs/guides/authentication).

### Purge unfinished uploads

An upload that starts and never confirms leaves a `pending` row, and maybe an object. Run [`purgeStale`](https://s3.dimah.dev/docs/db/purge) from a scheduled job:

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

Run it hourly, from your platform's cron jobs, a crontab, or a scheduled GitHub Actions workflow. With [`share()`](https://s3.dimah.dev/docs/share), add `s3.share.pruneLinks({ olderThan })`, which also drops the links of deleted files.

### Abort incomplete multipart uploads

The parts of a multipart upload that nobody completes stay in the bucket, and you pay for them. Purge only sees uploads that have a row. A lifecycle rule catches the rest:

**`lifecycle.json`**

```json
{
  "Rules": [
    {
      "ID": "abort-incomplete-multipart-uploads",
      "Status": "Enabled",
      "Filter": { "Prefix": "" },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
    }
  ]
}
```

```bash
aws s3api put-bucket-lifecycle-configuration \
  --bucket your-bucket-name \
  --lifecycle-configuration file://lifecycle.json
```

This command replaces the bucket's lifecycle rules, so add the rule to any you already have. Other providers have the same rule in the bucket's lifecycle settings.

### Let trusted calls through

A job that deletes an organization's files has no session, and the organization guard from [Organizations](https://s3.dimah.dev/docs/guides/organizations) would ask for a permission. Add a `system` local that only your server code sets, and let it through both guards:

**`lib/s3.ts`**

```ts
declare module "@dimah-s3/server" {
  interface DimahS3Locals {
    userId?: string;
    organizationId?: string;
    /** Set by server code that already checked access. */
    system?: boolean;
  }
}

// In the instance guard
if (locals.userId || locals.system) return;
```

**`lib/s3-guards.ts`**

```ts
// First line of organizationGuard
if (locals.system) return;
```

An HTTP request never carries `locals`, so no browser can set `system`.

### Delete an owner's files

Page through the owner's rows, and delete them through their routes, so every `onDeleted` hook runs:

**`lib/delete-scope-files.ts`**

```ts
import { DELETE_MANY_MAX_KEYS } from "@dimah-s3/core";
import type { DimahS3Locals } from "@dimah-s3/server";
import { s3 } from "@/lib/s3";

// Deletes every active file of a scope, such as `user:123`.
export async function deleteScopeFiles(scope: string, locals: DimahS3Locals) {
  for (;;) {
    const { objects } = await s3.db.objects.list(scope, {
      limit: DELETE_MANY_MAX_KEYS,
    });
    if (objects.length === 0) return;

    for (const [route, rows] of Map.groupBy(objects, (row) => row.route)) {
      const { failed } = await s3.api.deleteMany(
        { route, keys: rows.map((row) => row.key) },
        { locals },
      );
      if (failed.length > 0) {
        throw new Error(`${failed.length} files of ${scope} were not deleted`);
      }
    }
  }
}
```

Call it before your app deletes the account, so a failure leaves the account in place to try again. For a user with Better Auth, that is `user.deleteUser.beforeDelete`:

```ts
// Before a user is deleted
await deleteScopeFiles(`user:${user.id}`, { userId: user.id });

// Before an organization is deleted
await deleteScopeFiles(`org:${organizationId}`, {
  system: true,
  organizationId,
});
```

- `resolveScope` still runs, and resolves the scope from these `locals`, so the call reaches only that owner's files.
- An upload still in flight is not listed. Its row expires, and the purge job removes it.

## Without db()

With your own [file records](https://s3.dimah.dev/docs/guides/file-records), the purge job deletes expired `pending` rows as their uploader. The `ownFile` guard lets each one through, and `onDeleted` removes the row:

**`scripts/purge-uploads.ts`**

```ts
import { prisma } from "@/lib/prisma";
import { s3 } from "@/lib/s3";

// Up to 100 uploads a run.
const expired = await prisma.file.findMany({
  where: { status: "pending", expiresAt: { lt: new Date() } },
  take: 100,
});

for (const [userId, files] of Map.groupBy(expired, (file) => file.userId)) {
  await s3.api.deleteMany(
    { route: "files", keys: files.map((file) => file.key) },
    { locals: { userId } },
  );
}
```

An owner's files go the same way: select up to `DELETE_MANY_MAX_KEYS` rows with `where: { userId }`, delete them, and repeat until none is left. With key prefixes and no table, list `files/{userId}/` with `ListObjectsV2` from the AWS SDK, and pass the keys to `deleteMany`.

## Check it works

1. Start a large upload and close the tab. Once its ticket expires, a purge run removes the `pending` row and the object.
2. Delete a test user. No active row of `user:{id}` is left, and the bucket has no key under `files/{id}/`.

## Next steps

More in the docs:

- [Purge Stale Uploads](https://s3.dimah.dev/docs/db/purge): Deadlines, what each pass does, and rows that fail.
- [Delete Hooks](https://s3.dimah.dev/docs/server/hooks/delete): deleteMany, onDeleted, and what happens when S3 fails.
- [Share links](https://s3.dimah.dev/docs/share): Links to files and folders, and how pruneLinks clears them.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/cleanup), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
