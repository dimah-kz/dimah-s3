---
packages:
  "@dimah-s3/server": patch
  "@dimah-s3/db": patch
  "@dimah-s3/share": patch
  "@dimah-s3/cli": patch
---

### Current dependencies

`@dimah-s3/server`, `@dimah-s3/db`, `@dimah-s3/share`, and the starters that `@dimah-s3/cli` scaffolds move to the latest patch and minor releases of their dependencies.

- **`@dimah-s3/server`** depends on `@aws-sdk/s3-presigned-post` and `@aws-sdk/s3-request-presigner` `^3.1184.0`.
- **`@dimah-s3/db` and `@dimah-s3/share`** depend on `fumadb` `~0.9.1`.
- **`@dimah-s3/cli`** scaffolds the Next.js, Vite, and Hono starters with `@aws-sdk/client-s3` `^3.1183.0` and `lucide-react` `^1.85.0`.
