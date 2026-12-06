## @dimah-s3/react@2.9.0

### Copy files through useObjectList

An `ObjectListSource` can set `copyFile({ item, parent, name })`. `useObjectList` then returns `canCopy` and `copyEntries(entries, parent, { name? })`, which copies the files one at a time, reloads once, and resolves with an `ObjectListCopyResult` of what was copied and what failed. A copy is named after the file's saved name (`fileName`, else `name`) unless `name` says otherwise.

- **`useFormatError`.** Words `FEATURE_DISABLED` with `feature: "copy"` as "Copying is disabled".
- **Translations.** New keys for the copy actions, the dialog, and the toasts.

## @dimah-s3/react@2.8.4

### New descriptions and bundled docs

Each `@dimah-s3/*` package introduces dimah-s3 as the full-stack S3 framework for TypeScript in its npm description, keywords, and README. No API or runtime behavior changes.

- **Bundled docs.** The docs that `@dimah-s3/core` ships in `docs/` have the new Introduction, with "Why I built dimah-s3" and "If you know Better Auth", and a Comparison checked against the current UploadThing, Better Upload, and Uppy docs.
- **Keywords.** Every package carries `dimah-s3`, and the `db()` and `share()` plugins carry `dimah-s3-plugin`, the keyword community plugins use.

## @dimah-s3/react@2.8.1

### Smaller `dist/` JavaScript

The JavaScript in `dist/` no longer carries doc comments. They stay in the `.d.ts` files, where editors show them. License comments and `@__PURE__` annotations stay, so bundlers still tree-shake the same code.

- **Size.** With the shared chunks of the tsdown build, the JavaScript of all seven packages is about a third smaller than in 2.7.0. `@dimah-s3/ui` and `@dimah-s3/server` are about half the size.

## @dimah-s3/react@2.8.0

### Saved file names apart from titles, and Copy link off

An `ObjectList` row can show a title, such as "Site plan", and save the stored file under its own name, `site-plan.pdf`. `share={false}` leaves Copy link out of the file menu while `download` still adds Download to the menu and the preview.

- **`ObjectListFile.fileName`.** `getFile` can return `fileName` beside `name`. Download, Copy link, and the preview dialog save the file under it, and the file's icon and thumbnail read its extension. The row, the dialog's title, and the delete confirmation keep `name`. Without `fileName`, everything uses `name` as before.
- **`fileNameOf(entry)`.** `@dimah-s3/react/engine` returns the name a file entry is saved as: `entry.file.fileName`, else `entry.file.name`.
- **`ObjectPreviewFile.title`.** `ObjectPreviewDialog` shows `title` in its header and file panel and names the preview with it. Download saves `fileName`. `title` defaults to `fileName`.
- **`ObjectList` `share={false}`.** Copy link stays out of the file menu, even with a `useDownload` `download`. The menu and the preview dialog keep Download.
- **`ObjectListEntryMenu` `fileName`.** Inside a list, Download and Copy link default to the entry's `fileName`, else its name. The delete confirmation still shows the entry's name.

### Built with tsdown

The packages bundle their JavaScript with tsdown in place of tsup, which is no longer maintained. Exports and type declarations are unchanged.

- **Shared chunks.** Entry points of one package that use the same code import it from one chunk in `dist/` instead of each bundling a copy. `@dimah-s3/ui` and `@dimah-s3/ui/share`, `@dimah-s3/server` and `@dimah-s3/server/testing`, and `@dimah-s3/share/client` and `@dimah-s3/share/react` now load that code once, so a context or a class from one entry point is the same one in the other.

## @dimah-s3/react@2.7.0

### Preview stored files

