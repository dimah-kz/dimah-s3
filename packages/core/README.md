# @dimah-s3/core

The protocol, typed fetch client, error catalog, and pure helpers shared by
`@dimah-s3/server`, `@dimah-s3/react`, and every plugin.

Part of [dimah-s3](https://s3.dimah.dev), the full-stack S3 framework for
TypeScript.

Full documentation: [s3.dimah.dev/docs/core](https://s3.dimah.dev/docs/core) ·
[llms.txt](https://s3.dimah.dev/llms.txt)

Docs that match the installed version ship with `@dimah-s3/core`: `node_modules/@dimah-s3/core/docs/README.md`.

## Install

```bash
pnpm add @dimah-s3/core
```

Requires Node.js 22 or newer on the server. In the browser it needs Chrome
119, Firefox 124, Safari 17.4, or newer.

## Minimal setup

```ts
import { createS3Client, isAPIError } from "@dimah-s3/core";

export const api = createS3Client({
  // Must match the server basePath.
  basePath: "/api/s3",
  credentials: "include",
  headers: async () => ({ Authorization: `Bearer ${await getToken()}` }),
});

try {
  const { url } = await api.download({ route: "uploads", key });
} catch (error) {
  if (isAPIError(error)) {
    console.error(error.statusCode, error.code, error.message);
  }
}
```

Every method takes a payload, then optional `{ signal, headers }`. Uploads
return an upload `ticket`; confirm and the later multipart calls send only
that ticket.

For React apps, use `createS3Client` from `@dimah-s3/react`. It takes the same
options and adds a bound `Provider` and `useApi` to the client object.

## Errors

Every failure is an `APIError` with a stable `code` from `S3_ERROR_CODES`.
Narrow it with `isS3ErrorCode(error, "OBJECT_NOT_FOUND")`. See
[Errors](https://s3.dimah.dev/docs/server/errors).

## Upgrading from 1.7

See [Upgrade to 2.0](https://s3.dimah.dev/docs/migration-2-0).

## License

MIT
