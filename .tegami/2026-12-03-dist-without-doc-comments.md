---
packages:
  "@dimah-s3/core": patch
  "@dimah-s3/server": patch
  "@dimah-s3/react": patch
  "@dimah-s3/ui": patch
  "@dimah-s3/db": patch
  "@dimah-s3/share": patch
  "@dimah-s3/cli": patch
---

### Smaller `dist/` JavaScript

The JavaScript in `dist/` no longer carries doc comments. They stay in the `.d.ts` files, where editors show them. License comments and `@__PURE__` annotations stay, so bundlers still tree-shake the same code.

- **Size.** With the shared chunks of the tsdown build, the JavaScript of all seven packages is about a third smaller than in 2.7.0. `@dimah-s3/ui` and `@dimah-s3/server` are about half the size.
