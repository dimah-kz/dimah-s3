---
packages:
  "@dimah-s3/core": patch
---

### Four new guides, and every guide starts from db()

The bundled docs in `guides/` gain four app guides, and every guide uses the `db()` plugin first, then a "Without db()" section with key prefixes or the app's own table. No API or runtime behavior changes.

- **New guides.** `file-records.md` (a database row per upload), `attachments.md` (files a form links to a record, with a server check of every submitted key), `storage-quotas.md` (caps per user or plan), and `cleanup.md` (purge, multipart lifecycle rules, and deleting an owner's files).
- **Authentication.** `guides/authentication.md` registers `db()` to give each file an owner, and shows a rate limit in the instance guard.
- **Profile pictures and file manager.** `guides/profile-pictures.md` drops its own delete guard under `db()`. `guides/file-manager.md` adds a "Without db()" section, and its purge step moves to `cleanup.md`.
- **Database setup.** `db/setup.md` and `db/index.md` resolve the scope from the `locals` the instance guard sets. `getSession` stays the option for an app without one.
