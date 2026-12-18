---
packages:
  "@dimah-s3/server": patch
  "@dimah-s3/cli": patch
---

### Current dependencies

`@dimah-s3/server` and the starters that `@dimah-s3/cli` scaffolds move to the latest patch and minor releases of their dependencies.

- **`@dimah-s3/server`** depends on `@aws-sdk/s3-presigned-post` and `@aws-sdk/s3-request-presigner` `^3.1192.0`.
- **`@dimah-s3/cli`** scaffolds the Next.js, Vite, and Hono starters with `@aws-sdk/client-s3` `^3.1192.0` and `lucide-react` `^1.94.0`, the Vite and Hono starters with `@hono/node-server` `^2.1.13`, `typescript` `^7.1.2`, and `vite` `^8.4.4`, and the Next.js starter with `next` `^16.5.3`. The Next.js starter keeps `typescript` at `^6.0.2` so `lint` runs: `eslint-config-next` does not accept TypeScript 7 yet.
