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

### Built with tsdown

The packages bundle their JavaScript with tsdown in place of tsup, which is no longer maintained. Exports and type declarations are unchanged.

- **Shared chunks.** Entry points of one package that use the same code import it from one chunk in `dist/` instead of each bundling a copy. `@dimah-s3/ui` and `@dimah-s3/ui/share`, `@dimah-s3/server` and `@dimah-s3/server/testing`, and `@dimah-s3/share/client` and `@dimah-s3/share/react` now load that code once, so a context or a class from one entry point is the same one in the other.
