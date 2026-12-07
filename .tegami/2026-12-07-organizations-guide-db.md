---
packages:
  "@dimah-s3/core": patch
---

### Organizations guide starts from db()

`guides/organizations.md` in the bundled docs recommends the `db()` plugin for organization files. An owner scope per route replaces the key-prefix checks, which move to a "Without db()" section. No API or runtime behavior changes.
