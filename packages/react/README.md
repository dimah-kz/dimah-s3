# @dimah-s3/react

Headless React hooks for S3 upload, download, and delete flows.

Part of [dimah-s3](https://github.com/dimah-kz/dimah-s3): S3 file uploads for
React and Next.js, on a bucket you own.

Full documentation: [s3.dimah.dev/docs/react](https://s3.dimah.dev/docs/react) ·
[llms.txt](https://s3.dimah.dev/llms.txt)

Docs that match the installed version ship with `@dimah-s3/core`: `node_modules/@dimah-s3/core/docs/README.md`.

## Install

```bash
pnpm add @dimah-s3/react @dimah-s3/core @fuma-translate/react
```

Requires React 19.2 and Node.js 22 or newer. `@dimah-s3/core` and
`@fuma-translate/react` are peer dependencies; keep `@dimah-s3/core` on the
same version as `@dimah-s3/react`.

Browsers: Chrome 119, Firefox 124, Safari 17.4, and newer (Baseline 2024).
The hooks use `Promise.withResolvers` and `AbortSignal.any`.

## Minimal setup

Create the client once, in a client module:

```tsx
"use client";

import { createS3Client } from "@dimah-s3/react";

export const s3Client = createS3Client();
```

Wrap your app in `<s3Client.Provider>`. Then call a hook with a route name.
The server builds the object key:

```tsx
"use client";

import { useUpload } from "@dimah-s3/react";

export function AvatarPicker() {
  const upload = useUpload({ route: "avatar", accept: ["image/*"] });

  return (
    <>
      <input {...upload.getInputProps()} />
      <button
        type="button"
        disabled={upload.isPending}
        onClick={() => upload.open()}
      >
        {upload.isPending
          ? `Uploading ${upload.progress.percent}%`
          : "Upload avatar"}
      </button>
      {upload.error ? <p role="alert">{upload.error.message}</p> : null}
    </>
  );
}
```

## Entries

- `@dimah-s3/react`: the hooks (`useUpload`, `useDownload`,
  `useFetchDownload`, `useDelete`, `useObjectUrl`, `useObjectList`, …),
  `S3Provider`, `useS3Api`, `createS3Client`, and the types. It is a
  `"use client"` module.
- `@dimah-s3/react/engine`: plain functions with no React import, such as
  `uploadFile`, `memoryObjectSource`, `defineApi`, `loadRouteCatalog`, and
  `createLocalStorageUploadStore`. Shared and server modules can import it.
- `APIError`, `S3_ERROR_CODES`, and the other protocol helpers come from
  `@dimah-s3/core`.

For prebuilt components, see [`@dimah-s3/ui`](https://s3.dimah.dev/docs/ui).

## License

MIT
