---
packages:
  "@dimah-s3/ui": patch
---

### Registry items install 2.8.0 or later

Every registry item installs `@dimah-s3/core` and `@dimah-s3/react` with one range, `^2.8.0`. `share-link-dialog` and `shared-view` install `@dimah-s3/share` with the same range.

- **`object-list` and `shared-view` build on 2.8.** Their copied source imports `fileNameOf` from `@dimah-s3/react/engine`, which is new in 2.8.0. The items asked for `@dimah-s3/react@^2.7.0`, so a project that stayed on 2.7 could not build them.
- **One range.** The other items move from `^2.0.0-beta.0`, and the share items from `@dimah-s3/share@^2.3.0`.
