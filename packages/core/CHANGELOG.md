## @dimah-s3/core@2.9.5

### Four new guides, and every guide starts from db()

The bundled docs in `guides/` gain four app guides, and every guide uses the `db()` plugin first, then a "Without db()" section with key prefixes or the app's own table. No API or runtime behavior changes.

- **New guides.** `file-records.md` (a database row per upload), `attachments.md` (files a form links to a record, with a server check of every submitted key), `storage-quotas.md` (caps per user or plan), and `cleanup.md` (purge, multipart lifecycle rules, and deleting an owner's files).
- **Authentication.** `guides/authentication.md` registers `db()` to give each file an owner, and shows a rate limit in the instance guard.
- **Profile pictures and file manager.** `guides/profile-pictures.md` drops its own delete guard under `db()`. `guides/file-manager.md` adds a "Without db()" section, and its purge step moves to `cleanup.md`.
- **Database setup.** `db/setup.md` and `db/index.md` resolve the scope from the `locals` the instance guard sets. `getSession` stays the option for an app without one.

## @dimah-s3/core@2.9.4

### Organizations guide starts from db()

`guides/organizations.md` in the bundled docs recommends the `db()` plugin for organization files. An owner scope per route replaces the key-prefix checks, which move to a "Without db()" section. No API or runtime behavior changes.

## @dimah-s3/core@2.9.3

### Guides in the bundled docs

The docs that `@dimah-s3/core` ships in `docs/` have a new `guides/` section: app-level guides with the code for every file each one touches. No API or runtime behavior changes.

- **Authentication.** `guides/authentication.md` reads the session once in the instance guard with Better Auth, Clerk, or Auth.js, keeps each user's files apart, and checks ownership on download and delete.
- **Organizations.** `guides/organizations.md` keys files under the active organization, lets members read them, and checks a permission for uploads and deletes.
- **Profile pictures and logos.** `guides/profile-pictures.md` stores images in a public bucket with an immutable cache, replaces the old image through `previousKey`, and builds the URL with `buildPublicObjectUrl`.
- **File manager.** `guides/file-manager.md` builds folders, search, move, and quotas with `db()` and `ObjectList`, and purges uploads that never finished.

### shadcn registry without setup

`@dimah-s3` is in the shadcn registry directory, so `npx shadcn@latest add @dimah-s3/<item>` works without a `registries` entry in `components.json`: the CLI finds the registry and writes the entry. `ui/installation.md` in the bundled docs drops the setup step and keeps the manual entry in its FAQ. No API or runtime behavior changes.

## @dimah-s3/core@2.9.2

### Step anchors without the step marker

The docs that `@dimah-s3/core` ships in `docs/`, like the pages on s3.dimah.dev, drop the step marker from heading anchors. Links between the bundled pages use the new anchors.

- **Tagged steps.** `### Install [step]` is `#install`. It was `#install-step`.
- **Numbered steps.** `## 1. Create the client` is `#create-the-client`. It was `#1-create-the-client`.

## @dimah-s3/core@2.9.0

### Copies of stored objects

`createS3Client` has `copy`, which calls the new `POST /copy` endpoint. It copies a stored object into a route that takes copies and returns the copy, verified like an upload.

- **`api.copy({ source, route?, name?, clientMetadata? })`.** `source` is `{ route, key }`. The server picks the copy's key. `name` is fitted to the upload name rule with `fitFileName`.
- **`S3Api.copy`.** Optional, so a custom backend keeps compiling. Without it, the object list offers no copy actions. `CopyPayload` and `CopyResponse` are exported, and `S3_API_ROUTES.copy` is `/copy`.
- **`copyBodySchema`.** Validates the body, in `@dimah-s3/core/schema`.
- **Route catalog.** An enabled upload entry can carry `copy`.
- **`FEATURE_DISABLED`.** `params.feature` can be `"copy"`.
- **Reserved id.** `copy` joins `RESERVED_CLIENT_KEYS`, so a client plugin can no longer use that id.

## @dimah-s3/core@2.8.4

### New descriptions and bundled docs

Each `@dimah-s3/*` package introduces dimah-s3 as the full-stack S3 framework for TypeScript in its npm description, keywords, and README. No API or runtime behavior changes.

- **Bundled docs.** The docs that `@dimah-s3/core` ships in `docs/` have the new Introduction, with "Why I built dimah-s3" and "If you know Better Auth", and a Comparison checked against the current UploadThing, Better Upload, and Uppy docs.
- **Keywords.** Every package carries `dimah-s3`, and the `db()` and `share()` plugins carry `dimah-s3-plugin`, the keyword community plugins use.

## @dimah-s3/core@2.8.1

### Smaller `dist/` JavaScript

The JavaScript in `dist/` no longer carries doc comments. They stay in the `.d.ts` files, where editors show them. License comments and `@__PURE__` annotations stay, so bundlers still tree-shake the same code.

- **Size.** With the shared chunks of the tsdown build, the JavaScript of all seven packages is about a third smaller than in 2.7.0. `@dimah-s3/ui` and `@dimah-s3/server` are about half the size.

## @dimah-s3/core@2.8.0

### Built with tsdown

The packages bundle their JavaScript with tsdown in place of tsup, which is no longer maintained. Exports and type declarations are unchanged.

- **Shared chunks.** Entry points of one package that use the same code import it from one chunk in `dist/` instead of each bundling a copy. `@dimah-s3/ui` and `@dimah-s3/ui/share`, `@dimah-s3/server` and `@dimah-s3/server/testing`, and `@dimah-s3/share/client` and `@dimah-s3/share/react` now load that code once, so a context or a class from one entry point is the same one in the other.

## @dimah-s3/core@2.7.0

### Download responses carry the object's type

`DownloadPresignResponse` has an optional `contentType`: the `Content-Type` the URL serves, from HeadObject. `createS3Client().download` returns it as the server sends it.

- **Optional.** It is missing for an object stored without a type, and from a custom backend that does not send it. Existing backends keep working.

## @dimah-s3/core@2.5.0

### Docs that match your version, in node_modules

`@dimah-s3/core` ships the product docs as Markdown in `docs/`. A coding agent in your app reads the docs of the installed version offline, at `node_modules/@dimah-s3/core/docs/`. It no longer has to rely on the training data of its model, or on a site that describes the newest release.

- **Contents.** `docs/README.md` names the version and lists every page. The pages are the `.md` versions of s3.dimah.dev/docs, with the demo code and the error catalog inlined and relative links between pages.
- **Every package.** The pages cover `@dimah-s3/server`, `@dimah-s3/react`, `@dimah-s3/ui`, `@dimah-s3/db`, and `@dimah-s3/share`, so there is one folder to read. Each package README names it.
- **Pointing an agent at it.** The starters from `@dimah-s3/cli` do. For an existing app, [Set up your coding agent](https://s3.dimah.dev/docs/quickstart#set-up-your-coding-agent) has the block for `AGENTS.md`, and the `npx skills add dimah-kz/dimah-s3` skill.
- **Size.** The package grows by about 0.9 MB unpacked and 0.2 MB packed. The browser bundle does not change, because nothing imports `docs/`.

## @dimah-s3/core@2.3.0

### useFormatError words the share() rules

A link setting that breaks a `share()` rule still fails with `VALIDATION_ERROR`, and its `params` now name the rule, so `useFormatError` says what to change instead of "Invalid request". `ShareLinkDialog` shows it under the form. [Policy](https://s3.dimah.dev/docs/share/api#policy).

- **`params.rule`.** `passwordRequired`, `passwordTooShort` (with `minLength`), `expiryRequired`, `expiryInPast`, or `expiryTooLong` (with `maxExpiresIn`, in seconds). `params.issue` and the message are unchanged. The `VALIDATION_ERROR` entry of `S3ErrorParamsMap` types them.
- **`useFormatError`.** Words each rule, such as "Use at least 8 characters for the password" and "Choose an expiry of at most 7 days", under keys your `translations` can localize, such as `"Use at least {minLength} characters for the password(API error)"`. A `VALIDATION_ERROR` without a rule still reads "Invalid request".

## @dimah-s3/core@2.2.0

### useFormatError words the share codes

The `SHARE_*` codes are in the core catalog, so `useFormatError` turns them into messages your `translations` can localize, like every other code. [Errors](https://s3.dimah.dev/docs/share/api#errors).

- **`S3_ERROR_CODES`.** Adds `SHARE_LINK_NOT_FOUND`, `SHARE_LINK_EXPIRED`, `SHARE_LINK_REVOKED`, `SHARE_LINK_EXHAUSTED`, `SHARE_TARGET_UNAVAILABLE`, `SHARE_PASSWORD_REQUIRED`, `SHARE_PASSWORD_INVALID`, `SHARE_FOLDER_LINKS_DISABLED`, and `SHARE_DOWNLOAD_URL_INVALID`, with the statuses and messages they had.
- **`useFormatError`.** A message for each, and a translation key for each, such as `"This link has expired(API error)"`.
- **`SHARE_ERROR_CODES`.** Names the same core entries. `share()` and `shareClient()` no longer add their own `$ERROR_CODES`; the codes stay on `s3.$ERROR_CODES` and the client's through the core catalog. Keep every `@dimah-s3/*` package on the same version: an older `share()` next to this core fails at `dimahS3()` with a code the core catalog already defines.

### A code for rate limits

`TOO_MANY_REQUESTS` (`429`) is in the core catalog, for a guard that limits calls, such as `unlockLink` per IP: `throw s3Error("TOO_MANY_REQUESTS")`. The library never sends it itself.

- **`useFormatError`.** Words it as "Too many requests. Try again later.", under the key `"Too many requests. Try again later.(API error)"`.
- **Retries.** The React hooks that retry already treat any `429` as transient, whatever its code.
- **Plugin codes.** A plugin that defines its own `TOO_MANY_REQUESTS` with `defineErrorCodes` now fails at `dimahS3()`, since the core catalog defines it. Throw the core entry instead.

## @dimah-s3/core@2.0.0

### Search and sort `db()` object listings

`GET /db/objects` (`api.db.listObjects`) and `s3.db.objects.list` take `search` and `sort`.

- `search` keeps rows whose `name` contains the text. Case, accents, and look-alike letters do not count, the same on SQLite, PostgreSQL, and MySQL, and `%` and `_` are plain text.
- `sort` is `{ field, direction }` with `field` set to `createdAt`, `updatedAt`, `size`, or `name`. The default stays `createdAt` newest first. Ties break on row id, and rows without a value (a pending row's `size`) come last in both directions.
- `nextCursor` carries the filters and sort it was made under. Send it back with the same ones; under others it is ignored and the listing starts from the first row.

`dbObjectSource(api.db, …)` from `@dimah-s3/db/client` forwards the list's search text and its `name`, `size`, and `updatedAt` sort, so `ObjectListSearch` and `ObjectListSortMenu` work with `db()`. Sorting by date orders by the row's `updatedAt`, the same value `getFile().updatedAt` returns. New types: `DbListSort`, `DbListSortField`.

### Object list: sources, selection, and composable UI

The file list is rebuilt around three layers you can use apart.

**`useObjectList` (`@dimah-s3/react`)** takes a source: `query` plus `getId` (required) and `getFile` (name, `objectKey`, `size`, `contentType`, `updatedAt`, `previewUrl`). New on the return: `entries` (folders then files, each with a unique `key`), `sort` / `setSort`, `search` / `setSearch` (sent to the query as `sort` and `search`), `status`, `retry`, `goUp`, `setItems` / `setFolders` / `removeItems` for local edits, and the source's `uploadOptions` and `createFolder`. `refresh()` reloads every page on screen instead of only the first. A new sort or search keeps the rows on screen while it loads; opening a folder clears the search. `sort`, `search`, and `parent` can each be controlled.

**`useObjectListSelection`** is new and headless: `toggle` with Shift ranges, `select`, `selectAll`, `clear`, `single` / `multiple` modes, `isSelectable`, and `persist` to keep files from other folders.

**`memoryObjectSource`** from `@dimah-s3/react/engine` serves records you hold, with folders from a path, search, sort, pages, usage, and `limits`. **`useFormatDate`** formats dates for the `S3Provider` locale.

**`dbObjectSource(api.db, { route, folders })`** from `@dimah-s3/db/client` lists one `db()` folder at a time, forwards the list's search and sort, and gives the list `uploadOptions` and `createFolder`.

**`ObjectList` (`@dimah-s3/ui`)** takes the hook returns — `list`, `selection`, `upload`, `download`, `share`, `delete` — and gains a grid view, search, sort, keyboard navigation (arrows, Space, Backspace), paste-to-upload, a Load more mode, and default file menus. Pass `children` to compose the parts: `ObjectListHeader`, `ObjectListBreadcrumb`, `ObjectListSearch`, `ObjectListSortMenu`, `ObjectListViewToggle`, `ObjectListSelectionBar`, `ObjectListBulkDelete`, `ObjectListUsage`, `ObjectListUploadStatus`, `ObjectListContent`, `ObjectListRow`, `ObjectListTile`, `ObjectListEmpty`, and `useObjectListContext`. Deleting a file drops it from the rows at once, then reloads.

### Breaking changes

- `useObjectList` requires `getId`. The query input adds `sort` and `search`.
- `ObjectList` no longer takes `getKey`, `getLabel`, `getDescription`, `getFileName`, `getFileType`, `getPreviewUrl`, or `getObjectKey` — return those from `getFile` on the source. `selectable` and `onSelectionChange` are replaced by `selection={useObjectListSelection(list)}`. `header` is now `toolbar`. `renderItem` / `renderFolder` become `renderEntry`; `renderActions`, `renderMeta`, and `renderFolderActions` become entry-based `renderActions`, `renderMeta`, and `renderDescription`. `emptyTitle` / `emptyDescription` become `empty={<ObjectListEmpty title=… />}`. `list` must be a `useObjectList` return.
- `ObjectListMenu` is renamed `ObjectListItemMenu`. Inside a list every prop is optional: the list is the `Delete` root, so it owns the confirm dialog.
- `@dimah-s3/db/client`: `dbObjectQuery` and `dbObjectListAccessors` are replaced by `dbObjectSource(api.db, { route, folders })`. Read a row's file fields with `source.getFile(row)`.
- `ObjectListView` (the old list-state type) is removed; the name now means the `"list" | "grid"` view.

### One error catalog, upload tickets, and per-call options

`S3_ERROR_CODES` is now the only error catalog. Each entry has a `status`, a message template filled from typed `params`, and `client: true` on codes that only the browser raises. `APIError.code` is always set, so you can switch on it without a fallback.

- `s3Error(code, params?, options?)` builds a catalog error with the entry's status and message.
- `APIError.from(status, { code, message, params? })` builds an error with a code of your own, for plugins.
- `APIError.fromShape(body, status?)` rebuilds an error from a wire body, such as a `deleteMany` `failed[].error`.

Presign and multipart init return a signed upload `ticket`. Confirm and every later multipart call send only `{ ticket }`, so the browser never repeats the key or upload id. The server picks the multipart part layout and returns it from init.

Every `S3Api` method takes `(payload, options?)`, where `options` is `{ signal, headers }`. Per-call headers override the client's headers.

New helpers and constants: `sha256Blob(blob, { signal })` hashes a file or part in 1 MiB chunks, `base64UrlEncode` / `base64UrlDecode`, `DEFAULT_INLINE_TYPES`, `isSniffableType`, `effectiveContentType(type?, name?)` (the stored base type, or for an untyped object the type its name gives, as downloads and `verifyContent` use it), `describeFileType(name, type)` (the `FILE_TYPE_NOT_ALLOWED` `type` label), `SNIFF_BYTE_LENGTH`, `S3_MIN_PART_SIZE`, `S3_MAX_PART_SIZE`, `S3_DEFAULT_PART_SIZE`, `S3_MAX_OBJECT_SIZE`, `S3_MAX_FILE_FIELD_BYTES` (255), and `objectKeyByteLength(key)`. `fitFileName(name)` removes control characters, trims, and fits a name to 255 UTF-8 bytes on a character boundary, keeping an extension of up to 32 bytes and falling back to `"file"`. New schemas: `uploadTicketSchema`, `fileNameSchema`, `contentTypeSchema`, `optionalFileNameSchema`, `optionalContentTypeSchema`, and `multipartTicketBodySchema`.

- **A Zod-free browser entry.** The root of `@dimah-s3/core` no longer imports Zod, which takes about 98 KB (minified) out of every browser bundle. The schemas moved to `@dimah-s3/core/schema`, for servers and plugins that validate requests. The protocol and S3 limits (`S3_MAX_POST_OBJECT_BYTES`, `DELETE_MANY_MAX_KEYS`, `ROUTE_NAME_PATTERN`, and the rest) stay in the root.
- **New codes.** `OBJECT_EXISTS` (409) when a key already holds an object, and `FOLDER_EXISTS` (409) when a folder already exists. `CONFLICT` now means a concurrent change won, so a retry may succeed. `FEATURE_DISABLED` takes `feature: "proxy"` for `/file` on a route that is not in proxy mode.
- **Safer names.** File names with lone surrogates or bidi controls (U+202A to U+202E, U+2066 to U+2069) fail the wire schema, and `fitFileName` replaces or removes them, so a name with a right-to-left override can no longer display as another extension. The client fits download names with `fitFileName` too, so any name that uploads also downloads.
- **Standard `Content-Disposition`.** `buildContentDisposition` percent-encodes `'`, `(`, `)` and `*` in `filename*` (RFC 5987) and keeps `%` out of the ASCII fallback. `parseFileName` also reads a language tag (`UTF-8'en'…`), escaped quotes, and an unquoted `filename=token`, so objects written by other tools keep their names.
- **More magic bytes.** `verifyContent` and `sniffContentType` know BMP, TIFF, ICO, gzip, and Matroska.
- `createS3Client` rejects a client plugin whose id is not a valid path segment.

### Breaking changes

- **Error codes.** Read details from `error.params`, not from the message.
  - `PAYLOAD_TOO_LARGE` is now `FILE_TOO_LARGE` (413) with `{ size, maxFileSize }`.
  - `INVALID_KEY` is now `KEY_INVALID`.
  - `QUOTA_EXCEEDED` is now 403 with `{ limit: "bytes" | "files" }`.
  - `FILE_TYPE_NOT_ALLOWED` carries `{ type, allowed }`, and `VALIDATION_ERROR` carries `{ issue }`.
  - New server codes: `REQUEST_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `S3_NETWORK_ERROR`, `RANGE_NOT_SATISFIABLE`, `PRECONDITION_FAILED`, `FILE_EMPTY`, `FILE_CONTENT_MISMATCH`, `CHECKSUM_REQUIRED`, `UPLOAD_TICKET_INVALID`, `UPLOAD_TICKET_EXPIRED`, `UPLOAD_SIZE_MISMATCH`, `MULTIPART_PART_INVALID`, `FOLDER_INVALID`, and `FOLDER_NOT_EMPTY`.
  - New client codes: `TOO_MANY_FILES`, `HOOK_FAILED`, `NETWORK_ERROR`, `UPLOAD_FAILED`, `DOWNLOAD_FAILED`, `CHECKSUM_MISMATCH`, `PARTIAL_FAILURE`, and `UNKNOWN_ERROR`.
  - A response that is not JSON becomes `INTERNAL_ERROR` (status 500 and up) or `UNKNOWN_ERROR`, and keeps its HTTP status. A failed request becomes `NETWORK_ERROR`.
- **Building errors.** `APIError.fromStatus` is removed; use `s3Error` or `APIError.from`. The `APIError` constructor now requires a `code`. `isS3ErrorCode(error, code)` is unchanged.
- **Wire names.** File fields are `name`, `size`, and `type` everywhere. The upload body is `{ route, name, size, type, clientMetadata, checksum }`. The download and `/file` query parameter `fileName` is now `name`. `name` and `type` are capped at 255 UTF-8 bytes and reject control characters.
- **Upload tickets.** `confirm`, `multipart.signPart`, `multipart.listParts`, `multipart.complete`, and `multipart.abort` take `{ ticket }`. `complete` no longer takes `parts`. `listParts` is a POST.
- **Multipart layout.** Init no longer accepts `partSize`. It returns `partSize`, `partCount`, and `checksum`. `signPart({ ticket, partNumber, checksum? })` returns the part `size` and the `headers` to send with it.
- **Responses.** Confirm returns `{ key, bucket, name, size, type, eTag, versionId, lastModified, metadata, acl }`. `delete` returns `{ key, bucket }` with no `existed`. `deleteMany` returns `{ deleted, failed: { key, error }[] }`. Download leaves out `expiresIn` in proxy mode.
- **Renames.** `S3_API_ROUTES.uploadConfirm` is now `confirm`, `deleteBatch` is `deleteMany`, and `multipartPart` is `multipartSignPart`. `DELETE_BATCH_MAX_KEYS` is now `DELETE_MANY_MAX_KEYS`, and `deleteBatchBodySchema` is `deleteManyBodySchema`. `DeleteBatchPayload` and `DeleteBatchResponse` are now `DeleteManyPayload` and `DeleteManyResponse`, and `DeleteBatchItemResult` is removed.
- **Multipart ticket payloads.** `MultipartListPartsPayload`, `MultipartCompletePayload`, `MultipartAbortPayload`, and `MultipartCompletedPartRef` are replaced by `MultipartTicketPayload`. `multipartListPartsQuerySchema`, `multipartCompleteBodySchema`, `multipartAbortBodySchema`, and `multipartCompletedPartSchema` are replaced by `multipartTicketBodySchema`.
- **Route catalog.** `upload.replace` is removed. `download.expiresIn` is now `maxExpiresIn`. `checksum`, `disposition`, `inlineTypes`, and `mode` are always present.
- **Call options.** Every `S3Api` method takes a second `{ signal, headers }` argument. `S3ApiHeaders` is removed.
- **`validateFile`** returns `APIError | null`, with byte counts as numeric params. The `ValidateFileError` and `ValidateFileErrorCode` types are removed.
- **Checksums.** `sha256File` is replaced by the streaming `sha256Blob`.
- **Inline display** uses an allow-list, `DEFAULT_INLINE_TYPES`. `resolveInlineDisposition({ allow: false })` never inlines. A wildcard never matches HTML, XML (including SVG and `text/xsl`), or JavaScript.
- **Object keys.** `S3_MAX_OBJECT_KEY_LENGTH` is renamed `S3_MAX_OBJECT_KEY_BYTES`. `normalizeObjectKey` and `objectKeySchema` limit keys to 1024 UTF-8 bytes, not 1024 UTF-16 characters, so a long non-ASCII key fails as `KEY_INVALID` up front instead of at S3.
- **Responses.** A `2xx` response whose body is not a JSON object or array, such as an SPA fallback `index.html`, throws `UNKNOWN_ERROR` with its HTTP status. An error body keeps its `code` and `message` when a `params` value is not a string or number; only those entries are dropped.
- **Upload size.** The upload body `size` may be `0`, so the server answers `FILE_EMPTY`, the same as `validateFile`, instead of `VALIDATION_ERROR`.
- **Encoding and sniffing.** `base64UrlDecode` rejects padded and non-canonical input. MP4-family sniffing lets a known major brand decide the type. Sniffing looks past a leading ID3v2 tag, so ID3-tagged FLAC is `audio/flac`; a tag that runs past `SNIFF_BYTE_LENGTH` accepts `audio/mpeg`, `audio/mp3`, `audio/flac`, or `audio/x-flac`.
- **Schemas moved.** Import every `*Schema` from `@dimah-s3/core/schema`. `s3FetchErrorSchema`, `s3ErrorParamsSchema`, and `S3FetchError` are removed.
- **One ticket body.** `confirmBodySchema` and `multipartTicketBodySchema` are now `ticketBodySchema`, and `ConfirmPayload` and `MultipartTicketPayload` are now `TicketPayload`.
- **Error guards tell the truth.** `isAPIError` is true only for an `APIError`, or a copy from another bundle of core with a string `code`, so `error.code` and `error.params` are really there. A raw better-call error no longer matches `isAPIError` or `isS3ErrorCode`. `isS3ErrorCode(error, code)` also narrows `params` to that code's type.
- **Responses.** `DownloadPresignResponse` is a union on `mode`: `expiresIn` is a `number` in presign mode and absent in proxy mode. `MultipartAbortResponse` gains `bucket`.
- **Checksums.** `sha256ChecksumSchema` and `optionalChecksumSchema` output padded base64, the form every provider accepts. Unpadded input still parses.
- **Object keys are never trimmed.** `objectKeySchema` and `normalizeObjectKey` refuse a key with whitespace around it, control characters, or lone surrogates (`KEY_INVALID`), since S3 would treat `a.pdf ` as another object.
- **Base paths.** `normalizeS3ApiBasePath` returns one leading slash and none trailing: `"api/s3"` and `"///api/s3"` are `"/api/s3"`, and `"/"` is `""`.
- **File types.** `matchesFileTypes` and `validateFile` ignore case and type parameters (`image/PNG; x=1` matches `image/png`), and `*` or the any-type wildcard accepts any file.
- **Display helpers moved.** `formatFileSize`, `truncateFileName`, and the `FileSizeUnit` and `FormatFileSizeOptions` types are no longer in `@dimah-s3/core`. Import them from `@dimah-s3/react/engine`; it has no React import, so server code can use it too. There, `truncateFileName` returns at most `maxChars` characters, cuts by code point, and no longer puts a space before the extension (`name….pdf`), and `formatFileSize` picks the unit after rounding, so 1,048,575 bytes is `1.0 MB`.
- `sanitizeFileName` is removed: use `fitFileName`. The `fetch` option accepts any `(input, init) => Promise<Response>`. An aborted request rejects with the signal's `reason`.

### Upgrade to 2.0

`2.0.0` reworks the protocol, the hooks, and the components of every `@dimah-s3/*` package, and moves `db()` to database schema `2.3.0`. Keep every `@dimah-s3/*` package on the same version. The [upgrade guide](https://s3.dimah.dev/docs/migration-2-0) walks through each step, and each package's changelog lists its changes in full.

- **Upload tickets.** Presign and multipart init return a signed ticket, and confirm and every later multipart call send only `{ ticket }`.
- **One error catalog.** Every error is an `APIError` with a catalog `code`, a `status`, and typed `params`.
- **Per-key React state.** Hooks keep state per key, a repeated key joins the running call, and every action returns an outcome.
- **Composable UI.** `Upload*`, `Download*`, and `Delete*` families replace the preset buttons, and toasts come from `UploadToasts`, `DownloadToasts`, and `DeleteToasts`.
- **Folders in `db()`.** A folder is its id, an object stores `folderId`, typed `attributes` are separate from S3 metadata, and the Drizzle tables and adapters are prebuilt.

### Breaking changes

- **Set `DIMAH_S3_SECRET`.** Generate it with `openssl rand -base64 32` and use the same value on every instance, or pass `dimahS3({ secret })`. Without it, uploads return `500` outside `development` and `test`.
- **Set `requestChecksumCalculation: "WHEN_REQUIRED"`** on the `S3Client` you pass to `dimahS3()`.
- **Install `@dimah-s3/core`** next to `@dimah-s3/react` and import `APIError`, `S3_ERROR_CODES`, and the protocol helpers from it. Import plain functions such as `uploadFile`, `memoryObjectSource`, and the display formatters `formatFileSize` and `truncateFileName` from `@dimah-s3/react/engine`.
- **React 19.2** is required by `@dimah-s3/react` and `@dimah-s3/ui`, and `@fuma-translate/react` is a peer to install.
- **Replace the preset components** (`UploadButton`, `DownloadButton`, `ProgressDownloadButton`, `DeleteButton`) with the families, and mount one toast component per hook plus one `<Toaster />`.
- **Import schemas from `@dimah-s3/core/schema`.** The root of `@dimah-s3/core` no longer ships Zod, so `uploadBodySchema` and the other schemas moved there.
- **Proxy downloads need `download.mode: "proxy"`.** `/file` refuses routes in presign mode with `404 FEATURE_DISABLED`.
- **Create the `db()` schema `2.3.0` on a new database.** There is no upgrade from `1.x` or from a `2.0.0` beta database. Generate the Drizzle or Prisma schema with `runCli`, or call `migrate(client)` on an empty database, and remove `fumadb` from your app. With Drizzle, upgrade `drizzle-orm` to 1.0.0-rc.5 or later first. A folder is its id (`folderId`). Uploads send `clientMetadata.folderId` for a folder that already exists.

### Encode large base64url values directly

Base64 encoding writes each group of bytes itself, so a large value finishes instead of stalling.

### Large base64url values finish

Encoding and decoding a large base64url value finishes instead of stalling.

### Folder ids in db()

`@dimah-s3/db` schema `2.3.0` addresses a folder by id. An object stores `folderId`. Renaming or moving a folder updates that folder and the cached paths under it. Create the schema on a new database. A `1.x` database and a `2.0.0` beta database are not upgraded. Details are in each package changelog and in [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade).

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `folder` on a `db()` object is `folderId`, and uploads send `clientMetadata.folderId` for a folder that already exists.

### Folder not found

`FOLDER_NOT_FOUND` (`404`) is the error when a folder id is not in the caller's scope.

### Docs at s3.dimah.dev

Package homepages, the CLI link, and scaffolded registry entries use https://s3.dimah.dev. 1.x docs are at https://v1.s3.dimah.dev.

### Search reaches every folder

A search in the file list finds files in the open folder and every folder below it, or everywhere, and each result says where it lives. Search matches the same way in the database, in memory, and in the highlight: case, accents, and look-alike letters do not count. `@dimah-s3/db` moves to schema `2.3.0`, which you create on a new database. Each package changelog lists its own changes, and [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade) covers the schema.

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `dbObjectSource` sends `recursive` to `GET /db/objects`, which an older `@dimah-s3/db` rejects.
- **Review `authorize` rules that allow some folders and deny others.** A search now lists every folder below the open one with `recursive: true`. See the `@dimah-s3/db` changelog.

### One way to match search text

`@dimah-s3/core` exports the folding that list search uses everywhere, so your own source or renderer matches names the way `db()` and `memoryObjectSource` do.

- **`normalizeSearchText(value)`** lowercases, drops accents and other combining marks, joins look-alike letters (`ي`/`ی`, `ك`/`ک`, final `ς`, `ß` as `ss`), reads Persian and Arabic-Indic digits as `0`–`9`, removes zero-width joiners and the tatweel, and collapses whitespace.
- **`matchesSearchText(text, search)`** is true when the folded `text` contains the folded `search`. Blank search text matches everything.
- **`findSearchMatches(text, search)`** returns the `[start, end)` ranges of each match in `text`, for a highlight. A combining accent stays with its letter.

### Types resolve under NodeNext

The declaration files of `@dimah-s3/core`, `@dimah-s3/server`, `@dimah-s3/react`, and `@dimah-s3/db` import each other by their `.js` paths. A project with `moduleResolution` set to `NodeNext` or `Node16` gets the same types as one on `Bundler`.

- **`export *` names resolve.** Importing `buildObjectKey` or another re-exported helper from `@dimah-s3/core` no longer fails with `TS2305`.
- **Values keep their types.** `dimahS3`, `route`, `useUpload`, `db`, and the other re-exported values are no longer `any`. Code that passed `tsc` only because they were `any` now reports its type errors.
- **`skipLibCheck: false` passes.** `tsc` no longer reports `TS2834` or `TS2835` inside these packages.

### One name for client metadata

The upload body, the client option, and the server hooks all call the client's extras `clientMetadata`, so `metadata` always means the object's S3 user metadata.

- **`QUOTA_EXCEEDED` names a third cap.** Its `limit` param can be `"folders"`, next to `"bytes"` and `"files"`, for the folder cap of `db()`.

### Breaking changes

- **Send `clientMetadata`, not `metadata`.** The upload and multipart init bodies (`UploadPayload`, `MultipartInitPayload`, `uploadBodySchema`, `multipartInitBodySchema`) take `clientMetadata`. A body that still sends `metadata` fails with `VALIDATION_ERROR`. A custom `S3Api` reads `payload.clientMetadata`.
- **`metadataSchema` is `clientMetadataSchema`**, and `S3_MAX_METADATA_ENTRIES` is `CLIENT_METADATA_MAX_ENTRIES`.
- **`UNKNOWN_ROUTE` is `ROUTE_NOT_FOUND`**, like `OBJECT_NOT_FOUND` and `FOLDER_NOT_FOUND`. The status stays `404` and the message is unchanged.
- **`buildPublicObjectUrl({ baseUrl })` is `buildPublicObjectUrl({ baseURL })`**, spelled like `createS3Client({ baseURL })`.

### One Node.js floor and bounded peer ranges

Every `@dimah-s3/*` package declares `engines.node` `>=22`, exports its `package.json`, and names the peer majors it is built against. Keep every `@dimah-s3/*` package on the same version.

- **`./package.json`.** Every package exports it, so a tool can read the installed version: `import pkg from "@dimah-s3/core/package.json" with { type: "json" }`.
- **`funding`.** Every package links the sponsor page.

### Breaking changes

- **Use Node.js 22 or newer.** Every package declares `engines.node` `>=22`. Only `@dimah-s3/cli` declared a floor before (`>=20.19`).
- **Check your peer versions.** Open-ended ranges such as `>=19.2` now end at the next major:
  - `@dimah-s3/react` and `@dimah-s3/ui`: `react` `^19.2.0`.
  - `@dimah-s3/ui`: `react-dom` `^19.2.0` (a new peer), `@base-ui/react` `^1.0.0`, `class-variance-authority` `^0.7.0`, `cn` `^0.5.2`, and `lucide-react` `>=0.400.0 <2`.
  - `@dimah-s3/server` and `@dimah-s3/db`: `@aws-sdk/client-s3` `^3.0.0`.
  - `@dimah-s3/db`: `kysely` `^0.29.8`.
- **Install `@aws-sdk/client-s3` next to `@dimah-s3/db`.** It is a required peer. It was marked optional, but the plugin imports it.

### Typed client plugins and plugin error codes

A client plugin reads its types from the server plugin, and plugins define error codes the same way the core catalog does.

- **Typed `$fetch`.** With `$InferServerPlugin`, the `$fetch` that `getActions` receives is typed by the server plugin's endpoints: the path and method pick one, its schema types `query` and `body`, and the result is its handler's return type (`S3PluginFetch`, `S3EndpointFetch`). A path, method, or body the server does not accept fails to compile.
- **`$ERROR_CODES` on client plugins.** Merged into the client's `$ERROR_CODES`, with their types. A code that is already there throws at `createS3Client()`.
- **`s3Error(entry, params)` and `isS3ErrorCode(error, entry)`.** Both take an entry of any `defineErrorCodes` catalog, besides a core code. `params` are typed by the message's `{placeholders}` (`S3ErrorEntryParams`).
- **`pluginPath` keeps the literal path** (`PluginPath`), so a typed `$fetch` matches it.
- **`S3ErrorCatalog` and `S3ErrorCodeEntry`** type a catalog and one of its entries.

### Breaking changes

- **Drop the type argument from a typed `$fetch`.** With `$InferServerPlugin` set, `$fetch<T>(path, options)` does not compile. Call `$fetch(path, options)`: the result has the endpoint's type.
- **Build valid codes with `defineErrorCodes`.** It throws for a code that is not uppercase snake case, a status outside 100–599, or an empty message.

### A plugin SDK for third-party plugins

Plugins get resolved routes, in-process calls behind the guards, their own error codes, a client typed by the server, and a test kit. Each package changelog lists its own changes. The [Plugins](https://s3.dimah.dev/docs/server/plugins) guide builds one end to end, and [Testing](https://s3.dimah.dev/docs/server/testing) covers `@dimah-s3/server/testing`. The [upgrade guide](https://s3.dimah.dev/docs/migration-2-0#update-plugins) lists what a plugin written for an earlier beta changes.

## @dimah-s3/core@2.0.0-beta.14 (beta)

### Typed client plugins and plugin error codes

A client plugin reads its types from the server plugin, and plugins define error codes the same way the core catalog does.

- **Typed `$fetch`.** With `$InferServerPlugin`, the `$fetch` that `getActions` receives is typed by the server plugin's endpoints: the path and method pick one, its schema types `query` and `body`, and the result is its handler's return type (`S3PluginFetch`, `S3EndpointFetch`). A path, method, or body the server does not accept fails to compile.
- **`$ERROR_CODES` on client plugins.** Merged into the client's `$ERROR_CODES`, with their types. A code that is already there throws at `createS3Client()`.
- **`s3Error(entry, params)` and `isS3ErrorCode(error, entry)`.** Both take an entry of any `defineErrorCodes` catalog, besides a core code. `params` are typed by the message's `{placeholders}` (`S3ErrorEntryParams`).
- **`pluginPath` keeps the literal path** (`PluginPath`), so a typed `$fetch` matches it.
- **`S3ErrorCatalog` and `S3ErrorCodeEntry`** type a catalog and one of its entries.

### Breaking changes

- **Drop the type argument from a typed `$fetch`.** With `$InferServerPlugin` set, `$fetch<T>(path, options)` does not compile. Call `$fetch(path, options)`: the result has the endpoint's type.
- **Build valid codes with `defineErrorCodes`.** It throws for a code that is not uppercase snake case, a status outside 100–599, or an empty message.

### A plugin SDK for third-party plugins

Plugins get resolved routes, in-process calls behind the guards, their own error codes, a client typed by the server, and a test kit. Each package changelog lists its own changes. The [Plugins](https://s3.dimah.dev/docs/server/plugins) guide builds one end to end, and [Testing](https://s3.dimah.dev/docs/server/testing) covers `@dimah-s3/server/testing`. The [upgrade guide](https://s3.dimah.dev/docs/migration-2-0#update-plugins) lists what a plugin written for an earlier beta changes.

## @dimah-s3/core@2.0.0-beta.12 (beta)

### One name for client metadata

The upload body, the client option, and the server hooks all call the client's extras `clientMetadata`, so `metadata` always means the object's S3 user metadata.

- **`QUOTA_EXCEEDED` names a third cap.** Its `limit` param can be `"folders"`, next to `"bytes"` and `"files"`, for the folder cap of `db()`.

### Breaking changes

- **Send `clientMetadata`, not `metadata`.** The upload and multipart init bodies (`UploadPayload`, `MultipartInitPayload`, `uploadBodySchema`, `multipartInitBodySchema`) take `clientMetadata`. A body that still sends `metadata` fails with `VALIDATION_ERROR`. A custom `S3Api` reads `payload.clientMetadata`.
- **`metadataSchema` is `clientMetadataSchema`**, and `S3_MAX_METADATA_ENTRIES` is `CLIENT_METADATA_MAX_ENTRIES`.
- **`UNKNOWN_ROUTE` is `ROUTE_NOT_FOUND`**, like `OBJECT_NOT_FOUND` and `FOLDER_NOT_FOUND`. The status stays `404` and the message is unchanged.
- **`buildPublicObjectUrl({ baseUrl })` is `buildPublicObjectUrl({ baseURL })`**, spelled like `createS3Client({ baseURL })`.

### One Node.js floor and bounded peer ranges

Every `@dimah-s3/*` package declares `engines.node` `>=22`, exports its `package.json`, and names the peer majors it is built against. Keep every `@dimah-s3/*` package on the same version.

- **`./package.json`.** Every package exports it, so a tool can read the installed version: `import pkg from "@dimah-s3/core/package.json" with { type: "json" }`.
- **`funding`.** Every package links the sponsor page.

### Breaking changes

- **Use Node.js 22 or newer.** Every package declares `engines.node` `>=22`. Only `@dimah-s3/cli` declared a floor before (`>=20.19`).
- **Check your peer versions.** Open-ended ranges such as `>=19.2` now end at the next major:
  - `@dimah-s3/react` and `@dimah-s3/ui`: `react` `^19.2.0`.
  - `@dimah-s3/ui`: `react-dom` `^19.2.0` (a new peer), `@base-ui/react` `^1.0.0`, `class-variance-authority` `^0.7.0`, `cn` `^0.5.2`, and `lucide-react` `>=0.400.0 <2`.
  - `@dimah-s3/server` and `@dimah-s3/db`: `@aws-sdk/client-s3` `^3.0.0`.
  - `@dimah-s3/db`: `kysely` `^0.29.8`.
- **Install `@aws-sdk/client-s3` next to `@dimah-s3/db`.** It is a required peer. It was marked optional, but the plugin imports it.

## @dimah-s3/core@2.0.0-beta.10 (beta)

### Types resolve under NodeNext

The declaration files of `@dimah-s3/core`, `@dimah-s3/server`, `@dimah-s3/react`, and `@dimah-s3/db` import each other by their `.js` paths. A project with `moduleResolution` set to `NodeNext` or `Node16` gets the same types as one on `Bundler`.

- **`export *` names resolve.** Importing `buildObjectKey` or another re-exported helper from `@dimah-s3/core` no longer fails with `TS2305`.
- **Values keep their types.** `dimahS3`, `route`, `useUpload`, `db`, and the other re-exported values are no longer `any`. Code that passed `tsc` only because they were `any` now reports its type errors.
- **`skipLibCheck: false` passes.** `tsc` no longer reports `TS2834` or `TS2835` inside these packages.

## @dimah-s3/core@2.0.0-beta.9 (beta)

### Search reaches every folder

A search in the file list finds files in the open folder and every folder below it, or everywhere, and each result says where it lives. Search matches the same way in the database, in memory, and in the highlight: case, accents, and look-alike letters do not count. `@dimah-s3/db` moves to schema `2.2.0`, which you create on a new database. Each package changelog lists its own changes, and [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade) covers the schema.

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `dbObjectSource` sends `recursive` to `GET /db/objects`, which an older `@dimah-s3/db` rejects.
- **Review `authorize` rules that allow some folders and deny others.** A search now lists every folder below the open one with `recursive: true`. See the `@dimah-s3/db` changelog.

### One way to match search text

`@dimah-s3/core` exports the folding that list search uses everywhere, so your own source or renderer matches names the way `db()` and `memoryObjectSource` do.

- **`normalizeSearchText(value)`** lowercases, drops accents and other combining marks, joins look-alike letters (`ي`/`ی`, `ك`/`ک`, final `ς`, `ß` as `ss`), reads Persian and Arabic-Indic digits as `0`–`9`, removes zero-width joiners and the tatweel, and collapses whitespace.
- **`matchesSearchText(text, search)`** is true when the folded `text` contains the folded `search`. Blank search text matches everything.
- **`findSearchMatches(text, search)`** returns the `[start, end)` ranges of each match in `text`, for a highlight. A combining accent stays with its letter.

## @dimah-s3/core@2.0.0-beta.4 (beta)

### Docs at s3.dimah.dev

Package homepages, the CLI link, and scaffolded registry entries use https://s3.dimah.dev. 1.x docs are at https://v1.s3.dimah.dev.

## @dimah-s3/core@2.0.0-beta.2 (beta)

### Folder ids in db()

`@dimah-s3/db` schema `2.1.0` addresses a folder by id. An object stores `folderId`. Renaming or moving a folder updates that folder and the cached paths under it. Recreate the database; a `2.0.0` beta database is not upgraded. Details are in each package changelog and in [Upgrade the database](https://v2.s3.dimah.dev/docs/db/upgrade).

### Breaking changes

- **Keep every `@dimah-s3/*` package on this beta.** `folder` on a `db()` object is now `folderId`, and uploads send `clientMetadata.folderId` for a folder that already exists.

### Folder not found

`FOLDER_NOT_FOUND` (`404`) is the error when a folder id is not in the caller's scope.

## @dimah-s3/core@2.0.0-beta.1 (beta)

### Encode large base64url values directly

Base64 encoding writes each group of bytes itself, so a large value finishes instead of stalling.

### Fix base64url on large inputs

Encoding and decoding a large base64url value no longer stalls.

## @dimah-s3/core@2.0.0-beta.0 (beta)

### Search and sort `db()` object listings

`GET /db/objects` (`api.db.listObjects`) and `s3.db.objects.list` take `search` and `sort`.

- `search` keeps rows whose `filename` contains the text. It runs in the database (`LIKE` on SQL), so case follows its collation.
- `sort` is `{ field, direction }` with `field` set to `createdAt`, `updatedAt`, `size`, or `filename`. The default stays `createdAt` newest first. Ties break on row id, and rows without a value (a pending row's `size`) come last in both directions.
- `nextCursor` carries the filters and sort it was made under. Send it back with the same ones; under others it is ignored and the listing starts from the first row.

`dbObjectSource(api.db, …)` from `@dimah-s3/db/client` forwards the list's search text and sort, mapping `name` to `filename` and keeping `size` and `updatedAt`, so `ObjectListSearch` and `ObjectListSortMenu` work with `db()`. Sorting by date orders by the row's `updatedAt`, the same value `getFile().updatedAt` returns. New types: `DbListSort`, `DbListSortField`.

### Object list: sources, selection, and composable UI

The file list is rebuilt around three layers you can use apart.

**`useObjectList` (`@dimah-s3/react`)** takes a source: `query` plus `getKey` (required) and `getFile` (name, `objectKey`, `size`, `contentType`, `updatedAt`, `previewUrl`). New on the return: `entries` (folders then files, each with a unique `key`), `sort` / `setSort`, `search` / `setSearch` (sent to the query as `sort` and `search`), `status`, `retry`, `goUp`, `setItems` / `setFolders` / `removeItems` for local edits, and the source's `uploadOptions` and `createFolder`. `refresh()` reloads every page on screen instead of only the first. A new sort or search keeps the rows on screen while it loads; opening a folder clears the search. `sort`, `search`, and `parent` can each be controlled.

**`useObjectListSelection`** is new and headless: `toggle` with Shift ranges, `select`, `selectAll`, `clear`, `single` / `multiple` modes, `isSelectable`, and `persist` to keep files from other folders.

**`memoryObjectSource`** from `@dimah-s3/react/engine` serves records you hold, with folders from a path, search, sort, pages, usage, and `limits`. **`useFormatDate`** formats dates for the `S3Provider` locale.

**`dbObjectSource(api.db, { route, folders })`** from `@dimah-s3/db/client` lists one `db()` folder at a time, forwards the list's search and sort, and gives the list `uploadOptions` and `createFolder`.

**`ObjectList` (`@dimah-s3/ui`)** takes the hook returns — `list`, `selection`, `upload`, `download`, `share`, `delete` — and gains a grid view, search, sort, keyboard navigation (arrows, Space, Backspace), paste-to-upload, a Load more mode, and default file menus. Pass `children` to compose the parts: `ObjectListHeader`, `ObjectListBreadcrumb`, `ObjectListSearch`, `ObjectListSortMenu`, `ObjectListViewToggle`, `ObjectListSelectionBar`, `ObjectListBulkDelete`, `ObjectListUsage`, `ObjectListUploadStatus`, `ObjectListContent`, `ObjectListRow`, `ObjectListTile`, `ObjectListEmpty`, and `useObjectListContext`. Deleting a file drops it from the rows at once, then reloads.

### Breaking changes

- `useObjectList` requires `getKey`. The query input adds `sort` and `search`.
- `ObjectList` no longer takes `getKey`, `getLabel`, `getDescription`, `getFileName`, `getFileType`, `getPreviewUrl`, or `getObjectKey` — return those from `getFile` on the source. `selectable` and `onSelectionChange` are replaced by `selection={useObjectListSelection(list)}`. `header` is now `toolbar`. `renderItem` / `renderFolder` become `renderEntry`; `renderActions`, `renderMeta`, and `renderFolderActions` become entry-based `renderActions`, `renderMeta`, and `renderDescription`. `emptyTitle` / `emptyDescription` become `empty={<ObjectListEmpty title=… />}`. `list` must be a `useObjectList` return.
- `ObjectListMenu` is renamed `ObjectListItemMenu`. Inside a list every prop is optional: the list is the `Delete` root, so it owns the confirm dialog.
- `@dimah-s3/db/client`: `dbObjectQuery` and `dbObjectListAccessors` are replaced by `dbObjectSource(api.db, { route, folders })`. Read a row's file fields with `source.getFile(row)`.
- `ObjectListView` (the old list-state type) is removed; the name now means the `"list" | "grid"` view.

### One error catalog, upload tickets, and per-call options

`S3_ERROR_CODES` is now the only error catalog. Each entry has a `status`, a message template filled from typed `params`, and `client: true` on codes that only the browser raises. `APIError.code` is always set, so you can switch on it without a fallback.

- `s3Error(code, params?, options?)` builds a catalog error with the entry's status and message.
- `APIError.from(status, { code, message, params? })` builds an error with a code of your own, for plugins.
- `APIError.fromShape(body, status?)` rebuilds an error from a wire body, such as a `deleteMany` `failed[].error`.

Presign and multipart init return a signed upload `ticket`. Confirm and every later multipart call send only `{ ticket }`, so the browser never repeats the key or upload id. The server picks the multipart part layout and returns it from init.

Every `S3Api` method takes `(payload, options?)`, where `options` is `{ signal, headers }`. Per-call headers override the client's headers.

New helpers and constants: `sha256Blob(blob, { signal })` hashes a file or part in 1 MiB chunks, `base64UrlEncode` / `base64UrlDecode`, `DEFAULT_INLINE_TYPES`, `isSniffableType`, `effectiveContentType(type?, name?)` (the stored base type, or for an untyped object the type its name gives, as downloads and `verifyContent` use it), `describeFileType(name, type)` (the `FILE_TYPE_NOT_ALLOWED` `type` label), `SNIFF_BYTE_LENGTH`, `S3_MIN_PART_SIZE`, `S3_MAX_PART_SIZE`, `S3_DEFAULT_PART_SIZE`, `S3_MAX_OBJECT_SIZE`, `S3_MAX_FILE_FIELD_BYTES` (255), and `objectKeyByteLength(key)`. `fitFileName(name)` removes control characters, trims, and fits a name to 255 UTF-8 bytes on a character boundary, keeping an extension of up to 32 bytes and falling back to `"file"`. New schemas: `uploadTicketSchema`, `fileNameSchema`, `contentTypeSchema`, `optionalFileNameSchema`, `optionalContentTypeSchema`, and `multipartTicketBodySchema`.

- **A Zod-free browser entry.** The root of `@dimah-s3/core` no longer imports Zod, which takes about 98 KB (minified) out of every browser bundle. The schemas moved to `@dimah-s3/core/schema`, for servers and plugins that validate requests. The protocol and S3 limits (`S3_MAX_POST_OBJECT_BYTES`, `DELETE_MANY_MAX_KEYS`, `ROUTE_NAME_PATTERN`, and the rest) stay in the root.
- **New codes.** `OBJECT_EXISTS` (409) when a key already holds an object, and `FOLDER_EXISTS` (409) when a folder already exists. `CONFLICT` now means a concurrent change won, so a retry may succeed. `FEATURE_DISABLED` takes `feature: "proxy"` for `/file` on a route that is not in proxy mode.
- **Safer names.** File names with lone surrogates or bidi controls (U+202A to U+202E, U+2066 to U+2069) fail the wire schema, and `fitFileName` replaces or removes them, so a name with a right-to-left override can no longer display as another extension. The client fits download names with `fitFileName` too, so any name that uploads also downloads.
- **Standard `Content-Disposition`.** `buildContentDisposition` percent-encodes `'`, `(`, `)` and `*` in `filename*` (RFC 5987) and keeps `%` out of the ASCII fallback. `parseFileName` also reads a language tag (`UTF-8'en'…`), escaped quotes, and an unquoted `filename=token`, so objects written by other tools keep their names.
- **More magic bytes.** `verifyContent` and `sniffContentType` know BMP, TIFF, ICO, gzip, and Matroska.
- `createS3Client` rejects a client plugin whose id is not a valid path segment.

### Breaking changes

- **Error codes.** Read details from `error.params`, not from the message.
  - `PAYLOAD_TOO_LARGE` is now `FILE_TOO_LARGE` (413) with `{ size, maxFileSize }`.
  - `INVALID_KEY` is now `KEY_INVALID`.
  - `QUOTA_EXCEEDED` is now 403 with `{ limit: "bytes" | "files" }`.
  - `FILE_TYPE_NOT_ALLOWED` carries `{ type, allowed }`, and `VALIDATION_ERROR` carries `{ issue }`.
  - New server codes: `REQUEST_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `S3_NETWORK_ERROR`, `RANGE_NOT_SATISFIABLE`, `PRECONDITION_FAILED`, `FILE_EMPTY`, `FILE_CONTENT_MISMATCH`, `CHECKSUM_REQUIRED`, `UPLOAD_TICKET_INVALID`, `UPLOAD_TICKET_EXPIRED`, `UPLOAD_SIZE_MISMATCH`, `MULTIPART_PART_INVALID`, `FOLDER_INVALID`, and `FOLDER_NOT_EMPTY`.
  - New client codes: `TOO_MANY_FILES`, `HOOK_FAILED`, `NETWORK_ERROR`, `UPLOAD_FAILED`, `DOWNLOAD_FAILED`, `CHECKSUM_MISMATCH`, `PARTIAL_FAILURE`, and `UNKNOWN_ERROR`.
  - A response that is not JSON becomes `INTERNAL_ERROR` (status 500 and up) or `UNKNOWN_ERROR`, and keeps its HTTP status. A failed request becomes `NETWORK_ERROR`.
- **Building errors.** `APIError.fromStatus` is removed; use `s3Error` or `APIError.from`. The `APIError` constructor now requires a `code`. `isS3ErrorCode(error, code)` is unchanged.
- **Wire names.** File fields are `name`, `size`, and `type` everywhere. The upload body is `{ route, name, size, type, metadata, checksum }`. The download and `/file` query parameter `fileName` is now `name`. `name` and `type` are capped at 255 UTF-8 bytes and reject control characters.
- **Upload tickets.** `confirm`, `multipart.signPart`, `multipart.listParts`, `multipart.complete`, and `multipart.abort` take `{ ticket }`. `complete` no longer takes `parts`. `listParts` is a POST.
- **Multipart layout.** Init no longer accepts `partSize`. It returns `partSize`, `partCount`, and `checksum`. `signPart({ ticket, partNumber, checksum? })` returns the part `size` and the `headers` to send with it.
- **Responses.** Confirm returns `{ key, bucket, name, size, type, eTag, versionId, lastModified, metadata, acl }`. `delete` returns `{ key, bucket }` with no `existed`. `deleteMany` returns `{ deleted, failed: { key, error }[] }`. Download leaves out `expiresIn` in proxy mode.
- **Renames.** `S3_API_ROUTES.uploadConfirm` is now `confirm`, `deleteBatch` is `deleteMany`, and `multipartPart` is `multipartSignPart`. `DELETE_BATCH_MAX_KEYS` is now `DELETE_MANY_MAX_KEYS`, and `deleteBatchBodySchema` is `deleteManyBodySchema`. `DeleteBatchPayload` and `DeleteBatchResponse` are now `DeleteManyPayload` and `DeleteManyResponse`, and `DeleteBatchItemResult` is removed.
- **Multipart ticket payloads.** `MultipartListPartsPayload`, `MultipartCompletePayload`, `MultipartAbortPayload`, and `MultipartCompletedPartRef` are replaced by `MultipartTicketPayload`. `multipartListPartsQuerySchema`, `multipartCompleteBodySchema`, `multipartAbortBodySchema`, and `multipartCompletedPartSchema` are replaced by `multipartTicketBodySchema`.
- **Route catalog.** `upload.replace` is removed. `download.expiresIn` is now `maxExpiresIn`. `checksum`, `disposition`, `inlineTypes`, and `mode` are always present.
- **Call options.** Every `S3Api` method takes a second `{ signal, headers }` argument. `S3ApiHeaders` is removed.
- **`validateFile`** returns `APIError | null`, with byte counts as numeric params. The `ValidateFileError` and `ValidateFileErrorCode` types are removed.
- **Checksums.** `sha256File` is replaced by the streaming `sha256Blob`.
- **Inline display** uses an allow-list, `DEFAULT_INLINE_TYPES`. `resolveInlineDisposition({ allow: false })` never inlines. A wildcard never matches HTML, XML (including SVG and `text/xsl`), or JavaScript.
- **Object keys.** `S3_MAX_OBJECT_KEY_LENGTH` is renamed `S3_MAX_OBJECT_KEY_BYTES`. `normalizeObjectKey` and `objectKeySchema` limit keys to 1024 UTF-8 bytes, not 1024 UTF-16 characters, so a long non-ASCII key fails as `KEY_INVALID` up front instead of at S3.
- **Responses.** A `2xx` response whose body is not a JSON object or array, such as an SPA fallback `index.html`, throws `UNKNOWN_ERROR` with its HTTP status. An error body keeps its `code` and `message` when a `params` value is not a string or number; only those entries are dropped.
- **Upload size.** The upload body `size` may be `0`, so the server answers `FILE_EMPTY`, the same as `validateFile`, instead of `VALIDATION_ERROR`.
- **Encoding and sniffing.** `base64UrlDecode` rejects padded and non-canonical input. MP4-family sniffing lets a known major brand decide the type. Sniffing looks past a leading ID3v2 tag, so ID3-tagged FLAC is `audio/flac`; a tag that runs past `SNIFF_BYTE_LENGTH` accepts `audio/mpeg`, `audio/mp3`, `audio/flac`, or `audio/x-flac`.
- **Schemas moved.** Import every `*Schema` from `@dimah-s3/core/schema`. `s3FetchErrorSchema`, `s3ErrorParamsSchema`, and `S3FetchError` are removed.
- **One ticket body.** `confirmBodySchema` and `multipartTicketBodySchema` are now `ticketBodySchema`, and `ConfirmPayload` and `MultipartTicketPayload` are now `TicketPayload`.
- **Error guards tell the truth.** `isAPIError` is true only for an `APIError`, or a copy from another bundle of core with a string `code`, so `error.code` and `error.params` are really there. A raw better-call error no longer matches `isAPIError` or `isS3ErrorCode`. `isS3ErrorCode(error, code)` also narrows `params` to that code's type.
- **Responses.** `DownloadPresignResponse` is a union on `mode`: `expiresIn` is a `number` in presign mode and absent in proxy mode. `MultipartAbortResponse` gains `bucket`.
- **Checksums.** `sha256ChecksumSchema` and `optionalChecksumSchema` output padded base64, the form every provider accepts. Unpadded input still parses.
- **Object keys are never trimmed.** `objectKeySchema` and `normalizeObjectKey` refuse a key with whitespace around it, control characters, or lone surrogates (`KEY_INVALID`), since S3 would treat `a.pdf ` as another object.
- **Base paths.** `normalizeS3ApiBasePath` returns one leading slash and none trailing: `"api/s3"` and `"///api/s3"` are `"/api/s3"`, and `"/"` is `""`.
- **File types.** `matchesFileTypes` and `validateFile` ignore case and type parameters (`image/PNG; x=1` matches `image/png`), and `*` or the any-type wildcard accepts any file.
- **Display helpers moved.** `formatFileSize`, `truncateFileName`, and the `FileSizeUnit` and `FormatFileSizeOptions` types are no longer in `@dimah-s3/core`. Import them from `@dimah-s3/react/engine`, next to `formatSpeed` and `formatUploadProgress`; it has no React import, so server code can use it too. There, `truncateFileName` returns at most `maxChars` characters, cuts by code point, and no longer puts a space before the extension (`name….pdf`), and `formatFileSize` picks the unit after rounding, so 1,048,575 bytes is `1.0 MB`.
- `sanitizeFileName` is removed: use `fitFileName`. The `fetch` option accepts any `(input, init) => Promise<Response>`. An aborted request rejects with the signal's `reason`.

### 2.0.0 beta

`2.0.0-beta` reworks the protocol, the hooks, and the components of every `@dimah-s3/*` package, and moves `db()` to database schema `2.0.0`. This is a beta: later betas can include breaking changes until `2.0.0`. Install the line with the `beta` dist-tag and keep every package on the same beta. The [upgrade guide](https://v2.s3.dimah.dev/docs/migration-2-0) walks through each step, and each package's changelog lists its changes in full.

- **Upload tickets.** Presign and multipart init return a signed ticket, and confirm and every later multipart call send only `{ ticket }`.
- **One error catalog.** Every error is an `APIError` with a catalog `code`, a `status`, and typed `params`.
- **Per-key React state.** Hooks keep state per key, a repeated key joins the running call, and every action returns an outcome.
- **Composable UI.** `Upload*`, `Download*`, and `Delete*` families replace the preset buttons, and toasts come from `UploadToasts`, `DownloadToasts`, and `DeleteToasts`.
- **Folders in `db()`.** Logical folders, typed `attributes`, prebuilt Drizzle tables, and re-exported adapters.

### Breaking changes

- **Set `DIMAH_S3_SECRET`.** Generate it with `openssl rand -base64 32` and use the same value on every instance, or pass `dimahS3({ secret })`. Without it, uploads return `500` outside `development` and `test`.
- **Set `requestChecksumCalculation: "WHEN_REQUIRED"`** on the `S3Client` you pass to `dimahS3()`.
- **Install `@dimah-s3/core`** next to `@dimah-s3/react` and import `APIError`, `S3_ERROR_CODES`, and the protocol helpers from it. Import plain functions such as `uploadFile`, `memoryObjectSource`, and the display formatters `formatFileSize` and `truncateFileName` from `@dimah-s3/react/engine`.
- **React 19.2** is required by `@dimah-s3/react` and `@dimah-s3/ui`, and `@fuma-translate/react` is a peer to install.
- **Replace the preset components** (`UploadButton`, `DownloadButton`, `ProgressDownloadButton`, `DeleteButton`) with the families, and mount one toast component per hook plus one `<Toaster />`.
- **Import schemas from `@dimah-s3/core/schema`.** The root of `@dimah-s3/core` no longer ships Zod, so `uploadBodySchema` and the other schemas moved there.
- **Proxy downloads need `download.mode: "proxy"`.** `/file` refuses routes in presign mode with `404 FEATURE_DISABLED`.
- **Upgrade the `db()` schema** with `sql/upgrade/1.0.0-2.0.0/<dialect>.sql` or `migrate(client)` before you deploy, and remove `fumadb` from your app. With Drizzle, upgrade `drizzle-orm` to 1.0.0-rc.5 or later first.

## @dimah-s3/core@1.7.1

### Slash trimming stays fast

`normalizeObjectKey`, `buildObjectKey`, `buildPublicObjectUrl`, and `normalizeS3ApiBasePath` still remove the same slashes as before. They no longer use a regular expression, so a long run of `/` in a key, public URL, or API base path cannot stall the process.

## @dimah-s3/core@1.7.0

### Delete is idempotent

`api.delete` and `deleteMany` no longer fail with `OBJECT_NOT_FOUND` when the object is not in the bucket, such as an upload that was presigned but never sent, an aborted multipart upload, or an object a lifecycle rule removed. The guards still run, `DeleteObject` is skipped, and `delete.onDeleted` runs with `existed: false`. The response is `{ success: true, existed: false }`, and each `deleteMany` result reports `existed`.

With `db()`, deleting such a key soft- or hard-deletes its `pending` row, so it stops counting toward quota before `purgeStalePendingObjects` runs. A pending multipart upload is aborted by its `uploadId`.

### Open only allowed types in the browser

`download.inlineTypes` lists the MIME types, or `type/*` wildcards, that a route may serve as `inline`. After the guards, presign and `GET /file` read the object's type from HeadObject. A requested `inline` is kept only for a type on the list; anything else is signed as `attachment`. A wildcard never matches HTML, XML (including `image/svg+xml`), or JavaScript, so `image/*` does not open an SVG; list one of those exactly to allow it. An object stored as `application/octet-stream` is typed from its file name, and that type is signed as `ResponseContentType` so it renders.

`GET /routes` returns the list as `download.inlineTypes`. `resolveInlineDisposition` from `@dimah-s3/core` (also re-exported by `@dimah-s3/react`) applies the same rule, so a client can choose Preview or Download from the route instead of keeping a second list. `GET /file` responses now send `X-Content-Type-Options: nosniff`.

### Sizes and counts in the user's locale

`S3Provider` accepts `locale`, such as `"fa"`. The built-in UI then formats sizes, counts, and percentages with that locale's digits: the usage line, upload status, delete confirmation, dropzone hints, and toasts. Unit labels are translation keys (`"MB(file size unit)"` and the rest), so a Persian map can show `۱۲٫۴ مگابایت`. Without `locale`, output is unchanged.

`formatFileSize(bytes, { locale, units })` in `@dimah-s3/core` takes the same options, and `formatSpeed` and `formatUploadProgress` pass them through. `useFormatFileSize()` and `useFormatNumber()` in `@dimah-s3/react` follow the provider for your own components. `dbObjectListAccessors({ formatSize })` takes a formatter for the row description.

### Object list fixes

- `onSelectionChange` fires only when the selected keys or folder ids change. A parent that rebuilds `list.items` or `list.folders` on every render no longer loops into "Maximum update depth exceeded".
- `ObjectList` renders the `upload` hook's file input, so `upload.open()` from a menu item, a split button, or an empty-state button opens the picker. When several inputs share one `useUpload`, such as the list and an `UploadButton` in its header, `open()` uses one that is still mounted.
- In a right-to-left page, a Latin file name starts at the row's start edge, like a Persian one. Names are isolated inline, so the row keeps the page direction. Folder names are no longer split into a stem and an extension. Breadcrumb names, delete confirmations, and toasts isolate only the interpolated name, so `Phase 2 (final)` keeps its parentheses and the sentence keeps its alignment.

### Scope context for `resolveScope`

`db({ resolveScope })` receives a second argument: the `operation` (`"upload"`, `"confirm"`, `"multipart"`, `"download"`, `"delete"`, or `"list"`), the `route`, the object `key` the endpoint already validated, and on upload the client's `clientMetadata`. A scope that depends on the key no longer has to parse the request body or URL. A batch delete resolves once per key. One request calls the resolver once per operation and key, so presign no longer resolves the scope separately for the ownership guard, the quota guard, and `onPresigned`. A one-argument resolver keeps working.

`createObjectAccessGuard` now requires `operation`, which it passes to `resolveScope`. Create one guard per hook, such as `"download"` for `download.guard` and `"delete"` for `delete.guard`.

## @dimah-s3/core@1.6.0

### Page a file catalog from your own query

`useObjectList` loads folders and files from a query you pass in. `ObjectList` renders that state. File checkboxes sit in each row; a folder gets one only when you pass its object keys. After a selection, the header becomes a bar that deletes the loaded page. When another page exists, that checkbox is "Select this page" and the bar says the selection is on this page. `onSelectionChange` reports the checked rows, and `selectionActions` adds your own controls beside Delete. `renderMeta` places your own status beside the file name. `onOpenItem` runs when a file row is clicked. A long name truncates inside the row and keeps a short file extension, the same way attachments do. Hover the name to read it in full. `ObjectListMenu` adds download, delete, and copy link on each row. Pass `onDeleted` to reload after that row is deleted. Copy link signs a URL, copies it, and shows the TTL the server returned. Pass `expiresIn` to ask for a shorter link, and a second `useDownload` with `disposition: "inline"` when that link should open in a browser. A path longer than the root plus two folders collapses the earlier folders into a menu. `dbObjectQuery` adapts `api.db.listObjects` when you use the database plugin, and `dbObjectListAccessors` maps those rows onto the list. A key `prefix` filter now applies inside the list query so pages stay full.

### Choose a shorter share link

Download presign accepts an optional `expiresIn`. The signed TTL is the shorter of that request and the route's `download.expiresIn` (default 10 minutes). `download.resolve` can still choose another TTL, up to `maxExpiresIn`. `GET /routes` reports the cap. `ObjectListMenu` can send that shorter TTL when it copies a link, then shows the TTL the server signed.

### Drop files into the open folder

`ObjectList` accepts a `useUpload` return as `upload`. A drop or paste on the list uploads through that hook into the folder that is open. The list does not open the file picker on click, and it does not choose folder metadata: set `noClick` and `noKeyboard` on the hook, and read `list.parent` in `getUploadOptions`. When the batch settles and at least one file succeeded, the list reloads once, including when other files in the batch failed. Put `UploadButton` in `header` for the picker, with `toast={false}` and `status={false}`, so progress and toasts stay on the list.

### Size the object list frame

`ObjectList` accepts `height` and `maxHeight`. A number is pixels. A string is a CSS length, such as `"18rem"` or `"100%"`. `height` keeps the frame one size. `maxHeight` lets it grow with the folder until that cap. In both cases the header and upload progress stay put, and the rows scroll inside the frame.

### Load the next page from the end of the list

`ObjectList` no longer shows a Load more button. When `list.hasMore` is set, the next page loads as the end of the rows comes into view. A short frame fills itself. Scrolling to the end loads the page after that.

### Object list empty state and row actions

`ObjectList` accepts `empty` when the default empty state is not enough. `emptyTitle` and `emptyDescription` still fill that default. `ObjectListMenu` accepts `actions` for extra rows, such as rename, after Copy link and before Delete.

With focus inside the list, Ctrl+A or Cmd+A selects the same rows as the header checkbox. A selected row sets `data-selected`. Files set `data-kind="file"` and folders set `data-kind="folder"`. Opening another folder after an upload no longer reloads the list a second time.

### Show how full a catalog is

`useObjectList` keeps an optional `usage` from the query: bytes used and file count. A later page can omit it. A refresh or a new folder that omits it clears the value. `dbObjectQuery` forwards the scope `usage` that `listObjects` already returns. `ObjectList` shows that line when `list.usage` is set. Pass `usageLimits` with your own `maxBytes` and `maxFiles` — the same numbers as `db({ quota })` when that plugin enforces the limit — and the line includes the cap and a meter. Without limits, the line is the totals only. Without `usage`, the line stays hidden.

## @dimah-s3/core@1.5.11

### Keep the hook request readable

HTTP handlers clone a JSON body before reading it, so `guard` and `resolveScope` can still call `request.clone().json()`. Direct `s3.api` calls copy `query` onto the request URL and replay a JSON `body`, using that endpoint's method and path. A `request` you pass in is left unchanged.

## @dimah-s3/core@1.5.10

### update deps

## @dimah-s3/core@1.5.9

### Keep `Error.cause` on wrapped client failures

Upload/hook wrappers (`toUploadError`, `toHookError`) now attach the original throw as `error.cause`.

### Compile to ES2025

Workspace TypeScript presets and `dimah-s3 create` starters now target ES2025 (`lib` / `target`). Published package JS is still bundled with tsup `esnext`.

## @dimah-s3/core@1.5.8

### Refresh create starters and AWS SDK

`dimah-s3 create` apps now install AWS SDK 3.1133, Hono 4.13.8, and lucide-react 1.46. Starters compile to ES2024 and enable `noFallthroughCasesInSwitch`, `noImplicitOverride`, and `noUncheckedSideEffectImports`. `@dimah-s3/server` uses the same AWS SDK patch.

### Treat S3UploadError as a real `Error`

Client upload failures (`S3UploadError`) now extend `Error` directly, so they type-check and lint as Promise rejections. They still expose `code`, `status`, and `statusCode`. Detect them with `instanceof S3UploadError` rather than `instanceof APIError`.

## @dimah-s3/core@1.5.7

### Return written rows from pending upsert and confirm

`s3.db.objects.upsertPending()` now returns the written `storage_object` row
via FumaDB `upsert().forceReturning()`. `markActive()` returns the active row
after confirm, including overwrite of an already-active object.

Callers no longer need a follow-up `find` after presign, multipart init, or
confirm. Multipart resume lookup (`findPendingMultipart`) is a single query.

If you implement a custom `StorageObjectStore`, return those records from
`upsertPending` and `markActive` instead of `void`.

## @dimah-s3/core@1.5.6

### Zod 4.6

`@dimah-s3/core`, `@dimah-s3/server`, and `@dimah-s3/db` now depend on Zod 4.6. Compiled request schemas pick up the 4.6 compiler; failed client error bodies use `.validate()` instead of allocating a parse result.

### React 19.3 starters

`@dimah-s3/cli` templates now scaffold React 19.3 (`react`, `react-dom`, and the matching `@types/*` packages).

## @dimah-s3/core@1.5.5

### Expand npm package search keywords

Keywords on `@dimah-s3/server`, `@dimah-s3/react`, `@dimah-s3/ui`, `@dimah-s3/db`, `@dimah-s3/cli`, and `@dimah-s3/core` now include targeted search terms (UploadThing / Better Upload alternative, Cloudflare R2 / MinIO, shadcn uploader, multipart resumable upload, and framework adapters).

## @dimah-s3/core@1.5.4

### Refresh scaffold starter dependencies

`dimah-s3 create` apps now install AWS SDK 3.1126, Base UI 1.8, shadcn 4.21, and matching lucide/cn ranges. `@dimah-s3/server` uses the same AWS SDK patch.

## @dimah-s3/core@1.5.3

### Point docs and registry URLs at s3.dimah.dev

Published homepage fields, the CLI success link, and scaffolded `components.json` registry entries now use https://s3.dimah.dev.

## @dimah-s3/core@1.5.2

### Import `cn` from the `cn` package

`@dimah-s3/ui` now imports class names from [`cn`](https://www.npmjs.com/package/cn), matching shadcn's default. There is no `lib/utils.ts` helper. Install `cn` instead of `cnfast`. Registry items declare `cn` so `shadcn add` installs it.

## @dimah-s3/core@1.5.1

### Align create templates with 1.5.0

`dimah-s3 create` starters now require `@dimah-s3/*` 1.5.0. A fresh scaffold installs the current line, including signed `upload.object` options and catalog status on `useUpload`.

## @dimah-s3/core@1.5.0

### Sign storage class, cache control, and tags from `upload.object`

Return `storageClass`, `cacheControl`, or `tagging` from `upload.object`. They are signed into PUT, POST, multipart init, and `putObject` so the browser cannot change them.

### Surface route catalog failures on `useUpload`

`policy.catalogStatus` and `policy.catalogError` report a failed `GET /routes` instead of failing silently. Uploads still run — the server enforces constraints. Pass `accept` / `maxFileSize` on the hook when the catalog is unavailable.

## @dimah-s3/core@1.4.2

### Tighten upload cleanup and client races

Confirm now deletes the object when HeadObject omits `ContentLength`, matching the existing rollback for constraint and `onConfirmed` failures. A failed multipart `onInit` also runs `onAbort`, so plugins like `db()` can drop the pending row.

Resuming a multipart upload only starts a new session when S3 reports the old `uploadId` is gone (`OBJECT_NOT_FOUND`). Transient `listParts` errors no longer discard a valid session, and 4xx API errors are not retried. Overwrite quota checks subtract the replaced object's size. Shared download and delete hooks ignore stale completions after `reset()` or a newer call.

## @dimah-s3/core@1.4.1

### Clean up failed multipart initialization

Abort multipart uploads when initialization lifecycle hooks fail and cancel retry backoff immediately when an upload is aborted.

## @dimah-s3/core@1.4.0

### Dismiss completed upload, download, and delete status

Completed and failed attachment rows now include a dismiss action that returns the hook to idle, so status no longer stays on screen until a refresh.

## @dimah-s3/core@1.3.0

### Use better-call `APIError`

Protocol errors are `APIError` — the same class name as better-call and
better-auth. `DimahS3Error` and `isDimahS3Error` are removed; detect with
`isAPIError` or `isS3ErrorCode`. Throw `APIError.from(status, S3_ERROR_CODES.*)`
or `errors.*` as before.

## @dimah-s3/core@1.2.1

### Align create templates with 1.2.0

`dimah-s3 create` starters now require `@dimah-s3/*` 1.2.0. Call `useUpload`
in the page and pass the return into `UploadButton` — the control no longer
takes `route`.

## @dimah-s3/core@1.2.0

### Call the hook, pass the return

Upload, download, and delete UI no longer own the route client. Call
`useUpload`, `useDownload`, or `useDelete` in your component, then pass
that return into the control.

### One `useUpload` — `maxFiles` is the switch

`maxFiles` (default `1`) is the only switch between one file and a batch.
The return is always `files[]` (`file` is `files[0]`). Pass the instance
as `upload`.

```tsx
const upload = useUpload({
  route: "images",
  maxFiles: 4,
  onSuccess: (results) => saveKeys(results.map((r) => r.key)),
});

return <UploadDropzone upload={upload} />;
```

The same instance drives `UploadButton`, `UploadStatus`, or a custom
surface (`getRootProps` / `open` / `handleFiles`). Programmatic upload is
`await upload.handleFiles(file)` (`File`, `File[]`, or `FileList`).

Lifecycle callbacks always use arrays: `onSuccess(results)`,
`beforeUpload(files)`, `onUploadStart(files)`, `onCancel()`. Per-file:
`onFileSuccess(file, result)`, `onFileProgress`, `onFileError`.
`onError(error, phase)` no longer receives a `File`.

### Download and delete — hook is the route, button is the object

The control still takes `objectKey` (and display `fileName` / `fileSize`).
The hook is the route client; the button is the object.

```tsx
const download = useDownload({ route: "uploads", mode: "fetch" });
const del = useDelete({
  route: "uploads",
  onSuccess: () => refetch(),
});

return (
  <>
    <ProgressDownloadButton download={download} objectKey={storedKey} />
    <DeleteButton delete={del} objectKey={storedKey} />
  </>
);
```

`DownloadButton` takes a navigate-mode return; `ProgressDownloadButton`
takes `{ mode: "fetch" }`. Narrow with `download.mode` or
`isFetchDownload(download)`. Lifecycle callbacks stay on the hook.

A list can share one download or delete hook: the return includes
`objectKey` for the active operation (kept through success/error until
`reset()`). Status, spinner, dialog, and toasts only apply to the matching
control. Call the hook inside the row when operations must run in
parallel.

```tsx
const download = useDownload({ route: "uploads" });
const del = useDelete({ route: "uploads", onSuccess: refetch });

return files.map((file) => (
  <li key={file.key}>
    <DownloadButton download={download} objectKey={file.key} />
    <DeleteButton delete={del} objectKey={file.key} />
  </li>
));
```

### Compiled Zod 4.5 request validation

Server endpoints compile Zod `body` / `query` schemas with `z.compile()`
on registration. Valid requests take the generated fast path; schemas
that cannot compile (for example `z.coerce`) keep the runtime parser.

Unknown keys on protocol bodies and queries are rejected. Integers use
`z.int()`. Upload `checksum` must be a SHA-256 digest as standard base64
(padding optional). Garbage values return `VALIDATION_ERROR` instead of
being forwarded to S3.

### Removed

- `useMultiUpload`, `useFileUpload`, `useMultiFileUpload`
- `route` / engine options / lifecycle callbacks on `UploadButton`,
  `UploadDropzone`, `DownloadButton`, `ProgressDownloadButton`, and
  `DeleteButton`
- `fileInfo`, `result`, and `totalProgress` on the hook return — use
  `file`, `file.result`, and `progress`
- `useDelete().pendingKey` — use `objectKey` + `isConfirming`
- `useDeleteToast` now requires `objectKey` (same matching rule as the
  button)
- `UploadFileStatus` `fileInfo` / `progress` — pass `file`
- `MultiUploadStatus` unpacked `phase` / `files` / `progress` — pass
  `upload`
- `UseDownloadReturn` is navigate | fetch — narrow with `download.mode`
  or `isFetchDownload(download)`
- `UploadStatusBlock`
- `MultiFileUploadConfig`, `MultiUploadPhase`, `MultiUploadFileState`,
  `MultiUploadHooks`

## @dimah-s3/core@1.1.1

### Align create templates with named routes

`dimah-s3 create` starters now pin `@dimah-s3/*` 1.1.0 and use
`dimahS3({ routes })` with `route()` policies and
`<UploadButton route="uploads" />`.

## @dimah-s3/core@1.1.0

### Named file routes

`dimahS3()` is route-only. Pass a `routes` map of `route()` policies —
empty or missing `routes` throws. The instance holds shared defaults
(`client`, `bucket`, `plugins`, optional `guard`). Each named route
opts in to `upload`, `download`, and `delete`. Multipart is opt-in
under `upload.multipart`. A route may override `client`, `bucket`, or
`keyPrefix`.

The client sends a `route` name on every request. Unknown names return
`UNKNOWN_ROUTE`. Upload and multipart init no longer accept `key` —
the server generates it from `upload.object` (or `{keyPrefix}/{uuid}/{name}`).
Follow-up ops send the stored `key` with the same route.

Hooks and UI require `route`: `useUpload({ route: "uploads" })`,
`<UploadButton route="uploads" />`. Upload hooks no longer take
`objectKey`. Augment `DimahS3Routes` so hook `route` values match
`dimahS3({ routes })`.

### Configure a route

```ts
uploads: route({
  upload: {
    fileTypes: ["image/*"],
    maxFileSize: 10 * 1024 * 1024,
  },
  download: true,
  delete: true,
});
```

- All features default **off**. Set `upload: true` (or an options object)
  to enable presign — omitting `upload` no longer opens an unconstrained
  endpoint.
- Prefer **one feature per named route**. Combine upload / download /
  delete only when those callers share the key namespace. Nested or
  identical `keyPrefix` values across routes are rejected at init.
- `fileTypes`, `maxFileSize`, `acl`, `method`, `expiresIn`, and
  `multipart` live on `upload`. Init and complete reuse `upload.guard` /
  `confirmGuard` / `onConfirmed`. Multipart-only hooks are
  `upload.multipart.onInit`, `.guard` (part / list / abort / complete),
  `.onAbort`, and `.onList`.
- `object({ file, request, clientMetadata })` returns
  `{ folder?, key?, metadata?, acl? }`. Keys nest under route
  `keyPrefix` (default: the route name). Default key is
  `{keyPrefix}/{uuid}/{name}`. Confirm / download / delete / multipart
  follow-ups reject keys outside that prefix. `keyPrefix: false` skips
  the follow-up check and generates `{uuid}/{name}`. Client `metadata`
  is not written to S3 unless `object` copies it.
- `upload.object` maps a plain `Error` to 403, same as `guard`.
- `fileTypes` matches the S3 `Content-Type` header and filename, not
  file bytes. Persist size from `onConfirmed` (`contentLength`), not
  the presign body. Without `db()`, download can presign unconfirmed
  keys under `keyPrefix`; `db()` download requires status `active`.
- Standalone `prefix` / `KeyPrefix` and `resolveKey` are removed.
  Resolved routes keep `fileTypes`, `maxFileSize`, `object`, `acl`,
  `method`, and `expiresIn` on `upload` only.

### Breaking changes

- Upload and multipart init no longer accept `key`. `bucket`, `acl`,
  and `expiresIn` are gone from request payloads.
  `allowClientBucket`, `buckets`, `allowClientAcl`, `requireFileSize`,
  `defaultObjectKey`, and `INVALID_BUCKET` / `errors.invalidBucket`
  are removed. Public React `multipartThreshold` / `partSize` are
  removed.
- Upload JSON bodies are strict: leftover client `key` / `bucket` /
  `acl` / `expiresIn` return `VALIDATION_ERROR`.
- `upload.object` extra directory is `folder`, not `prefix` (that name
  collided with route `keyPrefix`).
- `upload.multipart.sessionGuard` is now `upload.multipart.guard`.
  Complete runs that hook (`action: "complete"`) then `confirmGuard`.
- ACL on confirm comes from the upload policy — `resolveObjectAcl` is
  gone.
- `getFileExtension` and `mapStorageObjectRow` are no longer public.
- Disabled features are a discriminated `{ enabled: false }` — hook
  fields exist only when the feature is on. `OpenedRoute<"upload">`
  types `route.upload` as enabled.
- Plugin `init` runs after routes validate, so an empty `routes` map
  throws the route error instead of a plugin message. Read user
  toggles with `isFeatureOn` (it understands resolved
  `{ enabled: false }` objects).

### Keys, TTL, and constraints

- Generated keys take the filename leaf only (`../secret.png` →
  `…/{uuid}/secret.png`) so a crafted name cannot fail `INVALID_KEY`
  or nest extra folders. Stored keys are validated on the wire (no
  `..` segments, S3 part numbers 1–10000, strict query objects).
- Multipart `signPart` requires `partSize` (locked into
  `Content-Length`). When `maxFileSize` is set, signPart lists
  uploaded parts and rejects a part that would exceed the cap.
  Complete sums listed part sizes and aborts the MPU before assembly
  if over. Duplicate complete part numbers are ignored.
  `fileSize` / `partSize` must be integers.
- POST presign rejects bodies over S3's 5 GiB POST limit.
- File constraints are checked at presign, on each multipart part,
  and again after HeadObject (`FILE_TYPE_NOT_ALLOWED`,
  `PAYLOAD_TOO_LARGE`). `FILE_TYPE_NOT_ALLOWED` params are `fileName`
  and optional `contentType`. Blank `contentType` is omitted (browser
  `file.type` is often `""`); the server still defaults to
  `application/octet-stream`.
- TTL is `upload.expiresIn` for upload and multipart part URLs, and
  `download.expiresIn` for download. Each falls back to the protocol
  default (600s) independently. Both are clamped by instance
  `maxExpiresIn`.

### Confirm, catalog, and extras

`GET /routes` (`api.catalog()`) publishes each route's upload
constraints and which features are on. Upload hooks fill `accept` /
`maxFileSize` / checksum from that catalog when you omit them.

Confirm and multipart complete now `DeleteObject` if HeadObject checks
or `onConfirmed` throw, then delete `previousKey` after a successful
replace.

Download can return an inline disposition, a same-origin `GET /file`
proxy, or per-request `download.resolve` values. `deleteMany` deletes
up to 100 keys. Server-side uploads that should still run route policy
use `s3.put`.

`chainHooks` exports from `@dimah-s3/server`. `S3UploadError` and
`fileNameFromKey` are public.

### Database plugin

The `db()` plugin stores a `route` column, lists with cursor /
filters, and exposes `getObject`. Optional `quota` and purge can
abort/delete on S3.

Confirm pending rows only, bind abort / part / complete to the
pending `uploadId`, and list `active` objects by default. Soft-deleted
keys no longer block another scope from reusing that key.

`purgeStalePendingObjects` and `createObjectAccessGuard` take
`client` (same name as `db({ client })`).

### React and UI

- `useObjectUrl` and `@dimah-s3/react/engine` are public.
  Engine options are `FileUploadConfig` / `MultiFileUploadConfig` so
  they do not collide with server `UploadConfig`.
- `useUpload` returns `result`. Multi-file state includes `result`
  per file. `UploadResult` includes verified `contentLength`.
- `useDelete` gains `remove(key)` for a one-shot delete without the
  confirm step. UI download/delete keep the prop name `objectKey`
  because React reserves `key`.
- Upload retry no longer re-presigns after bytes have landed. Cancel
  aborts the in-flight run instead of marking a cancelled batch as
  success. A second `upload()` / `download()` / `confirmDelete()` no
  longer races the previous request. `useFileUpload().reset()` no
  longer fires `onCancel`. Cancel during `beforeUpload` now aborts
  instead of continuing the upload.

### Naming

- `ResolvedRoute` is the normalized named route (was
  `ResolvedRoutePolicy`).
- `RouteFeature` is `upload` | `download` | `delete`. `RouteOperation`
  adds `multipart` (nested under upload). These replace `FeatureName` /
  `FeatureFlag`.
- Guard contexts match the hook names: `UploadGuardContext`,
  `DownloadGuardContext`, `DeleteGuardContext`. `upload.object` uses
  `UploadObjectContext` / `UploadObjectInfo`. Confirm / download /
  delete / multipart session hooks share `StoredObjectContext` once a
  key is assigned.
- `upload.guard` / `onPresigned` / multipart `onInit` expose the
  declared file as `file: { name, size?, type? }` — the same shape as
  `object`. Multipart part URLs use `url` (same as every other
  presign response). Download's response type is
  `DownloadPresignResponse`.

## @dimah-s3/core@1.0.2

### Document `prefix` factories

`prefix` on upload, download, delete, and multipart already accepted an async
factory with `ResolveKeyContext` — the same context as `resolveKey`. Docs,
JSDoc, and the public `@dimah-s3/server` export now make that path obvious.
Use a factory for per-user or per-tenant folders so confirm and download of a
stored key stay idempotent. `resolveKey` still replaces the entire key.

## @dimah-s3/core@1.0.1

### cli templates deps update

## @dimah-s3/core@1.0.0

### Freeze the 1.0 APIs

Server, React, and UI contracts are now the v1 surface. Uploads stay private
unless you set `upload.acl` or `upload.allowClientAcl`. `allowClientBucket`
and `buckets` cannot be combined. Presign lifetime is clamped with
`maxExpiresIn` (7 days by default).

### Server

- Confirm, abort, and multipart list/complete map missing S3 objects or
  uploads to `OBJECT_NOT_FOUND` instead of a generic 500.
- PUT presigns include object metadata (and the `x-amz-meta-*` headers the
  client must send). `requireFileSize` applies to POST as well as PUT, and
  multipart inherits it from upload when omitted.
- Unsigned POST uploads without `fileSize` are capped at 5 GB (the S3 POST
  object limit).
- Multipart complete pages `ListParts` and rejects a missing part with
  `MULTIPART_PART_MISSING`. Abort responses include `bucket`, `key`, and
  `uploadId`.
- `errors.payloadTooLarge()` is in the catalog (`PAYLOAD_TOO_LARGE`, HTTP 413)
  for quota hooks. Prefer `errors.*` over constructing `DimahS3Error` with a
  catalog code as the first argument.
- Plugin hooks can no longer type `prefix` / `resolveKey` — key policy stays
  on your `dimahS3()` config. The `db()` plugin uses `pluginPath` and
  ownership guards on multipart part/list/complete/abort.
- `db()` 404s use `OBJECT_NOT_FOUND`. Confirm/complete will not resurrect a
  soft-deleted row. `GET /db/objects` defaults to 50 items and maxes out at 100.
- `@dimah-s3/server` no longer exports `resolveObjectAcl` from the package
  root, or `coreEndpoints` from `@dimah-s3/server/api`. Use the
  `resolveObjectAcl` config flag; plugin authors keep `createS3Endpoint` and
  `CORE_ENDPOINT_NAMES`.
- Feature flags: `true` or an options object turns a feature on; omit or
  `false` turns it off. There is no `enabled` field on the options object.

### React and UI

The headless hooks keep the same product shape (`useUpload` /
`useMultiUpload` / `useFileUpload` / `useMultiFileUpload`), with a smaller
public surface.

- `useFileUpload` now exposes `fileInfo` instead of separate `fileName` /
  `fileSize` / `fileType` / `previewUrl` fields. Multi-file rows use the same
  `name` / `size` / `type` shape.
- `isPending` is true for the whole in-flight window. `isUploading` still
  means bytes are transferring. Wired UI disables intake on `isPending`.
- `useMultiUpload` `objectKey` is a function of the file only.
- `maxFiles` and `concurrentFiles` live on multi-file config only.
  `uploadOptions` / `getUploadOptions` are on `useFileUpload` as well as
  multi.
- Internal helpers (`useFileIntake`, speed/preview factories, error mappers)
  are no longer exported from `@dimah-s3/react`. Dropzone types stay on
  `useUpload`.
- Upload status covers `finalizing`. Multi-file status can pause. Download
  button accepts `bucket`, lifecycle hooks, and an optional tooltip.
- Dropzone `accept` is the HTML list (`image/*`, `application/pdf`, `.pdf`).
  The native file input gets that string. Type checks go through
  `validateFile` (dropzone `validator` at intake, and again on programmatic
  `upload()`). There is no MIME-map helper and no IANA table.

## @dimah-s3/core@0.8.6

### deps update

## @dimah-s3/core@0.8.5

### Clarify npm discovery copy

Package keywords now include S3-compatible storage terms so the packages
show up for more than a single vendor.

## @dimah-s3/core@0.8.4

### Install registry items from UI source

Namespaced (`@dimah-s3/…`) and GitHub (`dimah-kz/dimah-s3/…`) installs now copy `packages/ui/src` as-is. Import aliases stay `@/` until the shadcn CLI rewrites them for the consuming app.

## @dimah-s3/core@0.8.3

### Fix shadcn registry installs

Installing `@dimah-s3/*` UI items no longer rewrites layout helpers onto the stock Attachment primitive. Upload items ship the reject-toast hook, `@fuma-translate/react` and `react-file-icon` types install automatically, and dimah color tokens are injected into the project CSS.

## @dimah-s3/core@0.8.2

### Fix invalid dropzone `accept` mapping

Bare extensions such as `.pdf` now pair with their IANA media type so the file picker no longer warns that a catch-all MIME type is invalid. Hook `accept` still uses HTML unique file type specifiers (`image/*`, `application/pdf`, `.pdf`). The dropzone conversion helper is no longer a public export.

### Allow in-memory upload transports

Custom `S3Api` objects may set `uploadTransport` to move file bytes without PUT/POST to the presigned URL. Use this for in-memory backends and demos that must not send large files through a serverless function.

## @dimah-s3/core@0.8.1

### Refresh official starters to the current setup

`create` now scaffolds the same file layout as Quickstart / Server / Client / UI
setup (`lib/s3.ts`, `lib/s3-client.ts`, route adapter, `S3Provider` + `Toaster`)
and pins starter `@dimah-s3/*` ranges to the current line, along with updated
Next.js, Hono, and shadcn versions.

## @dimah-s3/core@0.8.0

### Align the consumer API and switch to better-call

Server config uses `client` (`awsS3`) and `bucket` (the default bucket;
client-sent `bucket` is ignored unless `allowClientBucket` or `buckets`).
Enable a feature with `true` or an options object
(`upload: { prefix: "uploads" }`). Multipart is on whenever
upload is, unless you set `multipart: false`. `upload.guard` /
`download.guard` replace `presignGuard`. Disabled features return
`FEATURE_DISABLED` (still HTTP 404). Use `prefix` or `resolveKey` to
own object keys.

`createS3Client()` from `@dimah-s3/react` _is_ the API
(`s3Client.download(key)`), plus `Provider` and `useApi`. Cross-origin apps
pass `baseURL`. `objectKey` is optional. `useDownload({ mode: "fetch" })`
replaces `useFetchDownload`. Hook `error` is a `DimahS3Error`.

Server routes and plugins now use `createS3Endpoint` (better-call) with Zod
schemas. Call `s3.api.download({ query: { key }, headers })` instead of
`s3.api.download(key, { headers })`. Plugin paths are absolute under
`basePath` (`/db/objects`). Client plugins use `getActions($fetch)` and
`pluginPath`. The Next.js adapter also exports `PUT` and `PATCH`.

`DimahS3Error` extends better-call `APIError` with the same
`(status, body)` constructor. HTTP error JSON is `{ message, code?, params? }`.
Detect errors with `isAPIError` / `isDimahS3Error`. The browser client maps
non-OK responses onto `DimahS3Error` and exposes `$ERROR_CODES`.

Plugin-author helpers live on `@dimah-s3/server/plugins`. Starters export
`awsS3` and `s3` from `lib/s3.ts`, plus `lib/s3-client.ts`. See the
[changelog](https://dimah-s3.vercel.app/docs/changelog).

## @dimah-s3/core@0.7.4

### Return the pending row from `upsertPending`

`s3.db.objects.upsertPending()` now returns the written `storage_object` row.
FumaDB 0.6 can return that row from the upsert itself (`forceReturning()`), so
callers no longer need a follow-up `find` after presign or multipart init.

If you implement a custom `StorageObjectStore`, return the pending record from
`upsertPending` instead of `void`.

## @dimah-s3/core@0.7.3

### Align npm discovery metadata

Package keywords, descriptions, and homepage URLs now match how people
search for presigned S3 / R2 uploads. READMEs point coding agents at
llms.txt.

## @dimah-s3/core@0.7.2

### deps update

## @dimah-s3/core@0.7.1

### Fix attachment title shimmer in dark mode

In dark mode, uploading/processing titles use
`dark:shimmer-color-dimah-s3-muted-foreground` so the highlight stays visible on
near-white text. Light mode keeps the stock shimmer formula.

## @dimah-s3/core@0.7.0

### Attachment-based upload status UI

Upload, download, and delete feedback now share Attachment-based status rows
(`FileAttachment` / `StatusAttachment`). Wired components take a single
`status` prop (`true` | `false` | render function) instead of `showStatus` /
`renderStatus`. Dropzone `children` only replace idle chrome.

Dimah-owned UI lives under `components/dimah-s3/` (attachment pieces under
`components/dimah-s3/attachment/`), separate from stock shadcn
`components/ui/` (internal only — not exported from `@dimah-s3/ui`). Shared
helpers stay in `lib/` (`attachment.ts`, `status-slot`). For custom chrome,
add Attachment in your app with `npx shadcn@latest add attachment`.

### Attachment size, orientation, and layout types

`FileAttachment`, `StatusAttachment`, `UploadStatus`, `MultiUploadStatus`, and
`UploadStatusBlock` accept stock Attachment `size` (`default` | `sm` | `xs`)
and `orientation` (`horizontal` | `vertical`). Defaults remain `sm` /
`horizontal`. Wired buttons and dropzones expose `attachmentSize` /
`attachmentOrientation` so they do not clash with Button `size`.

Exported layout types: `AttachmentSize`, `AttachmentOrientation`,
`AttachmentLayoutProps`, `AttachmentLayoutAliases`, and `AttachmentState`.
Removed aliases: `FileAttachmentState`, `StatusAttachmentState`.

### Image thumbnails and file-type icons

Upload state includes MIME type and a managed image `previewUrl` on
`UploadFileInfo` / `MultiUploadFileState`. `FileAttachment` renders
`AttachmentMedia variant="image"` with a progress overlay while uploading,
then the thumbnail when complete. Non-image files use colored
`react-file-icon` glyphs from a curated extension map (aliases and MIME
families cover the rest).

### Rename upload hooks

| Role                            | New                                    | Previous                                       |
| ------------------------------- | -------------------------------------- | ---------------------------------------------- |
| File intake (dropzone / picker) | `useUpload` / `useMultiUpload`         | `useUploadControls` / `useMultiUploadControls` |
| Engine (`upload(file)`)         | `useFileUpload` / `useMultiFileUpload` | `useUpload` / `useMultiUpload`                 |

Matching option and return types follow the same names
(`UseFileUploadOptions`, `UseMultiFileUploadReturn`, …).

### react-dropzone intake API

`useUpload` and `useMultiUpload` are built on react-dropzone. Replace
`inputProps`, `dropHandlers`, and `openFilePicker` with:

- `getRootProps()` / `getInputProps()`
- `open()`
- `isDragActive` / `isDragAccept` / `isDragReject`
- `fileRejections` (soft rejects at intake)

`UploadDropzone` and `UploadButton` already use this API. Dropzones highlight
accept vs reject drag states and toast soft rejections. Each control mounts
only the single- or multi-file hook it needs.

### Zustand-backed hook state

Engine hooks (`useFileUpload`, `useMultiFileUpload`, `useDownload`,
`useFetchDownload`, `useDelete`) keep phase and progress in per-instance
Zustand stores with Immer. Public return shapes are unchanged; store
subscriptions use shallow equality to cut redundant re-renders.

### Prefixed UI color tokens

`@dimah-s3/ui` styles dimah-owned chrome (progress, dropzone accents,
overlays) with `--color-dimah-s3-*` tokens. Importing
`@dimah-s3/ui/styles.css` maps them to your shadcn variables by default
(`--primary`, `--muted`, …). Override `--color-dimah-s3-*` to theme the
library independently. The bridge is also available as
`@dimah-s3/ui/css/shadcn.css`.

## @dimah-s3/core@0.6.3

### Clarify create success message

After scaffolding, the CLI still names the project in the success line, with "Your app" as the fallback when the name is missing.

## @dimah-s3/core@0.6.2

### scipts update and remove changelog from templates

## @dimah-s3/core@0.6.1

### Maintenance patch

No public API changes. Keeps the published `@dimah-s3/*` line aligned with the current monorepo release tooling.

## @dimah-s3/core@0.6.0

### Add Vite and Hono CLI starters

`create` now offers `vite` (React SPA + Hono API) and `hono` (Hono + Vite React) alongside the default Next.js template. Pick a framework interactively or pass `--template vite` / `--template hono`.

### Scaffold Next.js starters under `src/`

Official Next.js templates and examples now keep app code in `src/`. `create` prompts for a `src/` directory (default yes) and accepts `--src` / `--no-src`.

## @dimah-s3/core@0.5.0

### Add `@dimah-s3/cli`

Scaffold official starters with `npx @dimah-s3/cli@latest create my-app`. Templates are bundled into the CLI at publish time.

## @dimah-s3/core@0.4.1

### Fix upload toast progress updates

Upload progress toasts now update in place instead of re-adding on each progress tick, so the loading toast stays stable during uploads.

## @dimah-s3/core@0.4.0

### Add framework adapters for popular servers

Mount `dimahS3().handler` with first-class adapters for Express, Hono, Fastify, Elysia, and SvelteKit (alongside Next.js and Node). Each ships as a subpath export such as `@dimah-s3/server/hono` with no framework peer dependency.

## @dimah-s3/core@0.3.2

### update domain to https://dimah-s3.vercel.app

## @dimah-s3/core@0.3.1

### update deps

## @dimah-s3/core@0.3.0

### Drizzle ORM 1.x peer support

`@dimah-s3/db` now accepts `drizzle-orm` `>=1.0.0-rc.1` alongside `0.44` / `0.45`. Requires FumaDB 0.5+ for the Drizzle adapter.

## @dimah-s3/core@0.2.0

### Use shadcn Base UI toast instead of Sonner

Upload, download, and delete feedback now uses the shadcn Base UI toast.

- **npm:** mount `<Toaster />` from `@dimah-s3/ui` in your root layout.
- **Registry:** install shadcn `toast` and mount `<Toaster />` from `@/components/ui/toast`.

## @dimah-s3/core@0.1.3

### docs update

## @dimah-s3/core@0.1.2

### Verify OIDC publish for all packages

Confirm GitHub Actions trusted publishing works for the full `@dimah-s3/*` line, including `@dimah-s3/db`.

## @dimah-s3/core@0.1.1

### Verify npm trusted publishing (OIDC)

Test patch to confirm GitHub Actions can publish via trusted publishers without `NPM_TOKEN`.

## @dimah-s3/core@0.1.0

### Initial release

First public release of the Dimah S3 presigned upload, download, and delete toolkit (`@dimah-s3/core`, `server`, `react`, `ui`, `db`).