`useObjectPreview` tells you how to show one stored file without saving it: an image, a video, audio, a PDF, or text. It signs the inline URL with `useObjectUrl` and reads the start of a text file. [useObjectPreview](https://s3.dimah.dev/docs/react/hooks/object-preview).

- **The server decides.** A file previews only when the route's `inlineTypes` lets it open in the browser. The type the server reports picks the `kind`: `image`, `video`, `audio`, `pdf`, or `text`, else `null`.
- **Nothing wasted.** A `contentType` or file name that rules out a preview, or a kind left out of `kinds`, signs and reads nothing. The URL is the one `useObjectUrl` signs for thumbnails, so an image on screen opens from the browser cache.
- **Text.** One ranged `GET` reads at most `maxTextBytes` (256 KiB by default), decoded with the charset of the response. `text.truncated` says the file goes on. In presign mode this needs `GET` in the bucket's CORS rules.
- **`refresh()`.** Reads a text file again, and signs any other file again, such as one whose video failed after its URL expired.
- **`useObjectUrl`.** Returns `disposition` and `contentType`, as the server signed them.
- **`resolvePreviewKind` and `OBJECT_PREVIEW_KINDS`.** From `@dimah-s3/react/engine`: the kind of a type or file name, without a request.

## @dimah-s3/react@2.3.0

### useFormatError words the share() rules

A link setting that breaks a `share()` rule still fails with `VALIDATION_ERROR`, and its `params` now name the rule, so `useFormatError` says what to change instead of "Invalid request". `ShareLinkDialog` shows it under the form. [Policy](https://s3.dimah.dev/docs/share/api#policy).

- **`params.rule`.** `passwordRequired`, `passwordTooShort` (with `minLength`), `expiryRequired`, `expiryInPast`, or `expiryTooLong` (with `maxExpiresIn`, in seconds). `params.issue` and the message are unchanged. The `VALIDATION_ERROR` entry of `S3ErrorParamsMap` types them.
- **`useFormatError`.** Words each rule, such as "Use at least 8 characters for the password" and "Choose an expiry of at most 7 days", under keys your `translations` can localize, such as `"Use at least {minLength} characters for the password(API error)"`. A `VALIDATION_ERROR` without a rule still reads "Invalid request".

## @dimah-s3/react@2.2.0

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

## @dimah-s3/react@2.0.0

### Accept labels in linear time

`formatAcceptLabels` from `@dimah-s3/react/engine`, and `useFormatAcceptLabels`, cut a MIME type's `+suffix` without a regular expression, so an `accept` token with a long run of `+` no longer takes quadratic time. The labels do not change.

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

### Per-key hook state, a per-file upload queue, and a React-free engine

Every hook keeps its state per key. `useDelete`, `useDownload`, and `useFetchDownload` expose `operations`, `get(key)`, and `pendingKeys`, and a second call for a key that is already running joins that call instead of sending another request. Every action returns an outcome or a result object, so you can `await` it instead of reading state.

- **Upload queue.** `useUpload` uploads each file on its own. `cancel(id)` cancels one file, `append: true` adds new files instead of replacing the queue, and an invalid file no longer stops the rest of the batch. Multipart parts go through a worker pool that follows the server's layout, and each part is hashed as a stream.
- **`useFetchDownload`** is the fetch-to-blob download, split out of `useDownload`. `useDownload` hands the URL to the browser.
- **`getDropTargetProps`** turns any element into a drop target without making it a click-to-open dropzone, for folder rows and list frames.
- **`@dimah-s3/react/engine`** holds the plain functions: `uploadFile`, `uploadAbortReason`, `getUploadAbortKind`, `multipartResumeKey`, `mergeUploadRequest`, `DEFAULT_MULTIPART_THRESHOLD`, `createLocalStorageUploadStore`, `createMemoryUploadStore`, `defineApi`, `memoryObjectSource`, `readObjectListLevel`, `objectListEntryKey`, `objectKeyOf`, `loadRouteCatalog`, `resolveRouteUploadPolicy`, `mergeRouteUploadPolicy`, `formatFileSize`, `formatAcceptLabels`, `truncateFileName`, and `toTimestamp`. It has no `"use client"` directive and no React import, so it works in shared and server modules. `formatFileSize` and `truncateFileName` moved here from `@dimah-s3/core`.
- **Retry a failed upload.** `useUpload` gains `retry(id?)`: it sends the failed file `id` again, or every failed file. A retried file keeps its place and `id` and goes back to `queued`, with the call options it was first sent with, so it lands in the same folder. It is validated again, `beforeUpload` and `onUploadStart` run again, and a retry never replaces the queue. It resolves like `handleFiles`. With an `uploadStore`, a multipart upload that failed on a retryable error resumes from the parts S3 already has.
- **Accept labels.** `useFormatAcceptLabels()` returns the labels for `accept` tokens with translated group labels (`"Images(file type group)"`, `"Videos(file type group)"`, …), and `formatAcceptLabels(accept, { groups })` takes your own. Long and prefixed MIME types read as their file type (`DOCX`, `SVG`, `TAR`), and the result keeps the order of `accept`.
- **`mergeUploadRequest(base, override)`** combines two request objects the way a call's `uploadOptions` go over the hook's: `override` fields win, and `clientMetadata` merges key by key.
- `UseUploadOptions.accept` takes a readonly array, so an `as const` list type-checks.
- **Object lists.** `ObjectListUsageData` gains `maxBytes` and `maxFiles`. A source may provide `uploadOptions(parent)` and `createFolder({ parent, name })`, and `useObjectList` returns both. `parent` is a folder id, and `null` is the root. `memoryObjectSource({ limits })` reports limits with usage.
- **`useObjectUrl`** returns `expiresAt` and `objectKey`, refreshes the URL before it expires, and shares one cache per `S3Api`. When a background refresh fails, the URL stays while it still works and `error` is set; a transient failure (408, 429, or 5xx) is retried with backoff until the URL expires.
- **`useUpload({ disabled })`** makes `open()` a no-op, and the return gains a `disabled` field. `handleFiles` still uploads what it is given.
- **Without `append`.** A call that is blocked, rejected, or fails before uploading no longer cancels running uploads, and a new call cancels older calls that are still preparing.
- **Upload names.** The engine fits `name` (from `fileName` or `file.name`) to the 255-byte wire rule with `fitFileName` before presign and multipart init, so a long or odd name uploads under a shortened name instead of failing with `VALIDATION_ERROR`.
- **Uploads and resume.** The browser transport raises `CHECKSUM_MISMATCH` when S3 rejects a checksummed PUT or part (`BadDigest` or `XAmzContentChecksumMismatch`); a custom `UploadTransport` should do the same. With an `uploadStore`, a multipart failure that retrying cannot fix aborts the server upload and deletes the record; only retryable errors, `pause()`, and `detach()` keep it.
- **`useFetchDownload`** reports progress at most every 100 ms, ignores `content-length` and `fileSize` for an encoded body, and never reports more than 100 percent. A failure while reading the body becomes `NETWORK_ERROR`.
- **`removeMany`** reports results under the keys you passed, even when the server normalizes them, and never leaves an operation stuck in `deleting`. A key is never trimmed to match an answer, so a key with whitespace around it fails as `KEY_INVALID` under the key you passed.
- The unused runtime dependency `immer` is dropped.

- **New error copy.** `useFormatError` words `OBJECT_EXISTS`, `FOLDER_EXISTS`, and `FEATURE_DISABLED` with `feature: "proxy"`, and still reads a raw better-call error by rebuilding it first. `CONFLICT`, which now means a concurrent change won, reads "Another change happened at the same time. Try again." in place of "Conflict"; rename that key in your translations.

### Breaking changes

- **Entries and peers.**
  - Nothing from `@dimah-s3/core` is re-exported. Install `@dimah-s3/core` and import `APIError`, `S3_ERROR_CODES`, `isS3ErrorCode`, `validateFile`, `S3Api`, and the other protocol names from it.
  - Plain functions moved to `@dimah-s3/react/engine` (list above). `uploadFiles`, `FileItem`, `FileItemStatus`, `MultiUploadCallbacks`, and `UploadEngineCallbacks` are removed.
  - The root entry holds hooks, `S3Provider`, `useS3Api`, `createS3Client`, the `useFormat*` hooks, and types. Its `dist/index.js` starts with `"use client"`.
  - The React peer is now `react >=19.2`, the version `@fuma-translate/react` needs. `@fuma-translate/react` is a peer dependency only; install it next to `@dimah-s3/react`.
  - `formatFileSize`, `truncateFileName`, `FileSizeUnit`, and `FormatFileSizeOptions` come from `@dimah-s3/react/engine`, not `@dimah-s3/core`.
- **`useDelete`.**
  - State is per key: `operations`, `get(key)`, `pendingKeys`, and `isPending`.
  - The confirm slot moved to the ui `Delete` component. `requestDelete`, `confirmDelete`, `cancelDelete`, and `isConfirming` are removed.
  - `remove(key)` returns an outcome. `removeMany(items)` takes any number of keys, sends them in chunks of `DELETE_MANY_MAX_KEYS`, and returns `{ deleted, failed: { key, error }[], blocked }`.
  - Callbacks are `onSuccess(data, key)`, `onError(error, key)`, and `onSettled(result)`. `data` is `DeleteData`, `{ key, bucket? }`; `bucket` is set by `remove` only. A delete outcome never has status `aborted`.
  - `reset()` no longer cancels a delete that is in flight.
- **Downloads.**
  - `useDownload({ mode: "fetch" })` is now `useFetchDownload()`. `isFetchDownload` is removed; narrow on `.kind`.
  - `onInitiated` is now `onSuccess`, and `onCancel` is removed: a cancelled call settles with an `aborted` outcome.
  - `download(key, { fileName })` returns an outcome. `presign(key, { fileName, expiresIn })` returns one too and runs `beforeDownload`.
  - Keys run in parallel, and a repeated key joins the running call.
- **Uploads.**
  - `files[].status` is now `phase`. `isUploading` is removed; use `isPending`.
  - `UseUploadReturn` gains the required fields `disabled` and `retry`. Stubs that build a full return must add `disabled: false` and a `retry` function.
  - `handleFiles(files, { uploadOptions, maxFiles })` resolves `{ uploaded, failed, rejected, blocked, aborted }`. Call `uploadOptions` merge over the hook's, and `clientMetadata` merges key by key.
  - Callbacks run per file: `onSuccess(result, file)`, `onError(error, file)`, and `onProgress(progress, file)`, plus `onSettled(result)` once per call, even when every file was rejected. `onFileSuccess`, `onFileError`, `onFileProgress`, and `onCancel` are removed.
  - `getUploadOptions` is merged into `uploadOptions`, which can be a function of the file.
  - The `checksum` options and `multipartPartSize` are removed: the server's route catalog decides. `uploadStore: false` is removed.
  - Unmount detaches resumable uploads and cancels the rest. 1.x resume records are ignored.
  - `UploadResult` uses `name`, `size`, and `type`. `StoredUpload` uses `fileSize` and stores the upload ticket.
- **Errors.**
  - `S3UploadError` is removed. Every error is an `APIError` with a catalog code.
  - An aborted upload rejects with an `AbortError` `DOMException`. Use `getUploadAbortKind` from `@dimah-s3/react/engine` to tell cancel from detach.
  - `FileRejection.errors` is `APIError[]`. `useFormatValidateFileError` is removed; use `useFormatError`.
  - `formatEta` is now the hook `useFormatEta`. `UploadProgress` and `FetchDownloadProgress` are now `TransferProgress`.
- **`useObjectUrl`.** `expiresIn` on the return is replaced by `expiresAt`, an absolute timestamp in milliseconds, or `null` for proxy URLs. A URL with a short lifetime refreshes at half of it.
- **Engine.** `uploadFile(api, file, { route, policy, ... })` takes one options object. `UploadTransport` receives `TransferProgress`.
- **Removed types.**
  - `UseNavigateDownloadOptions` and `UseNavigateDownloadReturn` are now `UseDownloadOptions` and `UseDownloadReturn`.
  - `UseDeleteState`, `UseFetchDownloadState`, `DeleteHooks`, `DownloadHooks`, `FetchDownloadHooks`, `UploadHooks`, `DeletePhase`, `DownloadPhase`, and `FetchDownloadPhase` are removed. Per-key state is `DeleteOperation`, `DownloadOperation`, and `FetchDownloadOperation`, and actions return `DeleteOutcome`, `DownloadOutcome`, and `FetchDownloadOutcome`.
  - `FileUploadConfig` is removed. Use `UseUploadOptions` for the hook and `UploadFileOptions` for `uploadFile`.
- **Translations.** Many UI string keys changed. `satisfies Partial<Translations>` flags the keys that no longer exist.
- **Translations.** New keys: "A file with this name already exists", "A folder with this name already exists", and "Streaming downloads are disabled" (note `API error`); "Images", "Videos", "Audio", "Text files", and "Fonts" (note `file type group`); and for the ui retry actions "Retry {name}" (`attachment action`), "Retry failed uploads" (`upload control`), and "Retry" (`toast action`).
- **`formatAcceptLabels`.** `audio/*` is now `Audio` (was `Audios`), `text/*` is `Text files` (was `Texts`), another group reads like `Model files` for `model/*`, and `*` or `*/*` has no label. A MIME type's label drops `x-`, `vnd.`, and a `+suffix`, and known office and archive types read as their extension (`DOCX`, `ZIP`).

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

### Folder ids in db()

`@dimah-s3/db` schema `2.3.0` addresses a folder by id. An object stores `folderId`. Renaming or moving a folder updates that folder and the cached paths under it. Create the schema on a new database. A `1.x` database and a `2.0.0` beta database are not upgraded. Details are in each package changelog and in [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade).

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `folder` on a `db()` object is `folderId`, and uploads send `clientMetadata.folderId` for a folder that already exists.

### Breadcrumb from the list page

When the first page of `useObjectList` includes `trail`, the hook shows those folder names. A source that omits `trail` keeps the trail built while navigating. `dbObjectSource` sends the trail, so a deep link opens with the real names.

### Docs at s3.dimah.dev

Package homepages, the CLI link, and scaffolded registry entries use https://s3.dimah.dev. 1.x docs are at https://v1.s3.dimah.dev.

### Rename a listed file or folder

`useObjectList` renames through the source. `renameFile({ item, name })` and `renameFolder({ folder, name })` turn on `list.renameFile(item, name)` and `list.renameFolder(folder, name)`. Return the updated row and the list shows it. Leave the return out and the list reloads. A sort on `name`, or a search, reloads either way. An unchanged name does not call the source.

### List entries stay put between renders

`useObjectList` keeps each entry object while its item or folder is the same object, so `entries`, and the selection maps built from them, keep their identity when a component renders again. An inline source no longer rebuilds them on every render.

### Breaking changes

- **Keep `getId` and `getFile` pure.** They run once per item object. A `getFile` that reads other state shows the old value until the item changes: replace the item with `setItems`, or reload.

### Per-call append, and list state that follows the rows

An upload call can choose to append or replace, the object-list hooks keep their state in step with the rows on screen, and the formatter and type names line up with the rest of the API.

- **`handleFiles(files, { append })`** overrides the hook's `append` for one call: `true` adds the files and leaves the files in flight alone, `false` replaces the queue. `UploadCallOptions` gains `append`.
- **Selection follows the rows.** Without `persist`, `useObjectListSelection` drops an entry that a reload or search no longer returns, so it does not come back selected when it shows again.
- **Search resets with the folder.** A controlled `parent` that changes from outside, such as on browser back, clears the search the way `openFolder` does, and the old search never loads in the new folder.
- **`createFolder` reloads under a name sort or a search**, as a rename does, so the new folder shows where the source puts it.
- **Engine types.** `@dimah-s3/react/engine` exports the types its functions take and return: `UploadRequestOptions`, `UploadEnginePhase`, `UploadResult`, `TransferProgress`, `ObjectListSource`, `ObjectListFile`, `ObjectListFolder`, `ObjectListPage`, `ObjectListQuery`, `ObjectListQueryInput`, `ObjectListSort`, and `ObjectListUsageData`.
- **Named option types.** `FetchDownloadOptions` types `useFetchDownload().download(key, options)`, and `DeleteOptions` types `useDelete().remove(key, options)`.

### Breaking changes

- **Rename `useFormatDimahError` to `useFormatError`.** It works the same, and its name now matches the other `useFormat*` hooks.
- **Rename the `ObjectListUsage` type to `ObjectListUsageData`.** The old name clashed with the `ObjectListUsage` component from `@dimah-s3/ui`.
- **`useDownload` drops `presignMany`** and the `PresignManyResult` type. Call `presign(key)` for each key, or use `useObjectUrl` for previews, which caches and refreshes each URL.
- **`@dimah-s3/react/engine` drops `formatSpeed` and `formatUploadProgress`.** Use `useFormatSpeed()` and `useFormatFileSize()`, which follow the `S3Provider` locale and translations.

### Upload limits across calls

`useUploadLimit` caps the files one `useUpload` takes in across its calls, and `retry` takes several ids at once.

- **`useUploadLimit(upload, { available, counted })`** caps every call of the hook while the calling component is mounted: `handleFiles`, `open`, drops, pastes, and `retry`, wherever they come from. A call holds its slots from the moment it starts, so two quick calls never take the same ones. The hook rejects the files past the limit with `TOO_MANY_FILES`, and a retry sends only the failed files that fit. It returns the files that still fit, counting calls still preparing. The `UploadLimit` type names its argument.
- **`retry(ids)`** takes one id or several. Failed files that came from one call go again as one call, so `beforeUpload`, `onUploadStart`, and `onSettled` run once for them.

### Breaking changes

- **Accept an array in a `retry` stub.** `UseUploadReturn["retry"]` now takes `string | readonly string[]`, so a test stub that implements `retry(id?: string)` must take `ids?: string | readonly string[]`.

### Search reaches every folder

A search in the file list finds files in the open folder and every folder below it, or everywhere, and each result says where it lives. Search matches the same way in the database, in memory, and in the highlight: case, accents, and look-alike letters do not count. `@dimah-s3/db` moves to schema `2.3.0`, which you create on a new database. Each package changelog lists its own changes, and [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade) covers the schema.

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `dbObjectSource` sends `recursive` to `GET /db/objects`, which an older `@dimah-s3/db` rejects.
- **Review `authorize` rules that allow some folders and deny others.** A search now lists every folder below the open one with `recursive: true`. See the `@dimah-s3/db` changelog.

### Search scope and result locations in useObjectList

`useObjectList` can search the open folder and the folders below it, or everywhere, and keeps where each result lives.

- **`searchScope`.** `"folder"` (the default) looks in the open folder and every folder below it, `"all"` everywhere. Control it with `searchScope` / `onSearchScopeChange`, or start with `defaultSearchScope`. The query receives it, and changing it reloads only while something is searched. A source lists the scopes it understands in `searchScopes`.
- **`location`.** A folder or file of a search can carry `location`, the folders from the root down to the one that holds it. Entries copy it, and `openFolder` on a folder with a `location` opens its whole path.
- **`total`.** A first page can send `total`, the files that match across every page. The hook returns it while searching.
- **New on the return:** `isSearching`, `searchScope`, `setSearchScope`, `searchScopes`, and `total`.
- **`memoryObjectSource`** with `getFolder` searches below the open folder or every record, returns the matching folders with their `location`, sends `total`, and adds each record's `location` to `getFile`. It matches with `matchesSearchText` from `@dimah-s3/core`, so look-alike letters and Persian digits match too.

### Breaking changes

- **`ObjectListQueryInput` has `searchScope`.** Pass it when you call a source's `query` yourself.
- **`memoryObjectSource` searches below the open folder.** A search used to match the open folder only. To keep that, write your own `query` over `readObjectListLevel`.

### Types resolve under NodeNext

The declaration files of `@dimah-s3/core`, `@dimah-s3/server`, `@dimah-s3/react`, and `@dimah-s3/db` import each other by their `.js` paths. A project with `moduleResolution` set to `NodeNext` or `Node16` gets the same types as one on `Bundler`.

- **`export *` names resolve.** Importing `buildObjectKey` or another re-exported helper from `@dimah-s3/core` no longer fails with `TS2305`.
- **Values keep their types.** `dimahS3`, `route`, `useUpload`, `db`, and the other re-exported values are no longer `any`. Code that passed `tsc` only because they were `any` now reports its type errors.
- **`skipLibCheck: false` passes.** `tsc` no longer reports `TS2834` or `TS2835` inside these packages.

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

### Retries that keep the upload, and names that match the server

Uploads recover from a failing gateway or server hook instead of starting over, and the hooks use the same words as the server and the engine.

- **Retries follow the server.** A request is sent again after a network error, an S3 `5xx`, `408`, or `429`, and any API response with `5xx`, `408`, or `429`, which includes `INTERNAL_ERROR` from a gateway or from a server hook that failed. Confirm and multipart complete are retried, and with an `uploadStore` a multipart upload that fails this way stays stored and resumes. `HOOK_FAILED` is never retried. `useObjectUrl` follows the same rule.
- **Uploads work on plain-HTTP origins.** File ids no longer come from `crypto.randomUUID`, which a phone on `http://192.168.…` does not have.
- **`handleFiles` reports rejected files.** `UploadBatchResult` gains `rejected`: the files a call refused for their type, size, or count, with their errors.
- **`cancel(ids)` and `reset(ids)`** take one id or several. `reset(ids)` removes only those settled files and keeps the rejections.
- **`retry()` keeps calls apart.** Failed files of separate calls go again as separate calls, also when the calls shared one options object.
- **`useDelete` callbacks are current.** `onSuccess`, `onError`, and `onSettled` run from the newest render, as in the other hooks.
- **Types.** `UploadCallInput`, `UploadRootProps`, and `UploadInputProps` are exported, and `onError` may return a promise in every hook.

### Breaking changes

- **`@dimah-s3/core` is a peer dependency.** Install it at the same version as `@dimah-s3/react`.
- **`uploadOptions.metadata` is `uploadOptions.clientMetadata`**, the name the server hooks use. `UploadResult.metadata` is still the object's S3 user metadata.
- **`queue` is `append`** on `useUpload` and on a `handleFiles` call.
- **`useApi` is `useS3Api`.** The bound `s3Client.useApi()` keeps its name.
- **Download hooks: `mode` is `kind`.** `useDownload().kind` is `"navigate"` and `useFetchDownload().kind` is `"fetch"`. A download result still has `mode`, which is `"presign"` or `"proxy"`.
- **`useFetchDownload`.** The `disposition` option is removed, since the bytes are always saved, and `FetchDownloadResult.size` is `fileSize`.
- **Object lists.** The source's `getKey` is `getId`, and `removeItems` takes those ids.
- **Upload stores.** `createMemoryStore` is `createMemoryUploadStore`, and `createLocalStorageStore` is `createLocalStorageUploadStore`.
- **`retry.baseDelay` is `retry.baseDelayMs`.**
- **`onPartUpload`** receives `{ partNumber, partCount }`: `totalParts` is `partCount`.
- **`DropzoneRootProps` and `DropzoneInputProps`** are `UploadRootProps` and `UploadInputProps`.
- **File ids are not UUIDs.** `UploadFileState.id` is an opaque string. Do not parse it.
- **`UNKNOWN_ROUTE` is `ROUTE_NOT_FOUND`.**
- **Browsers from Baseline 2024.** The hooks use `Promise.withResolvers` and `AbortSignal.any`: Chrome 119, Firefox 124, Safari 17.4, or newer.

### Folder rows show what they hold

A folder row shows how many files it holds and how large it is, on the same line a file uses for its size and date.

- **The whole folder.** The count and the bytes include that folder and every folder below it. An empty folder is `0`. `memoryObjectSource` measures the records it holds. `GET /db/objects` sends `size` and `objectCount` on each folder of the page. The list's `usage` stays the whole scope.
- **`db.objects.usage(scope)`.** Still sums the scope. Pass `{ folderId, recursive: true }` to sum one folder yourself.
- **`ObjectListFolder`.** `size` and `objectCount` are optional. Leave them out when a source does not know, and the line stays empty.
- **Your own second line.** `renderDescription` still replaces it.

### Move entries and delete folders with useObjectList

A source can move files and folders and delete folders, and `useObjectList` runs those actions on the loaded rows. `uploadOptions` can wait for work such as creating a folder.

- **`moveFile` and `moveFolder` on the source.** Each takes the entry and the destination `parent` (`null` is the root). The object key stays as you store it.
- **`list.moveEntries(entries, parent)`.** Moves through the source one entry at a time, drops the moved rows, and reloads once. It never rejects and resolves with `ObjectListMoveResult`: `moved`, and `failed` with each `APIError`. Entries already in `parent` are left alone, and a folder moved into itself fails with `FOLDER_INVALID`. Set when the source has `moveFile` or `moveFolder`.
- **`list.canMove(entry)`.** Whether the source can move that entry. Pass `"file"` or `"folder"` to ask about a kind.
- **`listFolderKeys` and `deleteFolder` on the source.** `listFolderKeys({ folder, signal })` returns the object keys in a folder and every folder below it. `deleteFolder({ folder })` removes the folder and the folders below it once their files are gone. The list returns both: `list.deleteFolder(folder)` drops the folder row, and opens the folder that held it when it was open.
- **`list.listFolders(parent)`.** The folders inside any folder, from the source's first page there, for a folder picker.
- **`list.createFolder(name, { parent })`.** Creates the folder in another folder. Only a folder created in the open one joins the loaded rows.
- **`memoryObjectSource` names folder keys.** With `getFolder`, it returns `listFolderKeys`.
- **Folders join the selection.** `useObjectListSelection` selects files, and folders too when the list can delete or move them. Pass `isSelectable` to choose yourself.
- **`uploadOptions` may return a promise.** A function in `uploadOptions` runs as each file starts. The file stays `preparing` until the promise settles, and cancelling it stops the wait.

### Breaking changes

- **Match the code of an `APIError` that `uploadOptions` throws.** The file fails with that error. Any other throw or rejection still fails it with `HOOK_FAILED`.

### Word plugin error codes

- **`formatError` on `S3Provider`.** Your message for an API error (`S3ErrorFormatter`). `useFormatError` and every UI toast ask it first, for plugin codes and catalog codes alike, and `undefined` keeps the built-in message. Without it, a plugin's code shows the English message the server sent.

### A plugin SDK for third-party plugins

Plugins get resolved routes, in-process calls behind the guards, their own error codes, a client typed by the server, and a test kit. Each package changelog lists its own changes. The [Plugins](https://s3.dimah.dev/docs/server/plugins) guide builds one end to end, and [Testing](https://s3.dimah.dev/docs/server/testing) covers `@dimah-s3/server/testing`. The [upgrade guide](https://s3.dimah.dev/docs/migration-2-0#update-plugins) lists what a plugin written for an earlier beta changes.

### Hook results keep their identity

The objects that `useUpload`, `useDownload`, `useFetchDownload`, `useDelete`, `useObjectUrl`, `useObjectList`, `useObjectListSelection`, and `useRouteUploadPolicy` return stay the same object until a value in them changes, so they can go in effect dependencies and context values.

- **`upload.policy`** stays the same object while the route policy is the same, also when `accept` is a new array on every render.
- **`upload.getRootProps`, `getInputProps`, and `getDropTargetProps`** keep their identity while the policy and the hook options do.
- **`useObjectList`** keeps its result while the source functions you pass keep theirs.

### Pause and resume uploads

`useUpload` pauses files and resumes them where they stopped. A multipart upload continues from the parts S3 already has, with or without an `uploadStore`, while the page stays open.

- **`upload.pause(ids?)`.** Stops one file, several, or every file, including the files of a call still preparing. A paused file stays in the queue with its progress, as phase `"paused"`, and frees its upload slot. A file that is `"finalizing"` finishes instead.
- **`upload.resume(ids?)`.** Queues paused files again. A multipart upload continues from its uploaded parts; a single-shot upload starts over. The request options resolved before the pause are sent again, so an `uploadOptions` function does not run twice.
- **A paused file has not ended.** The `handleFiles` promise, `onSuccess`, `onError`, and `onSettled` wait until it is resumed and finishes, or is cancelled.
- **Without an `uploadStore`.** The hook keeps the multipart session of a paused file for the page session. A cancel, a failure, `detach()`, or an unmount aborts it, as before.
- **`reset()` keeps paused files.** It removes only files that uploaded or failed. `cancel()` removes a paused file and aborts its multipart upload; `detach()` and an unmount remove it and keep its record in an `uploadStore`.

### Breaking changes

- **Handle `"paused"` in `UploadFilePhase` and `UploadPhase`.** A file is `"paused"` between `pause` and `resume`. The queue is `"paused"` while a file is paused and none is in flight; `isPending` is then `false`. A `switch` that lists every phase needs the new case.

## @dimah-s3/react@2.0.0-beta.14 (beta)

### Move entries and delete folders with useObjectList

A source can move files and folders and delete folders, and `useObjectList` runs those actions on the loaded rows. `uploadOptions` can wait for work such as creating a folder.

- **`moveFile` and `moveFolder` on the source.** Each takes the entry and the destination `parent` (`null` is the root). The object key stays as you store it.
- **`list.moveEntries(entries, parent)`.** Moves through the source one entry at a time, drops the moved rows, and reloads once. It never rejects and resolves with `ObjectListMoveResult`: `moved`, and `failed` with each `APIError`. Entries already in `parent` are left alone, and a folder moved into itself fails with `FOLDER_INVALID`. Set when the source has `moveFile` or `moveFolder`.
- **`list.canMove(entry)`.** Whether the source can move that entry. Pass `"file"` or `"folder"` to ask about a kind.
- **`listFolderKeys` and `deleteFolder` on the source.** `listFolderKeys({ folder, signal })` returns the object keys in a folder and every folder below it. `deleteFolder({ folder })` removes the folder and the folders below it once their files are gone. The list returns both: `list.deleteFolder(folder)` drops the folder row, and opens the folder that held it when it was open.
- **`list.listFolders(parent)`.** The folders inside any folder, from the source's first page there, for a folder picker.
- **`list.createFolder(name, { parent })`.** Creates the folder in another folder. Only a folder created in the open one joins the loaded rows.
- **`memoryObjectSource` names folder keys.** With `getFolder`, it returns `listFolderKeys`.
- **Folders join the selection.** `useObjectListSelection` selects files, and folders too when the list can delete or move them. Pass `isSelectable` to choose yourself.
- **`uploadOptions` may return a promise.** A function in `uploadOptions` runs as each file starts. The file stays `preparing` until the promise settles, and cancelling it stops the wait.

### Breaking changes

- **Match the code of an `APIError` that `uploadOptions` throws.** The file fails with that error. Any other throw or rejection still fails it with `HOOK_FAILED`.

### Word plugin error codes

- **`formatError` on `S3Provider`.** Your message for an API error (`S3ErrorFormatter`). `useFormatError` and every UI toast ask it first, for plugin codes and catalog codes alike, and `undefined` keeps the built-in message. Without it, a plugin's code shows the English message the server sent.

### A plugin SDK for third-party plugins

Plugins get resolved routes, in-process calls behind the guards, their own error codes, a client typed by the server, and a test kit. Each package changelog lists its own changes. The [Plugins](https://s3.dimah.dev/docs/server/plugins) guide builds one end to end, and [Testing](https://s3.dimah.dev/docs/server/testing) covers `@dimah-s3/server/testing`. The [upgrade guide](https://s3.dimah.dev/docs/migration-2-0#update-plugins) lists what a plugin written for an earlier beta changes.

### Hook results keep their identity

The objects that `useUpload`, `useDownload`, `useFetchDownload`, `useDelete`, `useObjectUrl`, `useObjectList`, `useObjectListSelection`, and `useRouteUploadPolicy` return stay the same object until a value in them changes, so they can go in effect dependencies and context values.

- **`upload.policy`** stays the same object while the route policy is the same, also when `accept` is a new array on every render.
- **`upload.getRootProps`, `getInputProps`, and `getDropTargetProps`** keep their identity while the policy and the hook options do.
- **`useObjectList`** keeps its result while the source functions you pass keep theirs.

### Pause and resume uploads

`useUpload` pauses files and resumes them where they stopped. A multipart upload continues from the parts S3 already has, with or without an `uploadStore`, while the page stays open.

- **`upload.pause(ids?)`.** Stops one file, several, or every file, including the files of a call still preparing. A paused file stays in the queue with its progress, as phase `"paused"`, and frees its upload slot. A file that is `"finalizing"` finishes instead.
- **`upload.resume(ids?)`.** Queues paused files again. A multipart upload continues from its uploaded parts; a single-shot upload starts over. The request options resolved before the pause are sent again, so an `uploadOptions` function does not run twice.
- **A paused file has not ended.** The `handleFiles` promise, `onSuccess`, `onError`, and `onSettled` wait until it is resumed and finishes, or is cancelled.
- **Without an `uploadStore`.** The hook keeps the multipart session of a paused file for the page session. A cancel, a failure, `detach()`, or an unmount aborts it, as before.
- **`reset()` keeps paused files.** It removes only files that uploaded or failed. `cancel()` removes a paused file and aborts its multipart upload; `detach()` and an unmount remove it and keep its record in an `uploadStore`.

### Breaking changes

- **Handle `"paused"` in `UploadFilePhase` and `UploadPhase`.** A file is `"paused"` between `pause` and `resume`. The queue is `"paused"` while a file is paused and none is in flight; `isPending` is then `false`. A `switch` that lists every phase needs the new case.

## @dimah-s3/react@2.0.0-beta.13 (beta)

### Folder rows show what they hold

A folder row shows how many files it holds and how large it is, on the same line a file uses for its size and date.

- **The whole folder.** The count and the bytes include that folder and every folder below it. An empty folder is `0`. `memoryObjectSource` measures the records it holds. `GET /db/objects` sends `size` and `objectCount` on each folder of the page. The list's `usage` stays the whole scope.
- **`db.objects.usage(scope)`.** Still sums the scope. Pass `{ folderId, recursive: true }` to sum one folder yourself.
- **`ObjectListFolder`.** `size` and `objectCount` are optional. Leave them out when a source does not know, and the line stays empty.
- **Your own second line.** `renderDescription` still replaces it.

## @dimah-s3/react@2.0.0-beta.12 (beta)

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

### Retries that keep the upload, and names that match the server

Uploads recover from a failing gateway or server hook instead of starting over, and the hooks use the same words as the server and the engine.

- **Retries follow the server.** A request is sent again after a network error, an S3 `5xx`, `408`, or `429`, and any API response with `5xx`, `408`, or `429`, which includes `INTERNAL_ERROR` from a gateway or from a server hook that failed. Confirm and multipart complete are retried, and with an `uploadStore` a multipart upload that fails this way stays stored and resumes. `HOOK_FAILED` is never retried. `useObjectUrl` follows the same rule.
- **Uploads work on plain-HTTP origins.** File ids no longer come from `crypto.randomUUID`, which a phone on `http://192.168.…` does not have.
- **`handleFiles` reports rejected files.** `UploadBatchResult` gains `rejected`: the files a call refused for their type, size, or count, with their errors.
- **`cancel(ids)` and `reset(ids)`** take one id or several. `reset(ids)` removes only those settled files and keeps the rejections.
- **`retry()` keeps calls apart.** Failed files of separate calls go again as separate calls, also when the calls shared one options object.
- **`useDelete` callbacks are current.** `onSuccess`, `onError`, and `onSettled` run from the newest render, as in the other hooks.
- **Types.** `UploadCallInput`, `UploadRootProps`, and `UploadInputProps` are exported, and `onError` may return a promise in every hook.

### Breaking changes

- **`@dimah-s3/core` is a peer dependency.** Install it at the same version as `@dimah-s3/react`.
- **`uploadOptions.metadata` is `uploadOptions.clientMetadata`**, the name the server hooks use. `UploadResult.metadata` is still the object's S3 user metadata.
- **`queue` is `append`** on `useUpload` and on a `handleFiles` call.
- **`useApi` is `useS3Api`.** The bound `s3Client.useApi()` keeps its name.
- **Download hooks: `mode` is `kind`.** `useDownload().kind` is `"navigate"` and `useFetchDownload().kind` is `"fetch"`. A download result still has `mode`, which is `"presign"` or `"proxy"`.
- **`useFetchDownload`.** The `disposition` option is removed, since the bytes are always saved, and `FetchDownloadResult.size` is `fileSize`.
- **Object lists.** The source's `getKey` is `getId`, and `removeItems` takes those ids.
- **Upload stores.** `createMemoryStore` is `createMemoryUploadStore`, and `createLocalStorageStore` is `createLocalStorageUploadStore`.
- **`retry.baseDelay` is `retry.baseDelayMs`.**
- **`onPartUpload`** receives `{ partNumber, partCount }`: `totalParts` is `partCount`.
- **`DropzoneRootProps` and `DropzoneInputProps`** are `UploadRootProps` and `UploadInputProps`.
- **File ids are not UUIDs.** `UploadFileState.id` is an opaque string. Do not parse it.
- **`UNKNOWN_ROUTE` is `ROUTE_NOT_FOUND`.**
- **Browsers from Baseline 2024.** The hooks use `Promise.withResolvers` and `AbortSignal.any`: Chrome 119, Firefox 124, Safari 17.4, or newer.

## @dimah-s3/react@2.0.0-beta.10 (beta)

### Types resolve under NodeNext

The declaration files of `@dimah-s3/core`, `@dimah-s3/server`, `@dimah-s3/react`, and `@dimah-s3/db` import each other by their `.js` paths. A project with `moduleResolution` set to `NodeNext` or `Node16` gets the same types as one on `Bundler`.

- **`export *` names resolve.** Importing `buildObjectKey` or another re-exported helper from `@dimah-s3/core` no longer fails with `TS2305`.
- **Values keep their types.** `dimahS3`, `route`, `useUpload`, `db`, and the other re-exported values are no longer `any`. Code that passed `tsc` only because they were `any` now reports its type errors.
- **`skipLibCheck: false` passes.** `tsc` no longer reports `TS2834` or `TS2835` inside these packages.

## @dimah-s3/react@2.0.0-beta.9 (beta)

### Search reaches every folder

A search in the file list finds files in the open folder and every folder below it, or everywhere, and each result says where it lives. Search matches the same way in the database, in memory, and in the highlight: case, accents, and look-alike letters do not count. `@dimah-s3/db` moves to schema `2.2.0`, which you create on a new database. Each package changelog lists its own changes, and [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade) covers the schema.

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `dbObjectSource` sends `recursive` to `GET /db/objects`, which an older `@dimah-s3/db` rejects.
- **Review `authorize` rules that allow some folders and deny others.** A search now lists every folder below the open one with `recursive: true`. See the `@dimah-s3/db` changelog.

### Search scope and result locations in useObjectList

`useObjectList` can search the open folder and the folders below it, or everywhere, and keeps where each result lives.

- **`searchScope`.** `"folder"` (the default) looks in the open folder and every folder below it, `"all"` everywhere. Control it with `searchScope` / `onSearchScopeChange`, or start with `defaultSearchScope`. The query receives it, and changing it reloads only while something is searched. A source lists the scopes it understands in `searchScopes`.
- **`location`.** A folder or file of a search can carry `location`, the folders from the root down to the one that holds it. Entries copy it, and `openFolder` on a folder with a `location` opens its whole path.
- **`total`.** A first page can send `total`, the files that match across every page. The hook returns it while searching.
- **New on the return:** `isSearching`, `searchScope`, `setSearchScope`, `searchScopes`, and `total`.
- **`memoryObjectSource`** with `getFolder` searches below the open folder or every record, returns the matching folders with their `location`, sends `total`, and adds each record's `location` to `getFile`. It matches with `matchesSearchText` from `@dimah-s3/core`, so look-alike letters and Persian digits match too.

### Breaking changes

- **`ObjectListQueryInput` has `searchScope`.** Pass it when you call a source's `query` yourself.
- **`memoryObjectSource` searches below the open folder.** A search used to match the open folder only. To keep that, write your own `query` over `readObjectListLevel`.

## @dimah-s3/react@2.0.0-beta.5 (beta)

### List entries stay put between renders

`useObjectList` keeps each entry object while its item or folder is the same object, so `entries`, and the selection maps built from them, keep their identity when a component renders again. An inline source no longer rebuilds them on every render.

### Breaking changes

- **Keep `getKey` and `getFile` pure.** They run once per item object. A `getFile` that reads other state shows the old value until the item changes: replace the item with `setItems`, or reload.

### Per-call queueing, and list state that follows the rows

An upload call can pick its own queue mode, the object-list hooks keep their state in step with the rows on screen, and the formatter and type names line up with the rest of the API.

- **`handleFiles(files, { queue })`** overrides the hook's `queue` for one call: `true` appends and leaves the files in flight alone, `false` replaces the queue. `UploadCallOptions` gains `queue`.
- **Selection follows the rows.** Without `persist`, `useObjectListSelection` drops an entry that a reload or search no longer returns, so it does not come back selected when it shows again.
- **Search resets with the folder.** A controlled `parent` that changes from outside, such as on browser back, clears the search the way `openFolder` does, and the old search never loads in the new folder.
- **`createFolder` reloads under a name sort or a search**, as a rename does, so the new folder shows where the source puts it.
- **Engine types.** `@dimah-s3/react/engine` exports the types its functions take and return: `UploadRequestOptions`, `UploadEnginePhase`, `UploadResult`, `TransferProgress`, `ObjectListSource`, `ObjectListFile`, `ObjectListFolder`, `ObjectListPage`, `ObjectListQuery`, `ObjectListQueryInput`, `ObjectListSort`, and `ObjectListUsageData`.
- **Named option types.** `FetchDownloadOptions` types `useFetchDownload().download(key, options)`, and `DeleteOptions` types `useDelete().remove(key, options)`.

### Breaking changes

- **Rename `useFormatDimahError` to `useFormatError`.** It works the same, and its name now matches the other `useFormat*` hooks.
- **Rename the `ObjectListUsage` type to `ObjectListUsageData`.** The old name clashed with the `ObjectListUsage` component from `@dimah-s3/ui`.
- **`useDownload` drops `presignMany`** and the `PresignManyResult` type. Call `presign(key)` for each key, or use `useObjectUrl` for previews, which caches and refreshes each URL.
- **`@dimah-s3/react/engine` drops `formatSpeed` and `formatUploadProgress`.** Use `useFormatSpeed()` and `useFormatFileSize()`, which follow the `S3Provider` locale and translations.

### Upload limits across calls

`useUploadLimit` caps the files one `useUpload` takes in across its calls, and `retry` takes several ids at once.

- **`useUploadLimit(upload, { available, counted })`** caps every call of the hook while the calling component is mounted: `handleFiles`, `open`, drops, pastes, and `retry`, wherever they come from. A call holds its slots from the moment it starts, so two quick calls never take the same ones. The hook rejects the files past the limit with `TOO_MANY_FILES`, and a retry sends only the failed files that fit. It returns the files that still fit, counting calls still preparing. The `UploadLimit` type names its argument.
- **`retry(ids)`** takes one id or several. Failed files that came from one call go again as one call, so `beforeUpload`, `onUploadStart`, and `onSettled` run once for them.

### Breaking changes

- **Accept an array in a `retry` stub.** `UseUploadReturn["retry"]` now takes `string | readonly string[]`, so a test stub that implements `retry(id?: string)` must take `ids?: string | readonly string[]`.

## @dimah-s3/react@2.0.0-beta.4 (beta)

### Docs at s3.dimah.dev

Package homepages, the CLI link, and scaffolded registry entries use https://s3.dimah.dev. 1.x docs are at https://v1.s3.dimah.dev.

## @dimah-s3/react@2.0.0-beta.3 (beta)

### Rename a listed file or folder

`useObjectList` renames through the source. `renameFile({ item, name })` and `renameFolder({ folder, name })` turn on `list.renameFile(item, name)` and `list.renameFolder(folder, name)`. Return the updated row and the list shows it. Leave the return out and the list reloads. A sort on `name`, or a search, reloads either way. An unchanged name does not call the source.

## @dimah-s3/react@2.0.0-beta.2 (beta)

### Folder ids in db()

`@dimah-s3/db` schema `2.1.0` addresses a folder by id. An object stores `folderId`. Renaming or moving a folder updates that folder and the cached paths under it. Recreate the database; a `2.0.0` beta database is not upgraded. Details are in each package changelog and in [Upgrade the database](https://v2.s3.dimah.dev/docs/db/upgrade).

### Breaking changes

- **Keep every `@dimah-s3/*` package on this beta.** `folder` on a `db()` object is now `folderId`, and uploads send `clientMetadata.folderId` for a folder that already exists.

### Breadcrumb from the list page

When the first page of `useObjectList` includes `trail`, the hook shows those folder names. A source that omits `trail` keeps the trail built while navigating. `dbObjectSource` sends the trail, so a deep link opens with the real names.

## @dimah-s3/react@2.0.0-beta.0 (beta)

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

### Per-key hook state, a per-file upload queue, and a React-free engine

Every hook keeps its state per key. `useDelete`, `useDownload`, and `useFetchDownload` expose `operations`, `get(key)`, and `pendingKeys`, and a second call for a key that is already running joins that call instead of sending another request. Every action returns an outcome or a result object, so you can `await` it instead of reading state.

- **Upload queue.** `useUpload` uploads each file on its own. `cancel(id)` cancels one file, `queue: true` appends new files instead of replacing the queue, and an invalid file no longer stops the rest of the batch. Multipart parts go through a worker pool that follows the server's layout, and each part is hashed as a stream.
- **`useFetchDownload`** is the fetch-to-blob download, split out of `useDownload`. `useDownload` hands the URL to the browser.
- **`getDropTargetProps`** turns any element into a drop target without making it a click-to-open dropzone, for folder rows and list frames.
- **`@dimah-s3/react/engine`** holds the plain functions: `uploadFile`, `uploadAbortReason`, `getUploadAbortKind`, `multipartResumeKey`, `mergeUploadRequest`, `DEFAULT_MULTIPART_THRESHOLD`, `createLocalStorageStore`, `createMemoryStore`, `defineApi`, `memoryObjectSource`, `readObjectListLevel`, `objectListEntryKey`, `objectKeyOf`, `loadRouteCatalog`, `resolveRouteUploadPolicy`, `mergeRouteUploadPolicy`, `formatFileSize`, `formatSpeed`, `formatUploadProgress`, `formatAcceptLabels`, `truncateFileName`, and `toTimestamp`. It has no `"use client"` directive and no React import, so it works in shared and server modules. `formatFileSize` and `truncateFileName` moved here from `@dimah-s3/core`.
- **Retry a failed upload.** `useUpload` gains `retry(id?)`: it sends the failed file `id` again, or every failed file. A retried file keeps its place and `id` and goes back to `queued`, with the call options it was first sent with, so it lands in the same folder. It is validated again, `beforeUpload` and `onUploadStart` run again, and a retry never replaces the queue. It resolves like `handleFiles`. With an `uploadStore`, a multipart upload that failed on a retryable error resumes from the parts S3 already has.
- **Accept labels.** `useFormatAcceptLabels()` returns the labels for `accept` tokens with translated group labels (`"Images(file type group)"`, `"Videos(file type group)"`, …), and `formatAcceptLabels(accept, { groups })` takes your own. Long and prefixed MIME types read as their file type (`DOCX`, `SVG`, `TAR`), and the result keeps the order of `accept`.
- **`mergeUploadRequest(base, override)`** combines two request objects the way a call's `uploadOptions` go over the hook's: `override` fields win, and `metadata` merges key by key.
- `UseUploadOptions.accept` takes a readonly array, so an `as const` list type-checks.
- **Object lists.** `ObjectListUsage` gains `maxBytes` and `maxFiles`. A source may provide `uploadOptions(parent)` and `createFolder(name)`, and `useObjectList` returns both. `memoryObjectSource({ limits })` reports limits with usage.
- **`useObjectUrl`** returns `expiresAt` and `objectKey`, refreshes the URL before it expires, and shares one cache per `S3Api`. When a background refresh fails, the URL stays while it still works and `error` is set; a transient failure (408, 429, or 5xx) is retried with backoff until the URL expires.
- **`useUpload({ disabled })`** makes `open()` a no-op, and the return gains a `disabled` field. `handleFiles` still uploads what it is given.
- **`queue: false`.** A call that is blocked, rejected, or fails before uploading no longer cancels running uploads, and a new call cancels older calls that are still preparing.
- **Upload names.** The engine fits `name` (from `fileName` or `file.name`) to the 255-byte wire rule with `fitFileName` before presign and multipart init, so a long or odd name uploads under a shortened name instead of failing with `VALIDATION_ERROR`.
- **Uploads and resume.** The browser transport raises `CHECKSUM_MISMATCH` when S3 rejects a checksummed PUT or part (`BadDigest` or `XAmzContentChecksumMismatch`); a custom `UploadTransport` should do the same. With an `uploadStore`, a multipart failure that retrying cannot fix aborts the server upload and deletes the record; only retryable errors and `detach()` keep it.
- **`useFetchDownload`** reports progress at most every 100 ms, ignores `content-length` and `fileSize` for an encoded body, and never reports more than 100 percent. A failure while reading the body becomes `NETWORK_ERROR`.
- **`removeMany`** reports results under the keys you passed, even when the server normalizes them, and never leaves an operation stuck in `deleting`. A key is never trimmed to match an answer, so a key with whitespace around it fails as `KEY_INVALID` under the key you passed.
- The unused runtime dependency `immer` is dropped.

- **New error copy.** `useFormatDimahError` words `OBJECT_EXISTS`, `FOLDER_EXISTS`, and `FEATURE_DISABLED` with `feature: "proxy"`, and still reads a raw better-call error by rebuilding it first. `CONFLICT`, which now means a concurrent change won, reads "Another change happened at the same time. Try again." in place of "Conflict"; rename that key in your translations.

### Breaking changes

- **Entries and peers.**
  - Nothing from `@dimah-s3/core` is re-exported. Install `@dimah-s3/core` and import `APIError`, `S3_ERROR_CODES`, `isS3ErrorCode`, `validateFile`, `S3Api`, and the other protocol names from it.
  - Plain functions moved to `@dimah-s3/react/engine` (list above). `uploadFiles`, `FileItem`, `FileItemStatus`, `MultiUploadCallbacks`, and `UploadEngineCallbacks` are removed.
  - The root entry holds hooks, `S3Provider`, `useApi`, `createS3Client`, the `useFormat*` hooks, and types. Its `dist/index.js` starts with `"use client"`.
  - The React peer is now `react >=19.2`, the version `@fuma-translate/react` needs. `@fuma-translate/react` is a peer dependency only; install it next to `@dimah-s3/react`.
  - `formatFileSize`, `truncateFileName`, `FileSizeUnit`, and `FormatFileSizeOptions` come from `@dimah-s3/react/engine`, not `@dimah-s3/core`.
- **`useDelete`.**
  - State is per key: `operations`, `get(key)`, `pendingKeys`, and `isPending`.
  - The confirm slot moved to the ui `Delete` component. `requestDelete`, `confirmDelete`, `cancelDelete`, and `isConfirming` are removed.
  - `remove(key)` returns an outcome. `removeMany(items)` takes any number of keys, sends them in chunks of `DELETE_MANY_MAX_KEYS`, and returns `{ deleted, failed: { key, error }[], blocked }`.
  - Callbacks are `onSuccess(data, key)`, `onError(error, key)`, and `onSettled(result)`. `data` is `DeleteData`, `{ key, bucket? }`; `bucket` is set by `remove` only. A delete outcome never has status `aborted`.
  - `reset()` no longer cancels a delete that is in flight.
- **Downloads.**
  - `useDownload({ mode: "fetch" })` is now `useFetchDownload()`. `isFetchDownload` is removed; narrow on `.mode`.
  - `onInitiated` is now `onSuccess`, and `onCancel` is removed: a cancelled call settles with an `aborted` outcome.
  - `download(key, { fileName })` returns an outcome. `presign(key, { fileName, expiresIn })` returns one too and runs `beforeDownload`.
  - Keys run in parallel, and a repeated key joins the running call.
- **Uploads.**
  - `files[].status` is now `phase`. `isUploading` is removed; use `isPending`.
  - `UseUploadReturn` gains the required fields `disabled` and `retry`. Stubs that build a full return must add `disabled: false` and a `retry` function.
  - `handleFiles(files, { uploadOptions, maxFiles })` resolves `{ uploaded, failed, blocked, aborted }`. Call `uploadOptions` merge over the hook's, and `metadata` merges key by key.
  - Callbacks run per file: `onSuccess(result, file)`, `onError(error, file)`, and `onProgress(progress, file)`, plus `onSettled(result)` once per call, even when every file was rejected. `onFileSuccess`, `onFileError`, `onFileProgress`, and `onCancel` are removed.
  - `getUploadOptions` is merged into `uploadOptions`, which can be a function of the file.
  - The `checksum` options and `multipartPartSize` are removed: the server's route catalog decides. `uploadStore: false` is removed.
  - Unmount detaches resumable uploads and cancels the rest. 1.x resume records are ignored.
  - `UploadResult` uses `name`, `size`, and `type`. `StoredUpload` uses `fileSize` and stores the upload ticket.
- **Errors.**
  - `S3UploadError` is removed. Every error is an `APIError` with a catalog code.
  - An aborted upload rejects with an `AbortError` `DOMException`. Use `getUploadAbortKind` from `@dimah-s3/react/engine` to tell cancel from detach.
  - `FileRejection.errors` is `APIError[]`. `useFormatValidateFileError` is removed; use `useFormatDimahError`.
  - `formatEta` is now the hook `useFormatEta`. `UploadProgress` and `FetchDownloadProgress` are now `TransferProgress`.
- **`useObjectUrl`.** `expiresIn` on the return is replaced by `expiresAt`, an absolute timestamp in milliseconds, or `null` for proxy URLs. A URL with a short lifetime refreshes at half of it.
- **Engine.** `uploadFile(api, file, { route, policy, ... })` takes one options object. `UploadTransport` receives `TransferProgress`.
- **Removed types.**
  - `UseNavigateDownloadOptions` and `UseNavigateDownloadReturn` are now `UseDownloadOptions` and `UseDownloadReturn`.
  - `UseDeleteState`, `UseFetchDownloadState`, `DeleteHooks`, `DownloadHooks`, `FetchDownloadHooks`, `UploadHooks`, `DeletePhase`, `DownloadPhase`, and `FetchDownloadPhase` are removed. Per-key state is `DeleteOperation`, `DownloadOperation`, and `FetchDownloadOperation`, and actions return `DeleteOutcome`, `DownloadOutcome`, and `FetchDownloadOutcome`.
  - `FileUploadConfig` is removed. Use `UseUploadOptions` for the hook and `UploadFileOptions` for `uploadFile`.
- **Translations.** Many UI string keys changed. `satisfies Partial<Translations>` flags the keys that no longer exist.
- **Translations.** New keys: "A file with this name already exists", "A folder with this name already exists", and "Streaming downloads are disabled" (note `API error`); "Images", "Videos", "Audio", "Text files", and "Fonts" (note `file type group`); and for the ui retry actions "Retry {name}" (`attachment action`), "Retry failed uploads" (`upload control`), and "Retry" (`toast action`).
- **`formatAcceptLabels`.** `audio/*` is now `Audio` (was `Audios`), `text/*` is `Text files` (was `Texts`), another group reads like `Model files` for `model/*`, and `*` or `*/*` has no label. A MIME type's label drops `x-`, `vnd.`, and a `+suffix`, and known office and archive types read as their extension (`DOCX`, `ZIP`).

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

## @dimah-s3/react@1.7.1

### Slash trimming stays fast

`normalizeObjectKey`, `buildObjectKey`, `buildPublicObjectUrl`, and `normalizeS3ApiBasePath` still remove the same slashes as before. They no longer use a regular expression, so a long run of `/` in a key, public URL, or API base path cannot stall the process.

## @dimah-s3/react@1.7.0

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

## @dimah-s3/react@1.6.0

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

## @dimah-s3/react@1.5.11

### Keep the hook request readable

HTTP handlers clone a JSON body before reading it, so `guard` and `resolveScope` can still call `request.clone().json()`. Direct `s3.api` calls copy `query` onto the request URL and replay a JSON `body`, using that endpoint's method and path. A `request` you pass in is left unchanged.

## @dimah-s3/react@1.5.10

### update deps

## @dimah-s3/react@1.5.9

### Keep `Error.cause` on wrapped client failures

Upload/hook wrappers (`toUploadError`, `toHookError`) now attach the original throw as `error.cause`.

### Compile to ES2025

Workspace TypeScript presets and `dimah-s3 create` starters now target ES2025 (`lib` / `target`). Published package JS is still bundled with tsup `esnext`.

## @dimah-s3/react@1.5.8

### Refresh create starters and AWS SDK

`dimah-s3 create` apps now install AWS SDK 3.1133, Hono 4.13.8, and lucide-react 1.46. Starters compile to ES2024 and enable `noFallthroughCasesInSwitch`, `noImplicitOverride`, and `noUncheckedSideEffectImports`. `@dimah-s3/server` uses the same AWS SDK patch.

### Treat S3UploadError as a real `Error`

Client upload failures (`S3UploadError`) now extend `Error` directly, so they type-check and lint as Promise rejections. They still expose `code`, `status`, and `statusCode`. Detect them with `instanceof S3UploadError` rather than `instanceof APIError`.

## @dimah-s3/react@1.5.7

### Return written rows from pending upsert and confirm

`s3.db.objects.upsertPending()` now returns the written `storage_object` row
via FumaDB `upsert().forceReturning()`. `markActive()` returns the active row
after confirm, including overwrite of an already-active object.

Callers no longer need a follow-up `find` after presign, multipart init, or
confirm. Multipart resume lookup (`findPendingMultipart`) is a single query.

If you implement a custom `StorageObjectStore`, return those records from
`upsertPending` and `markActive` instead of `void`.

## @dimah-s3/react@1.5.6

### Zod 4.6

`@dimah-s3/core`, `@dimah-s3/server`, and `@dimah-s3/db` now depend on Zod 4.6. Compiled request schemas pick up the 4.6 compiler; failed client error bodies use `.validate()` instead of allocating a parse result.

### React 19.3 starters

`@dimah-s3/cli` templates now scaffold React 19.3 (`react`, `react-dom`, and the matching `@types/*` packages).

## @dimah-s3/react@1.5.5

### Expand npm package search keywords

Keywords on `@dimah-s3/server`, `@dimah-s3/react`, `@dimah-s3/ui`, `@dimah-s3/db`, `@dimah-s3/cli`, and `@dimah-s3/core` now include targeted search terms (UploadThing / Better Upload alternative, Cloudflare R2 / MinIO, shadcn uploader, multipart resumable upload, and framework adapters).

## @dimah-s3/react@1.5.4

### Refresh scaffold starter dependencies

`dimah-s3 create` apps now install AWS SDK 3.1126, Base UI 1.8, shadcn 4.21, and matching lucide/cn ranges. `@dimah-s3/server` uses the same AWS SDK patch.

## @dimah-s3/react@1.5.3

### Point docs and registry URLs at s3.dimah.dev

Published homepage fields, the CLI success link, and scaffolded `components.json` registry entries now use https://s3.dimah.dev.

## @dimah-s3/react@1.5.2

### Import `cn` from the `cn` package

`@dimah-s3/ui` now imports class names from [`cn`](https://www.npmjs.com/package/cn), matching shadcn's default. There is no `lib/utils.ts` helper. Install `cn` instead of `cnfast`. Registry items declare `cn` so `shadcn add` installs it.

## @dimah-s3/react@1.5.1

### Align create templates with 1.5.0

`dimah-s3 create` starters now require `@dimah-s3/*` 1.5.0. A fresh scaffold installs the current line, including signed `upload.object` options and catalog status on `useUpload`.

## @dimah-s3/react@1.5.0

### Sign storage class, cache control, and tags from `upload.object`

Return `storageClass`, `cacheControl`, or `tagging` from `upload.object`. They are signed into PUT, POST, multipart init, and `putObject` so the browser cannot change them.

### Surface route catalog failures on `useUpload`

`policy.catalogStatus` and `policy.catalogError` report a failed `GET /routes` instead of failing silently. Uploads still run — the server enforces constraints. Pass `accept` / `maxFileSize` on the hook when the catalog is unavailable.

## @dimah-s3/react@1.4.2

### Tighten upload cleanup and client races

Confirm now deletes the object when HeadObject omits `ContentLength`, matching the existing rollback for constraint and `onConfirmed` failures. A failed multipart `onInit` also runs `onAbort`, so plugins like `db()` can drop the pending row.

Resuming a multipart upload only starts a new session when S3 reports the old `uploadId` is gone (`OBJECT_NOT_FOUND`). Transient `listParts` errors no longer discard a valid session, and 4xx API errors are not retried. Overwrite quota checks subtract the replaced object's size. Shared download and delete hooks ignore stale completions after `reset()` or a newer call.

## @dimah-s3/react@1.4.1

### Clean up failed multipart initialization

Abort multipart uploads when initialization lifecycle hooks fail and cancel retry backoff immediately when an upload is aborted.

## @dimah-s3/react@1.4.0

### Dismiss completed upload, download, and delete status

Completed and failed attachment rows now include a dismiss action that returns the hook to idle, so status no longer stays on screen until a refresh.

## @dimah-s3/react@1.3.0

### Use better-call `APIError`

Protocol errors are `APIError` — the same class name as better-call and
better-auth. `DimahS3Error` and `isDimahS3Error` are removed; detect with
`isAPIError` or `isS3ErrorCode`. Throw `APIError.from(status, S3_ERROR_CODES.*)`
or `errors.*` as before.

## @dimah-s3/react@1.2.1

### Align create templates with 1.2.0

`dimah-s3 create` starters now require `@dimah-s3/*` 1.2.0. Call `useUpload`
in the page and pass the return into `UploadButton` — the control no longer
takes `route`.

## @dimah-s3/react@1.2.0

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

## @dimah-s3/react@1.1.1

### Align create templates with named routes

`dimah-s3 create` starters now pin `@dimah-s3/*` 1.1.0 and use
`dimahS3({ routes })` with `route()` policies and
`<UploadButton route="uploads" />`.

## @dimah-s3/react@1.1.0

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

## @dimah-s3/react@1.0.2

### Document `prefix` factories

`prefix` on upload, download, delete, and multipart already accepted an async
factory with `ResolveKeyContext` — the same context as `resolveKey`. Docs,
JSDoc, and the public `@dimah-s3/server` export now make that path obvious.
Use a factory for per-user or per-tenant folders so confirm and download of a
stored key stay idempotent. `resolveKey` still replaces the entire key.

## @dimah-s3/react@1.0.1

### cli templates deps update

## @dimah-s3/react@1.0.0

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

## @dimah-s3/react@0.8.6

### deps update

## @dimah-s3/react@0.8.5

### Clarify npm discovery copy

Package keywords now include S3-compatible storage terms so the packages
show up for more than a single vendor.

## @dimah-s3/react@0.8.4

### Install registry items from UI source

Namespaced (`@dimah-s3/…`) and GitHub (`dimah-kz/dimah-s3/…`) installs now copy `packages/ui/src` as-is. Import aliases stay `@/` until the shadcn CLI rewrites them for the consuming app.

## @dimah-s3/react@0.8.3

### Fix shadcn registry installs

Installing `@dimah-s3/*` UI items no longer rewrites layout helpers onto the stock Attachment primitive. Upload items ship the reject-toast hook, `@fuma-translate/react` and `react-file-icon` types install automatically, and dimah color tokens are injected into the project CSS.

## @dimah-s3/react@0.8.2

### Fix invalid dropzone `accept` mapping

Bare extensions such as `.pdf` now pair with their IANA media type so the file picker no longer warns that a catch-all MIME type is invalid. Hook `accept` still uses HTML unique file type specifiers (`image/*`, `application/pdf`, `.pdf`). The dropzone conversion helper is no longer a public export.

### Allow in-memory upload transports

Custom `S3Api` objects may set `uploadTransport` to move file bytes without PUT/POST to the presigned URL. Use this for in-memory backends and demos that must not send large files through a serverless function.

## @dimah-s3/react@0.8.1

### Refresh official starters to the current setup

`create` now scaffolds the same file layout as Quickstart / Server / Client / UI
setup (`lib/s3.ts`, `lib/s3-client.ts`, route adapter, `S3Provider` + `Toaster`)
and pins starter `@dimah-s3/*` ranges to the current line, along with updated
Next.js, Hono, and shadcn versions.

## @dimah-s3/react@0.8.0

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

## @dimah-s3/react@0.7.4

### Return the pending row from `upsertPending`

`s3.db.objects.upsertPending()` now returns the written `storage_object` row.
FumaDB 0.6 can return that row from the upsert itself (`forceReturning()`), so
callers no longer need a follow-up `find` after presign or multipart init.

If you implement a custom `StorageObjectStore`, return the pending record from
`upsertPending` instead of `void`.

## @dimah-s3/react@0.7.3

### Align npm discovery metadata

Package keywords, descriptions, and homepage URLs now match how people
search for presigned S3 / R2 uploads. READMEs point coding agents at
llms.txt.

## @dimah-s3/react@0.7.2

### deps update

## @dimah-s3/react@0.7.1

### Fix attachment title shimmer in dark mode

In dark mode, uploading/processing titles use
`dark:shimmer-color-dimah-s3-muted-foreground` so the highlight stays visible on
near-white text. Light mode keeps the stock shimmer formula.

## @dimah-s3/react@0.7.0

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

## @dimah-s3/react@0.6.3

### Clarify create success message

After scaffolding, the CLI still names the project in the success line, with "Your app" as the fallback when the name is missing.

## @dimah-s3/react@0.6.2

### scipts update and remove changelog from templates

## @dimah-s3/react@0.6.1

### Maintenance patch

No public API changes. Keeps the published `@dimah-s3/*` line aligned with the current monorepo release tooling.

## @dimah-s3/react@0.6.0

### Add Vite and Hono CLI starters

`create` now offers `vite` (React SPA + Hono API) and `hono` (Hono + Vite React) alongside the default Next.js template. Pick a framework interactively or pass `--template vite` / `--template hono`.

### Scaffold Next.js starters under `src/`

Official Next.js templates and examples now keep app code in `src/`. `create` prompts for a `src/` directory (default yes) and accepts `--src` / `--no-src`.

## @dimah-s3/react@0.5.0

### Add `@dimah-s3/cli`

Scaffold official starters with `npx @dimah-s3/cli@latest create my-app`. Templates are bundled into the CLI at publish time.

## @dimah-s3/react@0.4.1

### Fix upload toast progress updates

Upload progress toasts now update in place instead of re-adding on each progress tick, so the loading toast stays stable during uploads.

## @dimah-s3/react@0.4.0

### Add framework adapters for popular servers

Mount `dimahS3().handler` with first-class adapters for Express, Hono, Fastify, Elysia, and SvelteKit (alongside Next.js and Node). Each ships as a subpath export such as `@dimah-s3/server/hono` with no framework peer dependency.

## @dimah-s3/react@0.3.2

### update domain to https://dimah-s3.vercel.app

## @dimah-s3/react@0.3.1

### update deps

## @dimah-s3/react@0.3.0

### Drizzle ORM 1.x peer support

`@dimah-s3/db` now accepts `drizzle-orm` `>=1.0.0-rc.1` alongside `0.44` / `0.45`. Requires FumaDB 0.5+ for the Drizzle adapter.

## @dimah-s3/react@0.2.0

### Use shadcn Base UI toast instead of Sonner

Upload, download, and delete feedback now uses the shadcn Base UI toast.

- **npm:** mount `<Toaster />` from `@dimah-s3/ui` in your root layout.
- **Registry:** install shadcn `toast` and mount `<Toaster />` from `@/components/ui/toast`.

## @dimah-s3/react@0.1.3

### docs update

## @dimah-s3/react@0.1.2

### Verify OIDC publish for all packages

Confirm GitHub Actions trusted publishing works for the full `@dimah-s3/*` line, including `@dimah-s3/db`.

## @dimah-s3/react@0.1.1

### Verify npm trusted publishing (OIDC)

Test patch to confirm GitHub Actions can publish via trusted publishers without `NPM_TOKEN`.

## @dimah-s3/react@0.1.0

### Initial release

First public release of the Dimah S3 presigned upload, download, and delete toolkit (`@dimah-s3/core`, `server`, `react`, `ui`, `db`).
