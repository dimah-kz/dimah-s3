---
packages:
  "@dimah-s3/db": patch
  "@dimah-s3/share": patch
---

### Guarded writes return their row

`@dimah-s3/db` and `@dimah-s3/share` take the row a guarded write changed from the write itself, with FumaDB 0.9.1's `updateMany().forceReturning()`. FumaDB 0.9.1 checks the write's condition as it writes on every adapter, Prisma with MySQL included.

- **No read after the write.** Counting a share download, updating or revoking a link, starting or confirming an upload, updating an object, and claiming a row for purge no longer read the row again.
- **The row this write left.** `onDownloaded` and `onUpdated` receive the link as their own write changed it, not as a later write left it.
