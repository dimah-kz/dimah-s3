---
packages:
  "@dimah-s3/server": patch
  "@dimah-s3/cli": patch
---

### Current dependencies

`@dimah-s3/server` and the starters that `@dimah-s3/cli` scaffolds move to the latest patch and minor releases of their dependencies.

- **`@dimah-s3/server`** depends on `@aws-sdk/s3-presigned-post` and `@aws-sdk/s3-request-presigner` `^3.1181.0`.
- **`@dimah-s3/cli`** scaffolds the Next.js, Vite, and Hono starters with `lucide-react` `^1.84.0`.
