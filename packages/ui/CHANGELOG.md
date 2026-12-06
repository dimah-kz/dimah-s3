## @dimah-s3/ui@2.9.0

### Make a copy and Copy to in the object list

When the source has `copyFile`, file menus have Make a copy, which puts "name (copy)" beside the file, and Copy to…, which opens the folder dialog to copy instead of move. The selection bar has Copy. Folders are not copied.

- **`ObjectListBulkCopy`.** The Copy button, for a selection bar of your own.
- **`useObjectListContext`.** Has `startCopy(entries, { trigger? })`.
- **Folder dialog.** Carries `data-mode="move"` or `data-mode="copy"`.

## @dimah-s3/ui@2.8.4

### New descriptions and bundled docs

Each `@dimah-s3/*` package introduces dimah-s3 as the full-stack S3 framework for TypeScript in its npm description, keywords, and README. No API or runtime behavior changes.

- **Bundled docs.** The docs that `@dimah-s3/core` ships in `docs/` have the new Introduction, with "Why I built dimah-s3" and "If you know Better Auth", and a Comparison checked against the current UploadThing, Better Upload, and Uppy docs.
- **Keywords.** Every package carries `dimah-s3`, and the `db()` and `share()` plugins carry `dimah-s3-plugin`, the keyword community plugins use.

## @dimah-s3/ui@2.8.3

### ObjectList thumbnails load

`ObjectList` with `thumbnails` signs and shows each image file's picture as its row or tile comes into view. Before, the rows kept the file glyph: the element the list watched for visibility lays out no box, so the browser never reported it in view.

## @dimah-s3/ui@2.8.2

### Registry items install 2.8.0 or later

Every registry item installs `@dimah-s3/core` and `@dimah-s3/react` with one range, `^2.8.0`. `share-link-dialog` and `shared-view` install `@dimah-s3/share` with the same range.

- **`object-list` and `shared-view` build on 2.8.** Their copied source imports `fileNameOf` from `@dimah-s3/react/engine`, which is new in 2.8.0. The items asked for `@dimah-s3/react@^2.7.0`, so a project that stayed on 2.7 could not build them.
- **One range.** The other items move from `^2.0.0-beta.0`, and the share items from `@dimah-s3/share@^2.3.0`.

## @dimah-s3/ui@2.8.1

### Smaller `dist/` JavaScript

The JavaScript in `dist/` no longer carries doc comments. They stay in the `.d.ts` files, where editors show them. License comments and `@__PURE__` annotations stay, so bundlers still tree-shake the same code.

- **Size.** With the shared chunks of the tsdown build, the JavaScript of all seven packages is about a third smaller than in 2.7.0. `@dimah-s3/ui` and `@dimah-s3/server` are about half the size.

## @dimah-s3/ui@2.8.0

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

## @dimah-s3/ui@2.7.0

### Object preview

`ObjectPreview` shows a stored image, video, audio file, PDF, or the start of a text file in your layout, and `ObjectPreviewDialog` shows it in a large dialog. `ObjectList` opens files in that dialog with `preview`. [Object Preview](https://s3.dimah.dev/docs/ui/components/object-preview).

- **Built on the browser.** An `<img>`, the `<video>` and `<audio>` controls, the browser's PDF viewer, or a `<pre>`. A browser without an inline PDF viewer gets Open in new tab. Any other file, and any file the route's `inlineTypes` keeps out of the browser, shows a panel with its icon, name, size, and Download.
- **Expired URLs.** A media element keeps the URL it opened with. When it fails on an expired URL, it is signed again once, and a video or audio track goes on from where it was.
- **Dialog.** The header shows the name and size, Open in new tab, Download for the `download` hook you pass, and Previous and Next with `position`. The arrow keys move between files, flipped in a right-to-left page, except while a video or a field has focus.
- **Customize.** `kinds` limits what previews, `maxTextBytes` caps the text read, `render` replaces the view for some files, and `actions` adds header controls.
- **`ObjectList` `preview`.** `preview={{ route }}` opens a file in the dialog when its row is clicked or opened with Enter, moves through the loaded files, and focuses the row of the last file shown on close. Pass it or `onOpenItem`, not both.
- **Registry.** `npx shadcn@latest add @dimah-s3/object-preview` adds both components. The `object-list` and `shared-view` items now ship them too, and need `@dimah-s3/react` 2.7.0 or later.

## @dimah-s3/ui@2.3.0

### Slots on the ObjectList header bar and row names

`ObjectList` marks two more parts with `data-slot`, so an app can style them without selecting internal utility classes. No visual change.

- **`object-list-header-bar`.** The header's bar that holds the path and the controls.
- **`object-list-entry-name`.** The name of a row, and of a tile in the grid view.

### Share links take a lifetime

`createLink` and `updateLink` take `expiresIn`, the link's lifetime in whole seconds. The server adds it to its own clock and checks it against `expiration.max`, so a browser clock that runs ahead no longer makes the longest lifetime fail. [createLink input](https://s3.dimah.dev/docs/share/api#createlink-input).

- **`expiresIn`.** An integer of at least 1, on `shareClient()`, `s3.share.api`, and `POST` / `PATCH /share/link`. It is an alternative to `expiresAt`: sending both fails with `VALIDATION_ERROR`. `expiresAt: null` still means the link never expires.
- **`ShareLinkDialog`.** Sends the picked `expiryOptions` lifetime as `expiresIn`, so `expiration.max` can equal the longest option without a margin. Keep `@dimah-s3/share` and `@dimah-s3/ui` on the same version: an older `share()` refuses `expiresIn`.
- **Registry.** `share-link-dialog` and `shared-view` install `@dimah-s3/share@^2.3.0`.

### SharedView says a download started

`SharedView` announces "Download started" in a polite live region once the browser has the file's URL, and its Download button shows a check for two seconds, for the shared file and for each file of a shared folder. Before, a link without a download limit gave no sign, and a second press counted a second download.

- **Translation.** `"Download started(shared view)"`.

## @dimah-s3/ui@2.2.0

### ObjectList draws stock shadcn primitives

`ObjectList` builds on the shadcn primitives instead of its own markup. Its border colors stay `dimah-s3` tokens.

- **Move dialog.** The shadcn `Dialog`, and its folder path the shadcn `Breadcrumb`.
- **Fields.** Search, and the wide new folder field, are a shadcn `InputGroup` with their icon and buttons inside it; a rename in a row is one too, with Cancel inside. The other fields are the shadcn `Input`, labelled with `Label`.
- **Search in.** The choice between the open folder and every folder is a shadcn `ToggleGroup`: two toggle buttons with `aria-pressed`, where it was a `radiogroup`. Arrow keys move focus; Enter or Space picks.
- **Registry.** `npx shadcn@latest add @dimah-s3/object-list` also installs `dialog`, `input`, `input-group`, `label`, and `toggle-group`, and no longer lists `@base-ui/react` itself: the primitives bring it.
- **Dark mode.** The fields take the stock input background, `dark:bg-input/30`.

### Share link components

`ShareLinkDialog` and `SharedView` from `@dimah-s3/ui/share` are the owner's share dialog and the page a link opens. Each takes a hook from `@dimah-s3/share/react`, as `ObjectList` takes `useObjectList`: `useShareLinks` for the dialog, `useShareVisit` for the page. [Share Link Dialog](https://s3.dimah.dev/docs/ui/components/share-link-dialog), [Shared View](https://s3.dimah.dev/docs/ui/components/shared-view), [hooks](https://s3.dimah.dev/docs/share/api#usesharelinks).

- **`useShareLinks(api.share, target, options?)`.** The links of one object or folder in React state, with the `useObjectList` status: `idle`, `loading`, `refreshing`, `loading-more`, `ready`, or `error`, and `isLoading`, `isRefreshing`, `isLoadingMore`. `error` is an `APIError`. `loadMore`, `refresh`, and `retry` never reject; a failed next page keeps the loaded links. `create`, `update`, and `revoke` reject with an `APIError`. A `null` target waits.
- **`useShareVisit(api.share, token, { link? })`.** The visitor's page: `status` is `loading`, `locked`, `ready`, or `error`, and tells `link` and `error` apart. `unlock(password)`, `download(id?)`, which updates `link.downloadsLeft`, `refresh()`, and `source`, a read-only `useObjectList` source with the password proof. A call that finds the link revoked, expired, out of downloads, or gone moves it to `error`; one whose proof expired moves it back to `locked`.
- **`ShareLinkDialog`.** Takes `links` from `useShareLinks`. Creates a link with a lifetime from `expiryOptions`, an optional password, download limit, and note, and copies it; lists the target's links with their URL, status, downloads, and views; changes them and turns them off after an alert dialog. `linkUrl` builds a URL when `share()` has no `url`. It loads again when it opens on a target it already loaded, and announces each creation, copy, change, and turned-off link in a live region.
- **`shareTargetOf(entry, { bucket? })`.** The share target of an `ObjectList` row.
- **`SharedView`.** Takes `visit` from `useShareVisit`. The password form, the shared file with its download, or the shared folder in a read-only `ObjectList`; a refusal message through `useFormatError`, with Try again after a network error; and a header that counts the downloads left.
- **Wire types.** `ShareVisitorLockedLink` and `ShareVisitorOpenLink` name the two kinds of `ShareVisitorLink`. `SHARE_PASSWORD_MAX_LENGTH` and `SHARE_LABEL_MAX_LENGTH` are exported from `@dimah-s3/share` and `@dimah-s3/share/client`.
- **`@dimah-s3/ui/share`.** A separate entry, so the main `@dimah-s3/ui` entry never imports `@dimah-s3/share`, which is an optional peer of `@dimah-s3/ui`. `react` is an optional peer of `@dimah-s3/share`, for the `/react` entry only.
- **Registry.** `npx shadcn@latest add @dimah-s3/share-link-dialog` and `@dimah-s3/shared-view`.

## @dimah-s3/ui@2.0.2

### ObjectList rename field buttons

The `ObjectList` rename field drops its separate Save button in a row. Enter or leaving the field saves, and a destructive Cancel sits inside the field, at its end. In a tile, where the field is narrow, Cancel and a primary Save sit under the field and share its width. The field's text is the same size as the entry name at every width.

## @dimah-s3/ui@2.0.1

### ObjectList rename field follows the page direction

The inline rename field in `ObjectList` takes its direction from the list and the page around it. In an RTL app, the field stays right-aligned even when the file name is Latin, such as `plan-final.pdf`.

## @dimah-s3/ui@2.0.0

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

### Composable upload, download, and delete families

Each control is now a root plus parts. The root takes the hook return and its parts read it from context, so you place triggers, dropzones, status, and dialogs where your layout needs them.

- **Upload:** `Upload`, `UploadTrigger`, `UploadDropzone`, `UploadDropzoneTrigger`, `UploadStatus`, `UploadFileList`, `UploadFileItem`, and `UploadToasts`.
- **Download:** `Download`, `DownloadTrigger`, `DownloadProgress`, and `DownloadToasts`.
- **Delete:** `Delete`, `DeleteTrigger`, `DeleteConfirmDialog`, and `DeleteToasts`. The `Delete` root owns one confirm dialog, keeps it open until the delete settles, and returns focus when it closes. `request(targets, { note, trigger })` sets where focus goes back.
- **Progress inside the dropzone.** `UploadDropzone` is the drop area, and by default it renders an `UploadDropzoneTrigger` with the `UploadStatus` under it, inside the dashed border. Files dropped anywhere on it upload, also over the status. `UploadDropzoneTrigger` is the button that opens the picker: its default content is an icon, a title that follows the drag ("Drop to upload", or "These files cannot be uploaded"), and the route's limits. Pass `children` to the dropzone to arrange the trigger and the status yourself, or to keep the status outside it. The dropzone sets `data-drag-active`, `data-drag-reject`, and `data-disabled`.
- **`ObjectCard`.** One stored object as a card, with download and delete actions for the hooks you pass, the progress of its fetch download, and a deleting state. It is also the registry item `object-card`.
- **One card for several files.** `UploadStatus` shows several files as one card: a summary with the overall progress ring, the count, and the time left (or the result with its total size), then a row for each file, scrolling past 20rem. A finished summary shows a green check.
- **No duplicates in `UploadField`.** A file leaves the field's status once it uploads and shows only in `UploadFieldValue`, which now has a thumbnail for images. `Upload` gains `hideUploaded`, which the field sets, and `UploadFieldItem` gains `file`.
- **Object list header.** `ObjectListHeader` lays out by its own width. The path keeps room for itself and its controls move to a second row, aligned to the end, when they do not fit beside it. `ObjectListBreadcrumb` shortens to fit (`Files › … › Parent › Current`, then `Files › … › Current`, then `… › Current`), and its "Folders above" menu lists every folder above the open one. Under 36rem, New folder, Sort, bulk Delete, and the default `UploadTrigger` show their icons alone. `ObjectListSearch` is a search button in the header that opens a field across the whole bar; Escape clears it, then closes it, and `collapsible={false}` keeps the field in the bar.
- **Grid layout.** `UploadStatus` and `UploadFileList` take `layout="grid"`, which shows the files as tiles with the preview above the name. A grid status keeps the summary, with its dismiss action, also for one file.
- **More for your own parts.** `useUploadHints(policy)` returns the route's limits as the text the dropzone shows. `AvatarUpload` gains `shape` (`circle` or `square`) and `className`. An icon-size `DownloadTrigger` shows only the cancel icon while a fetch download runs. `UploadTrigger`, `DownloadTrigger`, and `DownloadProgress` set their own `data-slot`, `UploadStatus` sets `data-phase`, and `UploadFileList` sets `data-layout`.
- **New components:** `UploadField` and `UploadFieldValue` hold a list of uploaded keys as a form value. `AvatarUpload` previews, uploads, and announces an avatar. `ObjectImage` shows an object from `useObjectUrl` with a fallback. All three are also registry items: `upload-field`, `avatar-upload`, and `object-image`.
- **Toast ownership.** One toast component reports each hook. A second owner for the same hook renders nothing and warns in development. `useToastOwner` is exported for custom toast components.
- **Theming.** Override the `--dimah-s3-*` tokens on `:root` or on any container. The tokens are unset by default and resolve to the matching shadcn variable where they are used, so a nested `.dark` or theme class reaches the components. Registry items emit only the `--dimah-s3-{success,warning}-default` colors, in light and dark.
- **Full fields and queued files.** A full `UploadField` keeps its trigger and dropzone focusable and `aria-disabled`. `Upload` gains an `isFull` prop, and `UploadContextValue` an `isFull` field. An uncontrolled `UploadField` restores `defaultValue` when its form resets, including after a React 19 `<form action>`. Queued files show a per-file cancel in `UploadStatus`, `UploadFileList`, and `FileAttachment` (state `idle`).
- **`ObjectList`** is also the `Upload`, `Download`, and `Delete` root for the hooks you pass, so the family triggers work inside it. Files upload into the open folder, onto folder rows, and through `UploadTrigger` and `UploadDropzone` inside the list whenever the source has `uploadOptions`. `ObjectListNewFolder` shows when the source has `createFolder`, and the item menu gains "Upload to this folder". Copy link and delete results go to a polite live region when `toasts={false}`. The drop overlay follows only drags over the list, and a folder row announces "Drop to upload into {name}" while a drag is over it.
- **Accessibility.** `UploadDropzone` is a labelled button with its hints in `aria-describedby`. `CircleProgress` is a named progress bar. Cancel and dismiss buttons name their file, the multi-file summary has "Cancel all uploads", and a fetch `DownloadTrigger` says "Cancel download of {name}". Focus moves to the next control after cancel, dismiss, or remove.
- **`upload.disabled`.** Every part follows the hook's `disabled` option. `UploadTrigger` defaults its `disabled` to it (an explicit prop replaces it), `AvatarUpload` and the item menu's "Upload to this folder" disable, `usePasteFiles` stops listening, and `ObjectList` ignores drops and pastes. A full `UploadDropzone` leads its description with "Maximum files reached.".
- **Retry.** A failed file in `UploadStatus` and `UploadFileList` has a retry action through `upload.retry(id)`. It is the same button as the file's cancel action, so focus stays on it as the file goes back in flight. The multi-file summary has "Retry failed uploads", and a failure toast from `UploadToasts` has a Retry action. `FileAttachment` gains `onRetry`. In an `UploadField`, a retry takes only the failed files that still fit.
- **`FileName`.** A file name that fits the width it has: the stem ends in an ellipsis and the extension stays visible, and `title` holds the whole name. `FileAttachment` titles, object list rows, and the download and delete toasts use it, so a long name keeps its extension in a narrow card or tile.
- **Accepted types.** The dropzone's "Accepted …" line translates groups such as `image/*` (`"Images(file type group)"`), and reads a Word or Excel MIME type as `DOCX` or `XLSX`.
- `UploadField` `value` and `defaultValue` take readonly arrays.
- **New exports:** `ObjectCard`, `UploadDropzoneTrigger`, `useUploadHints`, the `UploadFileListLayout` type, `CircleProgress`, `FileName`, `FileTypeGlyph`, `FolderGlyph`, `DismissAttachmentAction`, `AttachmentGroup`, `AttachmentAction`, `AttachmentTrigger`, `ObjectListNewFolder`, `usePasteFiles`, `useToastOwner`, and the `ObjectListFeedback` type. `ObjectListContextValue` gains `toasts` and `announce`.

- The New folder field reports `FOLDER_EXISTS` as "A folder with this name already exists".

### Breaking changes

- **Peers.** `@dimah-s3/core` and `@dimah-s3/react` are both peer dependencies, pinned to the same version as `@dimah-s3/ui`. Install them together with `@fuma-translate/react`. The React peer is `react >=19.2`.
- **File names** render as `FileName`: the stem and the extension are two elements, and the whole name is in `title`. A test that finds a name with `getByText("report.pdf")` finds it with `getByTitle("report.pdf")`. `FileAttachment` no longer cuts long names to 48 characters; they fit the card instead.
- **Upload components.**
  - `UploadButton` is removed. Use `<Upload upload={upload}><UploadTrigger /><UploadStatus /></Upload>`.
  - `UploadDropzone` must sit inside `Upload`. It no longer disables while files upload; new files append or replace according to the hook's `append` option.
  - `UploadDropzone` props go to the drop area. The button inside it is `UploadDropzoneTrigger`: put `aria-label` and `aria-describedby` for the button there. `children` of the dropzone replace both the trigger and the status, so custom text goes in `<UploadDropzoneTrigger>`. `status={false}` becomes `<UploadDropzone><UploadDropzoneTrigger /></UploadDropzone>`.
  - `MultiUploadStatus` is merged into `UploadStatus`. `UploadFileStatus` is now `UploadFileItem`, used alone or through `UploadFileList`.
- **Download components.** `DownloadButton` and `ProgressDownloadButton` are removed. Use `<Download download={download}><DownloadTrigger objectKey={key} /></Download>`. `DownloadProgress` shows the progress of a `useFetchDownload` call.
- **Delete components.** `DeleteButton` is removed. Use `<Delete delete={del}><DeleteTrigger objectKey={key} /></Delete>`. `confirmTitle` and `confirmDescription` become `<Delete dialog={<DeleteConfirmDialog title={...} description={...} />}>`.
- **Toasts.** Components no longer toast on their own, and their `toast` props are removed. Mount `UploadToasts`, `DownloadToasts`, or `DeleteToasts` once per hook, plus one `<Toaster />`.
- **Props.**
  - `status`, `StatusSlot`, `resolveStatusSlot`, `attachmentSize`, `attachmentOrientation`, and `displayName` are removed.
  - `FileAttachment` drops `size`, `orientation`, and `onPause`; size it with `className`. Its `fileType` prop is now `contentType`, the same as on `FileTypeGlyph`.
  - `CircleProgress` takes `{ percent, fileName?, label?, strokeWidth?, className? }`: `label` names the ring, else `fileName` does.
  - Control props are plain `Button` props on the trigger. `buttonClassName`, `fillClassName`, and `cancelTooltipText` are removed. Tooltips are opt-in through `tooltip`.
  - `ObjectImage` requires `alt`, and `AvatarUpload` requires `label`.
- **Copy.** "All {count} file(s) uploaded" is now "All {count} files uploaded" ("Upload complete" for one file), and the toast "{count} file(s) uploaded" is now "{count} files uploaded". The multi-file summary reads "{done} of {total} files uploaded" in place of "{done}/{total} files". Rename those keys in your translations.
- **Removed hooks:** `useUploadToast`, `useDownloadToast`, `useDeleteToast`, `useFileRejectToast`, `useUploadUi`, `useDownloadUi`, and `useDeleteUi`.
- **Removed types:** `AttachmentSize`, `AttachmentOrientation`, `AttachmentLayoutProps`, `AttachmentLayoutAliases`, `ObjectListDeleteResult` (use react's `DeleteResult`), and `ObjectListUsageLimits`.
- **Theming.** Override `--dimah-s3-*` instead of `--color-dimah-s3-*`. The `secondary`, `secondary-foreground`, and `accent-foreground` tokens are removed. Tailwind utilities such as `bg-dimah-s3-card` are unchanged.
- **`ObjectList`.**
  - It mounts built-in toasts that step aside for your own `UploadToasts`, `DownloadToasts`, or `DeleteToasts`. `toasts={false}` turns them off.
  - `usageLimits` is removed; limits come from the source's `usage`. `ObjectListUsage` no longer takes `limits`.
  - The context field `remove` is now `delete`, and `afterDelete` and `usageLimits` are gone. `onDeleted` receives react's `DeleteResult`.
  - `ObjectListItemMenu` no longer takes `download`, `delete`, or `onDeleted`.
  - `download` accepts either download hook. `share` must be a `useDownload` return.
  - The list frame is a drop target, not a dropzone, so clicking it no longer opens the file picker, and `noClick` / `noKeyboard` are no longer needed on the list's `useUpload`.
  - A bulk delete deselects the deleted files instead of clearing the whole selection.
- **Registry.** The items `upload-button`, `upload-dropzone`, `download-button`, `progress-download-button`, and `delete-button` are replaced by `upload`, `download`, and `delete`. The registry no longer maps `--color-dimah-s3-secondary*` or `--color-dimah-s3-accent-foreground`. Every item that shows a file name ships `components/dimah-s3/attachment/file-name.tsx`.
- `ObjectListHeader` reads a taken folder name from `FOLDER_EXISTS`, not `CONFLICT`. A custom `createFolder` that throws `CONFLICT` for a taken name should throw `FOLDER_EXISTS`.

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

### New folder takes the object list header

In `ObjectListHeader`, New folder opens its name field across the whole bar. The path and the other controls hide until the folder is created, or until Cancel or Escape closes the field.

### Folder ids in db()

`@dimah-s3/db` schema `2.3.0` addresses a folder by id. An object stores `folderId`. Renaming or moving a folder updates that folder and the cached paths under it. Create the schema on a new database. A `1.x` database and a `2.0.0` beta database are not upgraded. Details are in each package changelog and in [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade).

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `folder` on a `db()` object is `folderId`, and uploads send `clientMetadata.folderId` for a folder that already exists.

### Docs at s3.dimah.dev

Package homepages, the CLI link, and scaffolded registry entries use https://s3.dimah.dev. 1.x docs are at https://v1.s3.dimah.dev.

### Rename in the object list

`ObjectList` adds Rename to a row when that row's source can rename it. The name becomes a field. Enter saves, Escape or Cancel restores the name, and leaving the field saves it. F2 starts the rename from the row. Download and Copy link then send the saved name.

### The object list is one tab stop

`ObjectList` takes one Tab however many entries it shows, reads the selection count out, and stops drawing every entry while an upload reports progress.

- **One tab stop.** Tab lands on the entry that last had focus, or the first one. Tab and Shift+Tab go through that entry's checkbox, menu, and actions, then leave the list.
- **ArrowLeft and ArrowRight** move between a row's checkbox, name, and menu in the list view. In the grid they still move between tiles.
- **F2** renames the focused entry from any of its controls.
- **Selection count.** The list's polite live region is mounted with the list and reads "{count} selected" each time the count changes, also the first time.
- **Fewer renders.** `ObjectListRow` and `ObjectListTile` are memoized. An entry draws again when it changes, when its selection, rename, or tab stop does, or when a `render*` function does. Upload progress, downloads, and deletes elsewhere in the list leave it alone.
- **`data-entry-key`** on each row and tile holds `entry.key`.
- **`ObjectListCheckbox`** takes `tabIndex`.

### Breaking changes

- **Reach an entry's checkbox and menu from the entry.** They have `tabIndex={-1}`, and so does an `ObjectListItemMenu` inside an entry. Update tests that tab through the rows. Give your own controls in `renderActions` `tabIndex={-1}` too, so Tab lands on the entry and not on them.
- **Keep `render*` functions in step with the state they read.** A memoized entry calls `renderActions`, `renderDescription`, and `renderMeta` again only when the function changes. Define them outside the component, or with `useCallback` and the state they read.
- **The selection bar's count has no `aria-live`.** The list's own live region reads it. A bar of your own that read the count out can drop its live region.

### Sturdier list, delete, and upload components

The families fix their focus, state, and labelling edge cases, and a few names now match their siblings.

- **`FileTypeGlyph`** labels a file with its own type: `song.flac` reads `flac` and `scan.tiff` reads `tiff`, where they read `mp3` and `png`. The styles come straight from `react-file-icon`.
- **Deletes show at once.** `DeleteTrigger`, `ObjectCard`, and the file menu show a delete as running from the moment its key is claimed, also while `beforeDelete` runs. `DeleteTrigger` sets `data-phase`.
- **`Delete` leaves no rejection unhandled.** A throw from `onDeleted` goes to `reportError`, and the dialog still closes. `confirm()` never rejects.
- **Per-request `onDeleted`.** `request(targets, { onDeleted })` runs after the root's `onDeleted`, once that request's delete settles.
- **Icon-size triggers.** `DownloadTrigger` and `DeleteTrigger` with an `icon*` size show the icon alone, and the spinner while they run. `ObjectCard` uses them, so its actions show the busy state.
- **Upload.**
  - `UploadField` queues its calls, so a new pick never cancels the files still uploading into the value.
  - Inside a field, `UploadStatus` shows the one file left as its own card.
  - `AvatarUpload` drops the upload's preview once `objectKey` moves to another image, such as when the photo is removed.
  - Focus that leaves a removed card skips elements that cannot take it.
- **`ObjectImage`** signs a URL that fails to load again once, as for one that expired while the tab slept, before it shows `fallback`. Its `ref` reaches the `<img>`, and the `ref` of `DownloadProgress` reaches its progressbar.
- **`ObjectList`.**
  - A rename whose save lands after another rename started leaves the newer field open, and a save that fails on blur no longer pulls focus back.
  - A file row that neither opens nor selects still takes the arrow keys, F2, and focus after a rename or delete.
  - With a `persist` selection, the selection bar sits under the path instead of replacing it, so you can change folders while you pick.
  - A folder that a bulk delete removes leaves the selection.
  - Ctrl+A or Cmd+A follows the keyboard layout.
- **Toasts** name the file when an upload, download, or delete fails, and the upload progress toast reads "{loaded} of {total}" in your language.

### Breaking changes

- **`useDeleteContext()`.** `pending` is now `confirmation`, and `cancel` is now `dismiss`. The new `isDeleting` is `true` while the confirmed delete runs, so a custom dialog no longer tracks its own busy state. The `DeleteConfirmation` type names the request.
- **Rename `NewFolderControl` to `ObjectListNewFolder`**, and `NewFolderControlProps` to `ObjectListNewFolderProps`.
- **`ObjectList` `loadMore` is now `pagination`** (`"auto"` or `"button"`), so it no longer shares a name with `list.loadMore()`. The context field is renamed too, and `ObjectListPagination` names its type.
- **`ObjectListContextValue.cancelRename(focus?)` is now `endRename(key, focus?)`.** It closes the field only while `key` is the entry being renamed.
- **`FileAttachment`.** An error card without `error` or `description` reads "Failed" instead of "Upload failed".
- **Translations.** `"{loaded} of {total}"` now has the note `transfer progress` (it was `download progress`). `"Failed"` (note `status`) is new.

### UploadField holds its limit on every call

`UploadField` enforces `maxFiles` through the hook, so code outside the field no longer pushes it past its limit.

- **Every entry point.** The Retry action of an `UploadToasts`, `usePasteFiles(upload)`, and your own `upload.open()` or `upload.handleFiles()` take only the files that still fit, like the field's own parts. The field sets a `useUploadLimit` on the hook while it is mounted.
- **Calls still preparing count.** Two quick picks or drops never take the same room, and `useUploadFieldContext().remaining` counts the files of calls still preparing, so the field shows as full from the moment its last room is taken.
- **One retry call.** A retry in the field sends the failed files that fit as one call, so `beforeUpload`, `onUploadStart`, and `onSettled` run once.
- **Full fields.** The retry actions of `UploadStatus` and `UploadFileList` stay focusable but are `aria-disabled`. A call through the field's `upload` is rejected with `TOO_MANY_FILES` instead of ignored.
- **`FileAttachment` `retryDisabled`** shows the retry action as unavailable: focusable, `aria-disabled`, and inert.

### Search reaches every folder

A search in the file list finds files in the open folder and every folder below it, or everywhere, and each result says where it lives. Search matches the same way in the database, in memory, and in the highlight: case, accents, and look-alike letters do not count. `@dimah-s3/db` moves to schema `2.3.0`, which you create on a new database. Each package changelog lists its own changes, and [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade) covers the schema.

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `dbObjectSource` sends `recursive` to `GET /db/objects`, which an older `@dimah-s3/db` rejects.
- **Review `authorize` rules that allow some folders and deny others.** A search now lists every folder below the open one with `recursive: true`. See the `@dimah-s3/db` changelog.

### Search that shows where results live

`ObjectList` search works across folders: results say which folder they are in, the matching text is marked, and you can choose where to look.

- **`ObjectListSearchBar`.** While a search is on, `ObjectListHeader` shows it under the bar: "Search in" with the open folder or the root, when the source can search both, and the result count, which the list's live region reads out. Pass `searchBar={false}` to the header to hide it.
- **Results.** A row from another folder starts its second line with `ObjectListLocation` (`Docs › 2024`), and `FileName` marks the match through its new `highlight` prop. Opening a folder result opens its whole path.
- **Show in folder.** The menu of a result leaves the search, opens its folder, and focuses the entry there.
- **`ObjectListSearch`.** The placeholder names where it looks (`Search in “Docs”`), a spinner shows while results load, `/` from the list opens it, and ArrowDown moves into the results.
- **Empty search.** The empty state names where it looked and offers Search everywhere and Clear search.

### Open New folder and a row menu from outside

`useObjectListCommands()` opens list UI that your own shortcut or menu cannot reach by itself. Pass the object to `ObjectList` as `commands`.

- **`startNewFolder()`.** Opens the New folder name field. It does nothing when the source has no `createFolder`.
- **`openMenu(entryKey)`.** Opens that row's menu. It does nothing when the entry is not on screen.
- **Right-click.** On a row with the default menu, the browser menu stays closed and the row menu opens.

### Search opens on slash, not on Shift+/

`ObjectList` opens its search on `/`. Shift+/ stays with your page, so `?` and the Persian «؟» can be your own shortcut.

- **`/`.** The slash character opens search from the list, on any key, including when a layout types it with Shift.
- **The unshifted slash key.** A layout that types a character outside ASCII there still opens search. A layout that types another ASCII character, such as `.` on a Persian layout, keeps that character.
- **Shift+slash.** `?` and «؟» do not open search.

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

### Entry menu, a smaller list context, and named icon buttons

`ObjectList` calls its row menu `ObjectListEntryMenu` and shares a smaller, documented context with parts of your own. Icon-size triggers keep an accessible name, Copy link works in Safari, and registry items install the 2.x packages.

- **Registry items install 2.x.** Every item pins `@dimah-s3/core` and `@dimah-s3/react` to the 2.x line, so `shadcn add` never installs another major next to the copied source. The items need a shadcn project on a Base UI style; the npm package bundles its primitives and works anywhere.
- **`ObjectListEntryMenuItem`.** A row for the `children` of `ObjectListEntryMenu`, with `onClick`, `disabled`, and `destructive`. Use it for a row that `actions` cannot describe.
- **Entry menu names.** The menu button of a row is named after its entry, "Actions for report.pdf", in place of "File actions" and "Folder actions". Tests that find the button by name need the new one.
- **Copy link in Safari.** The clipboard write starts inside the click, through a `ClipboardItem` that resolves once the URL is signed. Browsers without `ClipboardItem` keep `writeText`.
- **Icon-size triggers keep a name.** `UploadTrigger`, `DownloadTrigger`, and `DeleteTrigger` at an icon `size` render their default label visually hidden, so the button has an accessible name without an `aria-label`. `UploadTrigger` now shows the icon alone at an icon `size`.
- **`AvatarUpload` announces once.** Its live region stays silent while an `UploadToasts` is mounted for the same hook, which reads the same messages out.
- **Translated accessible names.** The breadcrumb navigation is named "Folder path" through the translations. The spinner inside a busy New folder, Rename, Load more, or bulk Delete button is hidden from assistive technology, so the button keeps its own name.
- **`onDismissed` on a delete request.** `request(targets, { onDismissed })` from `useDeleteContext()` runs when the confirm dialog closes without deleting, or another request replaces it. The bulk Delete button of `ObjectList` is no longer busy for keys whose dialog was dismissed.
- **`ObjectListRow` and `ObjectListTile` provide their entry.** The default menu works on a row that `renderEntry` returns.
- **Prop types.** Every exported component has an exported `*Props` type: `ObjectListBreadcrumbProps`, `ObjectListBulkDeleteProps`, `ObjectListCheckboxProps`, `ObjectListContentProps`, `ObjectListSelectAllProps`, `ObjectListSortMenuProps`, `ObjectListUploadStatusProps`, `ObjectListUsageProps`, and `ObjectListViewToggleProps` are new. `ObjectListBulkDelete` and `DismissAttachmentAction` take a `className`.
- **Declarations without `react-file-icon`.** The published types no longer import `react-file-icon`, which ships none, so `skipLibCheck: false` passes.
- **`useToastOwner` without a bundler.** It no longer reads `process` where there is none.

### Breaking changes

- **Rename `ObjectListItemMenu` to `ObjectListEntryMenu`.**
  - `ObjectListItemMenuProps` → `ObjectListEntryMenuProps`.
  - `ObjectListMenuAction` → `ObjectListEntryMenuAction`.
  - `data-slot="object-list-item-menu"` → `data-slot="object-list-entry-menu"`.
  - The registry file `list/object-list-item-menu.tsx` → `list/object-list-entry-menu.tsx`.
  - Pass `ObjectListEntryMenuItem` children in place of your own `DropdownMenuItem`.
- **Read less from `useObjectListContext()`.** It returns `list`, `selection`, `upload`, `download`, `share`, `delete`, `toasts`, `announce`, `view`, `setView`, `rootLabel`, `startNewFolder`, `startRename`, and `revealEntry`.
  - `label` → `rootLabel`.
  - `setNewFolderOpen(true)` → `startNewFolder()`. `newFolderOpen` is removed; the field closes itself.
  - `sizing`, `showBreadcrumb`, `selectionActions`, `empty`, `pagination`, `onOpenItem`, `renamingKey`, `endRename`, and the four `render*` functions are removed from the context. Read them from the props you pass to `ObjectList`.
- **Rename the type `ObjectListPagination` to `ObjectListPaginationMode`.**
- **Rename `AvatarUpload` `onChange` to `onUploaded`.** It still runs once per uploaded image with the `UploadResult`.
- **Rename `ObjectListSearch` `delay` to `debounceMs`.**
- **Remove your `--dimah-s3-accent` and `--dimah-s3-primary-foreground` overrides.** No component read these tokens. The `*-dimah-s3-accent` and `*-dimah-s3-primary-foreground` utilities are removed with them.
- **Give `CircleProgress` a `fileName` or a `label`.** The type requires one of them, since they name the progress bar.
- **Drop `onRetry` and `retryDisabled` from `ObjectCard`, and `children` from `DownloadProgress`.** They never had an effect, and the types no longer accept them.
- **Update these translation keys.** A key is its English text and note, so a changed note is a new key.
  - `"You can upload {count} files(dropzone hint)"`, `"Each up to {size}(dropzone hint)"`, and `"Up to {size}(dropzone hint)"` end with a period: `"You can upload {count} files.(dropzone hint)"`, `"Each up to {size}.(dropzone hint)"`, `"Up to {size}.(dropzone hint)"`. The hint joins whole sentences with a space.
  - `", (list separator)"` is new. It separates the accepted types in `"Accepted {types}.(dropzone hint)"`.
  - `"Upload failed(status)"` → `"Upload failed(upload status)"`, and `"All {count} files uploaded(status)"` → `"All {count} files uploaded(upload status)"`.
  - `"Upload progress(progress)"` → `"Upload progress(upload progress)"`.
  - `"Failed(status)"` → `"Failed(attachment status)"`.
  - `"This link works while you can access this file."` and the eight `"Expires in …"` keys move from the note `object list menu` to `share link`.
  - The rename field uses `"Folder name(object list rename)"`, `"Enter a folder name(object list rename)"`, and `"Save name(object list rename)"` for its submit button, in place of the new-folder and menu keys.
  - `"Actions for {name}(object list menu)"` and `"Folder path(object list)"` are new.

### Folder rows show what they hold

A folder row shows how many files it holds and how large it is, on the same line a file uses for its size and date.

- **The whole folder.** The count and the bytes include that folder and every folder below it. An empty folder is `0`. `memoryObjectSource` measures the records it holds. `GET /db/objects` sends `size` and `objectCount` on each folder of the page. The list's `usage` stays the whole scope.
- **`db.objects.usage(scope)`.** Still sums the scope. Pass `{ folderId, recursive: true }` to sum one folder yourself.
- **`ObjectListFolder`.** `size` and `objectCount` are optional. Leave them out when a source does not know, and the line stays empty.
- **Your own second line.** `renderDescription` still replaces it.

### Compact usage ring

`ObjectListUsage` shows the catalog total as a text-sized ring beside the bytes and the file count. Hover, focus, or click the ring to read the percent of the cap.

- **The line stays the catalog.** `list.usage` from `dbObjectSource` and `memoryObjectSource` is every record, in every folder. `maxBytes` and `maxFiles` are the scope caps. Pass `usage` to show a different total, such as one folder. `null` hides the line.
- **The ring follows bytes.** When `maxBytes` is set, the ring is the byte cap. It uses `maxFiles` only when there is no byte cap. The line uses the destructive color when either cap is reached.
- **`children`.** Replaces the ring and the line. A function receives `ObjectListUsageState`. `ObjectListUsageMeter` is the ring.

### Move, folder delete, thumbnails, and folder drops in ObjectList

`ObjectList` moves entries, deletes folders with what they hold, shows image thumbnails, and keeps the folders of a dropped folder. Each turns on from the source or a prop.

- **Move.** When the source has `moveFile` or `moveFolder`, entries have **Move to…** in their menu and the selection bar has **Move**. The Move dialog opens in the open folder; browse to a folder and choose **Move here**. A folder cannot be opened in the dialog while it moves. A row dragged onto a folder row, or onto the root or the parent in the path, moves there, and a selected row takes the selection with it. `ObjectListBulkMove` is the Move button for a selection bar of your own, and `startMove(entries, { trigger })` on `useObjectListContext()` opens the dialog.
- **Folder delete.** With `delete` and a source that has `deleteFolder`, folders have Delete in their menu and join a bulk delete. After the one confirmation, `listFolderKeys` names each folder's files, `delete` removes them with the selected files in one request, and `deleteFolder` removes each folder whose files all went. A folder with a file that failed stays.
- **The Delete key.** Delete, or Cmd+Backspace on a Mac, asks to delete the selection, else the focused entry.
- **`thumbnails`.** `thumbnails={{ route }}` signs a picture for each PNG, JPEG, GIF, WebP, AVIF, SVG, BMP, or ICO file without a `previewUrl`, once its row or tile comes into view, and signs it again before it expires. Pass `api` without an `S3Provider`. `ObjectListThumbnails` is its type.
- **Dropped folders keep their folders.** With `uploadOptions` and `createFolder` on the source, the folders inside a dropped folder are found by name below the folder it lands in, or created as their first file starts, and their files upload there. An `UploadDropzone` inside the list does the same.
- **Delete requests carry their own copy and work.** `request(targets, options)` from `useDeleteContext()` takes `title` and `description` for the dialog, and `run(remove)` to delete in place of the targets, such as a folder and its files; `targets` may then be empty. The dialog stays busy until `run` settles. `DeleteTargetsFn` is the type of `remove`.

### Breaking changes

- **Move `resolveFolderKeys` to the source as `listFolderKeys`, and add `deleteFolder`.** `ObjectList` no longer takes `resolveFolderKeys`. `dbObjectSource` sets both, and `memoryObjectSource` sets `listFolderKeys`. Without `deleteFolder`, folders have no Delete and stay out of a bulk delete.

### ObjectList fits phones and touch screens

`ObjectList` keeps its header on one row on a phone, gives the rename field room, and sizes its controls for a finger on a touch screen.

- **One header row.** The path keeps 6rem instead of 11rem, so the controls stay beside it down to a narrow phone. `ObjectListViewToggle` shows one button under a 28rem header: the view to switch to.
- **Rename field.** In a tile the field takes the whole width, with Cancel and a filled Save under it. In a row the menu steps aside while the name is a field.
- **Touch sizes.** On a coarse pointer, the header's controls are 32px, the row menu and the rename buttons 36px, and the rows of the Move dialog 44px. The path and the dialog's buttons grow too.
- **No zoom on focus.** The rename, New folder, and search fields use 16px text on small screens, so iOS does not zoom the page when one takes focus.

### A plugin SDK for third-party plugins

Plugins get resolved routes, in-process calls behind the guards, their own error codes, a client typed by the server, and a test kit. Each package changelog lists its own changes. The [Plugins](https://s3.dimah.dev/docs/server/plugins) guide builds one end to end, and [Testing](https://s3.dimah.dev/docs/server/testing) covers `@dimah-s3/server/testing`. The [upgrade guide](https://s3.dimah.dev/docs/migration-2-0#update-plugins) lists what a plugin written for an earlier beta changes.

### Toaster, toast, and Attachment parts with props of their own

The npm exports that render shadcn primitives take props `@dimah-s3/ui` defines, so a primitive update cannot change them.

- **`Toaster`.** Takes `limit` (default `3`), `timeout` (default `5000` ms, `0` keeps toasts open), and optional `children`. `ToasterProps` is its type.
- **`toast`.** `toast.add(options)` returns an id, `toast.update(id, options)` changes an open toast, and `toast.close(id?)` closes one or every toast. `ToastOptions` holds `title`, `description`, `type` (`ToastType`), `timeout`, `priority`, `action`, and `onClose`.
- **`AttachmentGroup`, `AttachmentAction`, and `AttachmentTrigger`.** Their props are `AttachmentGroupProps` (a `<div>`), `AttachmentActionProps` (a `<button>` plus `focusableWhenDisabled`), and `AttachmentTriggerProps` (a `<button>`, or the element `render` returns).
- **`AttachmentState`.** The union `"idle" | "uploading" | "processing" | "error" | "done"`, no longer read from the shadcn Attachment.
- **`useToastOwner` for your own toasts.** Call it in a toast component built on another library, and show toasts only while it returns `true`: the `ObjectList` built-in toasts step aside. `UseToastOwnerOptions` is the type of its `{ weak }` options.

### Breaking changes

- **Pass `action: { label, onClick }` to `toast.add`.** `actionProps` is replaced. `toast.promise`, `toast.subscribe`, and `data` are removed; show a loading toast with `type: "loading"` and `timeout: 0`, then `toast.update` it.
- **Drop `toastManager` from `<Toaster>`.** It takes only `limit`, `timeout`, and `children`.
- **Style `AttachmentAction` with `className`.** It no longer takes the Button `variant` and `size` props.

### Pause and resume in the upload family

`UploadStatus`, `UploadFileList`, `UploadToasts`, and `AvatarUpload` show paused files and resume them through `upload.resume`.

- **Pause in `UploadStatus`.** It appears while a multipart upload is in flight, since that upload resumes from its uploaded parts, and calls `upload.pause()`.
- **Paused files.** A paused file reads "Paused", keeps its progress ring, and has a resume action next to cancel. Once every file in flight is paused, the multi-file summary reads "{percent}% · Paused" and offers resume for all of them; dismiss waits until the queue settles.
- **`UploadToasts`.** While the queue is paused, the progress toast reads "Upload paused" with a Resume action, and the result toast waits until the queue settles.
- **`AvatarUpload`.** A paused image keeps its preview and its progress ring, and the live region says "Paused".
- **Translations.** New keys: "Paused" (note `upload status`), "Resume" (`upload control`), "Resume {name}" (`attachment action`), "Upload paused" (`toast`), and "Resume" (`toast action`).

### Breaking changes

- **Expect Pause in `UploadStatus` to keep files in the queue.** It calls `upload.pause()` in place of `upload.detach()`, so the files stay, paused, until resumed or cancelled. It shows for a multipart upload with or without an `uploadStore`, and no longer for a smaller file that would start over. Call `upload.detach()` from your own control to stop and clear the queue.

## @dimah-s3/ui@2.0.0-beta.14 (beta)

### Move, folder delete, thumbnails, and folder drops in ObjectList

`ObjectList` moves entries, deletes folders with what they hold, shows image thumbnails, and keeps the folders of a dropped folder. Each turns on from the source or a prop.

- **Move.** When the source has `moveFile` or `moveFolder`, entries have **Move to…** in their menu and the selection bar has **Move**. The Move dialog opens in the open folder; browse to a folder and choose **Move here**. A folder cannot be opened in the dialog while it moves. A row dragged onto a folder row, or onto the root or the parent in the path, moves there, and a selected row takes the selection with it. `ObjectListBulkMove` is the Move button for a selection bar of your own, and `startMove(entries, { trigger })` on `useObjectListContext()` opens the dialog.
- **Folder delete.** With `delete` and a source that has `deleteFolder`, folders have Delete in their menu and join a bulk delete. After the one confirmation, `listFolderKeys` names each folder's files, `delete` removes them with the selected files in one request, and `deleteFolder` removes each folder whose files all went. A folder with a file that failed stays.
- **The Delete key.** Delete, or Cmd+Backspace on a Mac, asks to delete the selection, else the focused entry.
- **`thumbnails`.** `thumbnails={{ route }}` signs a picture for each PNG, JPEG, GIF, WebP, AVIF, SVG, BMP, or ICO file without a `previewUrl`, once its row or tile comes into view, and signs it again before it expires. Pass `api` without an `S3Provider`. `ObjectListThumbnails` is its type.
- **Dropped folders keep their folders.** With `uploadOptions` and `createFolder` on the source, the folders inside a dropped folder are found by name below the folder it lands in, or created as their first file starts, and their files upload there. An `UploadDropzone` inside the list does the same.
- **Delete requests carry their own copy and work.** `request(targets, options)` from `useDeleteContext()` takes `title` and `description` for the dialog, and `run(remove)` to delete in place of the targets, such as a folder and its files; `targets` may then be empty. The dialog stays busy until `run` settles. `DeleteTargetsFn` is the type of `remove`.

### Breaking changes

- **Move `resolveFolderKeys` to the source as `listFolderKeys`, and add `deleteFolder`.** `ObjectList` no longer takes `resolveFolderKeys`. `dbObjectSource` sets both, and `memoryObjectSource` sets `listFolderKeys`. Without `deleteFolder`, folders have no Delete and stay out of a bulk delete.

### ObjectList fits phones and touch screens

`ObjectList` keeps its header on one row on a phone, gives the rename field room, and sizes its controls for a finger on a touch screen.

- **One header row.** The path keeps 6rem instead of 11rem, so the controls stay beside it down to a narrow phone. `ObjectListViewToggle` shows one button under a 28rem header: the view to switch to.
- **Rename field.** In a tile the field takes the whole width, with Cancel and a filled Save under it. In a row the menu steps aside while the name is a field.
- **Touch sizes.** On a coarse pointer, the header's controls are 32px, the row menu and the rename buttons 36px, and the rows of the Move dialog 44px. The path and the dialog's buttons grow too.
- **No zoom on focus.** The rename, New folder, and search fields use 16px text on small screens, so iOS does not zoom the page when one takes focus.

### A plugin SDK for third-party plugins

Plugins get resolved routes, in-process calls behind the guards, their own error codes, a client typed by the server, and a test kit. Each package changelog lists its own changes. The [Plugins](https://s3.dimah.dev/docs/server/plugins) guide builds one end to end, and [Testing](https://s3.dimah.dev/docs/server/testing) covers `@dimah-s3/server/testing`. The [upgrade guide](https://s3.dimah.dev/docs/migration-2-0#update-plugins) lists what a plugin written for an earlier beta changes.

### Toaster, toast, and Attachment parts with props of their own

The npm exports that render shadcn primitives take props `@dimah-s3/ui` defines, so a primitive update cannot change them.

- **`Toaster`.** Takes `limit` (default `3`), `timeout` (default `5000` ms, `0` keeps toasts open), and optional `children`. `ToasterProps` is its type.
- **`toast`.** `toast.add(options)` returns an id, `toast.update(id, options)` changes an open toast, and `toast.close(id?)` closes one or every toast. `ToastOptions` holds `title`, `description`, `type` (`ToastType`), `timeout`, `priority`, `action`, and `onClose`.
- **`AttachmentGroup`, `AttachmentAction`, and `AttachmentTrigger`.** Their props are `AttachmentGroupProps` (a `<div>`), `AttachmentActionProps` (a `<button>` plus `focusableWhenDisabled`), and `AttachmentTriggerProps` (a `<button>`, or the element `render` returns).
- **`AttachmentState`.** The union `"idle" | "uploading" | "processing" | "error" | "done"`, no longer read from the shadcn Attachment.
- **`useToastOwner` for your own toasts.** Call it in a toast component built on another library, and show toasts only while it returns `true`: the `ObjectList` built-in toasts step aside. `UseToastOwnerOptions` is the type of its `{ weak }` options.

### Breaking changes

- **Pass `action: { label, onClick }` to `toast.add`.** `actionProps` is replaced. `toast.promise`, `toast.subscribe`, and `data` are removed; show a loading toast with `type: "loading"` and `timeout: 0`, then `toast.update` it.
- **Drop `toastManager` from `<Toaster>`.** It takes only `limit`, `timeout`, and `children`.
- **Style `AttachmentAction` with `className`.** It no longer takes the Button `variant` and `size` props.

### Pause and resume in the upload family

`UploadStatus`, `UploadFileList`, `UploadToasts`, and `AvatarUpload` show paused files and resume them through `upload.resume`.

- **Pause in `UploadStatus`.** It appears while a multipart upload is in flight, since that upload resumes from its uploaded parts, and calls `upload.pause()`.
- **Paused files.** A paused file reads "Paused", keeps its progress ring, and has a resume action next to cancel. Once every file in flight is paused, the multi-file summary reads "{percent}% · Paused" and offers resume for all of them; dismiss waits until the queue settles.
- **`UploadToasts`.** While the queue is paused, the progress toast reads "Upload paused" with a Resume action, and the result toast waits until the queue settles.
- **`AvatarUpload`.** A paused image keeps its preview and its progress ring, and the live region says "Paused".
- **Translations.** New keys: "Paused" (note `upload status`), "Resume" (`upload control`), "Resume {name}" (`attachment action`), "Upload paused" (`toast`), and "Resume" (`toast action`).

### Breaking changes

- **Expect Pause in `UploadStatus` to keep files in the queue.** It calls `upload.pause()` in place of `upload.detach()`, so the files stay, paused, until resumed or cancelled. It shows for a multipart upload with or without an `uploadStore`, and no longer for a smaller file that would start over. Call `upload.detach()` from your own control to stop and clear the queue.

## @dimah-s3/ui@2.0.0-beta.13 (beta)

### Folder rows show what they hold

A folder row shows how many files it holds and how large it is, on the same line a file uses for its size and date.

- **The whole folder.** The count and the bytes include that folder and every folder below it. An empty folder is `0`. `memoryObjectSource` measures the records it holds. `GET /db/objects` sends `size` and `objectCount` on each folder of the page. The list's `usage` stays the whole scope.
- **`db.objects.usage(scope)`.** Still sums the scope. Pass `{ folderId, recursive: true }` to sum one folder yourself.
- **`ObjectListFolder`.** `size` and `objectCount` are optional. Leave them out when a source does not know, and the line stays empty.
- **Your own second line.** `renderDescription` still replaces it.

### Compact usage ring

`ObjectListUsage` shows the catalog total as a text-sized ring beside the bytes and the file count. Hover, focus, or click the ring to read the percent of the cap.

- **The line stays the catalog.** `list.usage` from `dbObjectSource` and `memoryObjectSource` is every record, in every folder. `maxBytes` and `maxFiles` are the scope caps. Pass `usage` to show a different total, such as one folder. `null` hides the line.
- **The ring follows bytes.** When `maxBytes` is set, the ring is the byte cap. It uses `maxFiles` only when there is no byte cap. The line uses the destructive color when either cap is reached.
- **`children`.** Replaces the ring and the line. A function receives `ObjectListUsageState`. `ObjectListUsageMeter` is the ring.

## @dimah-s3/ui@2.0.0-beta.12 (beta)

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

### Entry menu, a smaller list context, and named icon buttons

`ObjectList` calls its row menu `ObjectListEntryMenu` and shares a smaller, documented context with parts of your own. Icon-size triggers keep an accessible name, Copy link works in Safari, and registry items install the 2.x packages.

- **Registry items install 2.x.** Every item pins `@dimah-s3/core` and `@dimah-s3/react` to the 2.x line, so `shadcn add` never installs another major next to the copied source. The items need a shadcn project on a Base UI style; the npm package bundles its primitives and works anywhere.
- **`ObjectListEntryMenuItem`.** A row for the `children` of `ObjectListEntryMenu`, with `onClick`, `disabled`, and `destructive`. Use it for a row that `actions` cannot describe.
- **Entry menu names.** The menu button of a row is named after its entry, "Actions for report.pdf", in place of "File actions" and "Folder actions". Tests that find the button by name need the new one.
- **Copy link in Safari.** The clipboard write starts inside the click, through a `ClipboardItem` that resolves once the URL is signed. Browsers without `ClipboardItem` keep `writeText`.
- **Icon-size triggers keep a name.** `UploadTrigger`, `DownloadTrigger`, and `DeleteTrigger` at an icon `size` render their default label visually hidden, so the button has an accessible name without an `aria-label`. `UploadTrigger` now shows the icon alone at an icon `size`.
- **`AvatarUpload` announces once.** Its live region stays silent while an `UploadToasts` is mounted for the same hook, which reads the same messages out.
- **Translated accessible names.** The breadcrumb navigation is named "Folder path" through the translations. The spinner inside a busy New folder, Rename, Load more, or bulk Delete button is hidden from assistive technology, so the button keeps its own name.
- **`onDismissed` on a delete request.** `request(targets, { onDismissed })` from `useDeleteContext()` runs when the confirm dialog closes without deleting, or another request replaces it. The bulk Delete button of `ObjectList` is no longer busy for keys whose dialog was dismissed.
- **`ObjectListRow` and `ObjectListTile` provide their entry.** The default menu works on a row that `renderEntry` returns.
- **Prop types.** Every exported component has an exported `*Props` type: `ObjectListBreadcrumbProps`, `ObjectListBulkDeleteProps`, `ObjectListCheckboxProps`, `ObjectListContentProps`, `ObjectListSelectAllProps`, `ObjectListSortMenuProps`, `ObjectListUploadStatusProps`, `ObjectListUsageProps`, and `ObjectListViewToggleProps` are new. `ObjectListBulkDelete` and `DismissAttachmentAction` take a `className`.
- **Declarations without `react-file-icon`.** The published types no longer import `react-file-icon`, which ships none, so `skipLibCheck: false` passes.
- **`useToastOwner` without a bundler.** It no longer reads `process` where there is none.

### Breaking changes

- **Rename `ObjectListItemMenu` to `ObjectListEntryMenu`.**
  - `ObjectListItemMenuProps` → `ObjectListEntryMenuProps`.
  - `ObjectListMenuAction` → `ObjectListEntryMenuAction`.
  - `data-slot="object-list-item-menu"` → `data-slot="object-list-entry-menu"`.
  - The registry file `list/object-list-item-menu.tsx` → `list/object-list-entry-menu.tsx`.
  - Pass `ObjectListEntryMenuItem` children in place of your own `DropdownMenuItem`.
- **Read less from `useObjectListContext()`.** It returns `list`, `selection`, `upload`, `download`, `share`, `delete`, `toasts`, `announce`, `view`, `setView`, `rootLabel`, `startNewFolder`, `startRename`, and `revealEntry`.
  - `label` → `rootLabel`.
  - `setNewFolderOpen(true)` → `startNewFolder()`. `newFolderOpen` is removed; the field closes itself.
  - `sizing`, `showBreadcrumb`, `selectionActions`, `empty`, `pagination`, `onOpenItem`, `resolveFolderKeys`, `renamingKey`, `endRename`, and the four `render*` functions are removed from the context. Read them from the props you pass to `ObjectList`.
- **Rename the type `ObjectListPagination` to `ObjectListPaginationMode`.**
- **Rename `AvatarUpload` `onChange` to `onUploaded`.** It still runs once per uploaded image with the `UploadResult`.
- **Rename `ObjectListSearch` `delay` to `debounceMs`.**
- **Remove your `--dimah-s3-accent` and `--dimah-s3-primary-foreground` overrides.** No component read these tokens. The `*-dimah-s3-accent` and `*-dimah-s3-primary-foreground` utilities are removed with them.
- **Give `CircleProgress` a `fileName` or a `label`.** The type requires one of them, since they name the progress bar.
- **Drop `onRetry` and `retryDisabled` from `ObjectCard`, and `children` from `DownloadProgress`.** They never had an effect, and the types no longer accept them.
- **Update these translation keys.** A key is its English text and note, so a changed note is a new key.
  - `"You can upload {count} files(dropzone hint)"`, `"Each up to {size}(dropzone hint)"`, and `"Up to {size}(dropzone hint)"` end with a period: `"You can upload {count} files.(dropzone hint)"`, `"Each up to {size}.(dropzone hint)"`, `"Up to {size}.(dropzone hint)"`. The hint joins whole sentences with a space.
  - `", (list separator)"` is new. It separates the accepted types in `"Accepted {types}.(dropzone hint)"`.
  - `"Upload failed(status)"` → `"Upload failed(upload status)"`, and `"All {count} files uploaded(status)"` → `"All {count} files uploaded(upload status)"`.
  - `"Upload progress(progress)"` → `"Upload progress(upload progress)"`.
  - `"Failed(status)"` → `"Failed(attachment status)"`.
  - `"This link works while you can access this file."` and the eight `"Expires in …"` keys move from the note `object list menu` to `share link`.
  - The rename field uses `"Folder name(object list rename)"`, `"Enter a folder name(object list rename)"`, and `"Save name(object list rename)"` for its submit button, in place of the new-folder and menu keys.
  - `"Actions for {name}(object list menu)"` and `"Folder path(object list)"` are new.

## @dimah-s3/ui@2.0.0-beta.11 (beta)

### Open New folder and a row menu from outside

`useObjectListCommands()` opens list UI that your own shortcut or menu cannot reach by itself. Pass the object to `ObjectList` as `commands`.

- **`startNewFolder()`.** Opens the New folder name field. It does nothing when the source has no `createFolder`.
- **`openMenu(entryKey)`.** Opens that row's menu. It does nothing when the entry is not on screen.
- **Right-click.** On a row with the default menu, the browser menu stays closed and the row menu opens.

### Search opens on slash, not on Shift+/

`ObjectList` opens its search on `/`. Shift+/ stays with your page, so `?` and the Persian «؟» can be your own shortcut.

- **`/`.** The slash character opens search from the list, on any key, including when a layout types it with Shift.
- **The unshifted slash key.** A layout that types a character outside ASCII there still opens search. A layout that types another ASCII character, such as `.` on a Persian layout, keeps that character.
- **Shift+slash.** `?` and «؟» do not open search.

## @dimah-s3/ui@2.0.0-beta.9 (beta)

### Search reaches every folder

A search in the file list finds files in the open folder and every folder below it, or everywhere, and each result says where it lives. Search matches the same way in the database, in memory, and in the highlight: case, accents, and look-alike letters do not count. `@dimah-s3/db` moves to schema `2.2.0`, which you create on a new database. Each package changelog lists its own changes, and [Upgrade the database](https://s3.dimah.dev/docs/db/upgrade) covers the schema.

### Breaking changes

- **Keep every `@dimah-s3/*` package on the same version.** `dbObjectSource` sends `recursive` to `GET /db/objects`, which an older `@dimah-s3/db` rejects.
- **Review `authorize` rules that allow some folders and deny others.** A search now lists every folder below the open one with `recursive: true`. See the `@dimah-s3/db` changelog.

### Search that shows where results live

`ObjectList` search works across folders: results say which folder they are in, the matching text is marked, and you can choose where to look.

- **`ObjectListSearchBar`.** While a search is on, `ObjectListHeader` shows it under the bar: "Search in" with the open folder or the root, when the source can search both, and the result count, which the list's live region reads out. Pass `searchBar={false}` to the header to hide it.
- **Results.** A row from another folder starts its second line with `ObjectListLocation` (`Docs › 2024`), and `FileName` marks the match through its new `highlight` prop. Opening a folder result opens its whole path.
- **Show in folder.** The menu of a result leaves the search, opens its folder, and focuses the entry there.
- **`ObjectListSearch`.** The placeholder names where it looks (`Search in “Docs”`), a spinner shows while results load, `/` from the list opens it, and ArrowDown moves into the results.
- **Empty search.** The empty state names where it looked and offers Search everywhere and Clear search.

## @dimah-s3/ui@2.0.0-beta.5 (beta)

### The object list is one tab stop

`ObjectList` takes one Tab however many entries it shows, reads the selection count out, and stops drawing every entry while an upload reports progress.

- **One tab stop.** Tab lands on the entry that last had focus, or the first one. Tab and Shift+Tab go through that entry's checkbox, menu, and actions, then leave the list.
- **ArrowLeft and ArrowRight** move between a row's checkbox, name, and menu in the list view. In the grid they still move between tiles.
- **F2** renames the focused entry from any of its controls.
- **Selection count.** The list's polite live region is mounted with the list and reads "{count} selected" each time the count changes, also the first time.
- **Fewer renders.** `ObjectListRow` and `ObjectListTile` are memoized. An entry draws again when it changes, when its selection, rename, or tab stop does, or when a `render*` function does. Upload progress, downloads, and deletes elsewhere in the list leave it alone.
- **`data-entry-key`** on each row and tile holds `entry.key`.
- **`ObjectListCheckbox`** takes `tabIndex`.

### Breaking changes

- **Reach an entry's checkbox and menu from the entry.** They have `tabIndex={-1}`, and so does an `ObjectListItemMenu` inside an entry. Update tests that tab through the rows. Give your own controls in `renderActions` `tabIndex={-1}` too, so Tab lands on the entry and not on them.
- **Keep `render*` functions in step with the state they read.** A memoized entry calls `renderActions`, `renderDescription`, and `renderMeta` again only when the function changes. Define them outside the component, or with `useCallback` and the state they read.
- **The selection bar's count has no `aria-live`.** The list's own live region reads it. A bar of your own that read the count out can drop its live region.

### Sturdier list, delete, and upload components

The families fix their focus, state, and labelling edge cases, and a few names now match their siblings.

- **`FileTypeGlyph`** labels a file with its own type: `song.flac` reads `flac` and `scan.tiff` reads `tiff`, where they read `mp3` and `png`. The styles come straight from `react-file-icon`.
- **Deletes show at once.** `DeleteTrigger`, `ObjectCard`, and the file menu show a delete as running from the moment its key is claimed, also while `beforeDelete` runs. `DeleteTrigger` sets `data-phase`.
- **`Delete` leaves no rejection unhandled.** A throw from `onDeleted` goes to `reportError`, and the dialog still closes. `confirm()` never rejects.
- **Per-request `onDeleted`.** `request(targets, { onDeleted })` runs after the root's `onDeleted`, once that request's delete settles.
- **Icon-size triggers.** `DownloadTrigger` and `DeleteTrigger` with an `icon*` size show the icon alone, and the spinner while they run. `ObjectCard` uses them, so its actions show the busy state.
- **Upload.**
  - `UploadField` queues its calls, so a new pick never cancels the files still uploading into the value.
  - Inside a field, `UploadStatus` shows the one file left as its own card.
  - `AvatarUpload` drops the upload's preview once `objectKey` moves to another image, such as when the photo is removed.
  - Focus that leaves a removed card skips elements that cannot take it.
- **`ObjectImage`** signs a URL that fails to load again once, as for one that expired while the tab slept, before it shows `fallback`. Its `ref` reaches the `<img>`, and the `ref` of `DownloadProgress` reaches its progressbar.
- **`ObjectList`.**
  - A rename whose save lands after another rename started leaves the newer field open, and a save that fails on blur no longer pulls focus back.
  - A file row that neither opens nor selects still takes the arrow keys, F2, and focus after a rename or delete.
  - With a `persist` selection, the selection bar sits under the path instead of replacing it, so you can change folders while you pick.
  - A bulk delete resolves the selected folders at once, and a folder it empties leaves the selection.
  - Ctrl+A or Cmd+A follows the keyboard layout.
- **Toasts** name the file when an upload, download, or delete fails, and the upload progress toast reads "{loaded} of {total}" in your language.

### Breaking changes

- **`useDeleteContext()`.** `pending` is now `confirmation`, and `cancel` is now `dismiss`. The new `isDeleting` is `true` while the confirmed delete runs, so a custom dialog no longer tracks its own busy state. The `DeleteConfirmation` type names the request.
- **Rename `NewFolderControl` to `ObjectListNewFolder`**, and `NewFolderControlProps` to `ObjectListNewFolderProps`.
- **`ObjectList` `loadMore` is now `pagination`** (`"auto"` or `"button"`), so it no longer shares a name with `list.loadMore()`. The context field is renamed too, and `ObjectListPagination` names its type.
- **`ObjectListContextValue.cancelRename(focus?)` is now `endRename(key, focus?)`.** It closes the field only while `key` is the entry being renamed.
- **`FileAttachment`.** An error card without `error` or `description` reads "Failed" instead of "Upload failed".
- **Translations.** `"{loaded} of {total}"` now has the note `transfer progress` (it was `download progress`). `"Failed"` (note `status`) is new.

### UploadField holds its limit on every call

`UploadField` enforces `maxFiles` through the hook, so code outside the field no longer pushes it past its limit.

- **Every entry point.** The Retry action of an `UploadToasts`, `usePasteFiles(upload)`, and your own `upload.open()` or `upload.handleFiles()` take only the files that still fit, like the field's own parts. The field sets a `useUploadLimit` on the hook while it is mounted.
- **Calls still preparing count.** Two quick picks or drops never take the same room, and `useUploadFieldContext().remaining` counts the files of calls still preparing, so the field shows as full from the moment its last room is taken.
- **One retry call.** A retry in the field sends the failed files that fit as one call, so `beforeUpload`, `onUploadStart`, and `onSettled` run once.
- **Full fields.** The retry actions of `UploadStatus` and `UploadFileList` stay focusable but are `aria-disabled`. A call through the field's `upload` is rejected with `TOO_MANY_FILES` instead of ignored.
- **`FileAttachment` `retryDisabled`** shows the retry action as unavailable: focusable, `aria-disabled`, and inert.

## @dimah-s3/ui@2.0.0-beta.4 (beta)

### Docs at s3.dimah.dev

Package homepages, the CLI link, and scaffolded registry entries use https://s3.dimah.dev. 1.x docs are at https://v1.s3.dimah.dev.

## @dimah-s3/ui@2.0.0-beta.3 (beta)

### Rename in the object list

`ObjectList` adds Rename to a row when that row's source can rename it. The name becomes a field. Enter saves, Escape or Cancel restores the name, and leaving the field saves it. F2 starts the rename from the row. Download and Copy link then send the saved name.

## @dimah-s3/ui@2.0.0-beta.2 (beta)

### Folder ids in db()

`@dimah-s3/db` schema `2.1.0` addresses a folder by id. An object stores `folderId`. Renaming or moving a folder updates that folder and the cached paths under it. Recreate the database; a `2.0.0` beta database is not upgraded. Details are in each package changelog and in [Upgrade the database](https://v2.s3.dimah.dev/docs/db/upgrade).

### Breaking changes

- **Keep every `@dimah-s3/*` package on this beta.** `folder` on a `db()` object is now `folderId`, and uploads send `clientMetadata.folderId` for a folder that already exists.

## @dimah-s3/ui@2.0.0-beta.0 (beta)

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

### Composable upload, download, and delete families

Each control is now a root plus parts. The root takes the hook return and its parts read it from context, so you place triggers, dropzones, status, and dialogs where your layout needs them.

- **Upload:** `Upload`, `UploadTrigger`, `UploadDropzone`, `UploadDropzoneTrigger`, `UploadStatus`, `UploadFileList`, `UploadFileItem`, and `UploadToasts`.
- **Download:** `Download`, `DownloadTrigger`, `DownloadProgress`, and `DownloadToasts`.
- **Delete:** `Delete`, `DeleteTrigger`, `DeleteConfirmDialog`, and `DeleteToasts`. The `Delete` root owns one confirm dialog, keeps it open until the delete settles, and returns focus when it closes. `request(targets, { note, trigger })` sets where focus goes back.
- **Progress inside the dropzone.** `UploadDropzone` is the drop area, and by default it renders an `UploadDropzoneTrigger` with the `UploadStatus` under it, inside the dashed border. Files dropped anywhere on it upload, also over the status. `UploadDropzoneTrigger` is the button that opens the picker: its default content is an icon, a title that follows the drag ("Drop to upload", or "These files cannot be uploaded"), and the route's limits. Pass `children` to the dropzone to arrange the trigger and the status yourself, or to keep the status outside it. The dropzone sets `data-drag-active`, `data-drag-reject`, and `data-disabled`.
- **`ObjectCard`.** One stored object as a card, with download and delete actions for the hooks you pass, the progress of its fetch download, and a deleting state. It is also the registry item `object-card`.
- **One card for several files.** `UploadStatus` shows several files as one card: a summary with the overall progress ring, the count, and the time left (or the result with its total size), then a row for each file, scrolling past 20rem. A finished summary shows a green check.
- **No duplicates in `UploadField`.** A file leaves the field's status once it uploads and shows only in `UploadFieldValue`, which now has a thumbnail for images. `Upload` gains `hideUploaded`, which the field sets, and `UploadFieldItem` gains `file`.
- **Object list header.** `ObjectListHeader` lays out by its own width. The path keeps room for itself and its controls move to a second row, aligned to the end, when they do not fit beside it. `ObjectListBreadcrumb` shortens to fit (`Files › … › Parent › Current`, then `Files › … › Current`, then `… › Current`), and its "Folders above" menu lists every folder above the open one. Under 36rem, New folder, Sort, bulk Delete, and the default `UploadTrigger` show their icons alone. `ObjectListSearch` is a search button in the header that opens a field across the whole bar; Escape clears it, then closes it, and `collapsible={false}` keeps the field in the bar.
- **Grid layout.** `UploadStatus` and `UploadFileList` take `layout="grid"`, which shows the files as tiles with the preview above the name. A grid status keeps the summary, with its dismiss action, also for one file.
- **More for your own parts.** `useUploadHints(policy)` returns the route's limits as the text the dropzone shows. `AvatarUpload` gains `shape` (`circle` or `square`) and `className`. An icon-size `DownloadTrigger` shows only the cancel icon while a fetch download runs. `UploadTrigger`, `DownloadTrigger`, and `DownloadProgress` set their own `data-slot`, `UploadStatus` sets `data-phase`, and `UploadFileList` sets `data-layout`.
- **New components:** `UploadField` and `UploadFieldValue` hold a list of uploaded keys as a form value. `AvatarUpload` previews, uploads, and announces an avatar. `ObjectImage` shows an object from `useObjectUrl` with a fallback. All three are also registry items: `upload-field`, `avatar-upload`, and `object-image`.
- **Toast ownership.** One toast component reports each hook. A second owner for the same hook renders nothing and warns in development. `useToastOwner` is exported for custom toast components.
- **Theming.** Override the `--dimah-s3-*` tokens on `:root` or on any container. The tokens are unset by default and resolve to the matching shadcn variable where they are used, so a nested `.dark` or theme class reaches the components. Registry items emit only the `--dimah-s3-{success,warning}-default` colors, in light and dark.
- **Full fields and queued files.** A full `UploadField` keeps its trigger and dropzone focusable and `aria-disabled`. `Upload` gains an `isFull` prop, and `UploadContextValue` an `isFull` field. An uncontrolled `UploadField` restores `defaultValue` when its form resets, including after a React 19 `<form action>`. Queued files show a per-file cancel in `UploadStatus`, `UploadFileList`, and `FileAttachment` (state `idle`).
- **`ObjectList`** is also the `Upload`, `Download`, and `Delete` root for the hooks you pass, so the family triggers work inside it. Files upload into the open folder, onto folder rows, and through `UploadTrigger` and `UploadDropzone` inside the list whenever the source has `uploadOptions`. `NewFolderControl` shows when the source has `createFolder`, and the item menu gains "Upload to this folder". Copy link and delete results go to a polite live region when `toasts={false}`. The drop overlay follows only drags over the list, and a folder row announces "Drop to upload into {name}" while a drag is over it.
- **Accessibility.** `UploadDropzone` is a labelled button with its hints in `aria-describedby`. `CircleProgress` is a named progress bar. Cancel and dismiss buttons name their file, the multi-file summary has "Cancel all uploads", and a fetch `DownloadTrigger` says "Cancel download of {name}". Focus moves to the next control after cancel, dismiss, or remove.
- **`upload.disabled`.** Every part follows the hook's `disabled` option. `UploadTrigger` defaults its `disabled` to it (an explicit prop replaces it), `AvatarUpload` and the item menu's "Upload to this folder" disable, `usePasteFiles` stops listening, and `ObjectList` ignores drops and pastes. A full `UploadDropzone` leads its description with "Maximum files reached.".
- **Retry.** A failed file in `UploadStatus` and `UploadFileList` has a retry action through `upload.retry(id)`. It is the same button as the file's cancel action, so focus stays on it as the file goes back in flight. The multi-file summary has "Retry failed uploads", and a failure toast from `UploadToasts` has a Retry action. `FileAttachment` gains `onRetry`. In an `UploadField`, a retry takes only the failed files that still fit.
- **`FileName`.** A file name that fits the width it has: the stem ends in an ellipsis and the extension stays visible, and `title` holds the whole name. `FileAttachment` titles, object list rows, and the download and delete toasts use it, so a long name keeps its extension in a narrow card or tile.
- **Accepted types.** The dropzone's "Accepted …" line translates groups such as `image/*` (`"Images(file type group)"`), and reads a Word or Excel MIME type as `DOCX` or `XLSX`.
- `UploadField` `value` and `defaultValue` take readonly arrays.
- **New exports:** `ObjectCard`, `UploadDropzoneTrigger`, `useUploadHints`, the `UploadFileListLayout` type, `CircleProgress`, `FileName`, `FileTypeGlyph`, `FolderGlyph`, `DismissAttachmentAction`, `AttachmentGroup`, `AttachmentAction`, `AttachmentTrigger`, `NewFolderControl`, `usePasteFiles`, `useToastOwner`, and the `ObjectListFeedback` type. `ObjectListContextValue` gains `toasts` and `announce`.

- The New folder field reports `FOLDER_EXISTS` as "A folder with this name already exists".

### Breaking changes

- **Peers.** `@dimah-s3/core` and `@dimah-s3/react` are both peer dependencies, pinned to the same version as `@dimah-s3/ui`. Install them together with `@fuma-translate/react`. The React peer is `react >=19.2`.
- **File names** render as `FileName`: the stem and the extension are two elements, and the whole name is in `title`. A test that finds a name with `getByText("report.pdf")` finds it with `getByTitle("report.pdf")`. `FileAttachment` no longer cuts long names to 48 characters; they fit the card instead.
- **Upload components.**
  - `UploadButton` is removed. Use `<Upload upload={upload}><UploadTrigger /><UploadStatus /></Upload>`.
  - `UploadDropzone` must sit inside `Upload`. It no longer disables while files upload; new files append or replace according to the hook's `queue` option.
  - `UploadDropzone` props go to the drop area. The button inside it is `UploadDropzoneTrigger`: put `aria-label` and `aria-describedby` for the button there. `children` of the dropzone replace both the trigger and the status, so custom text goes in `<UploadDropzoneTrigger>`. `status={false}` becomes `<UploadDropzone><UploadDropzoneTrigger /></UploadDropzone>`.
  - `MultiUploadStatus` is merged into `UploadStatus`. `UploadFileStatus` is now `UploadFileItem`, used alone or through `UploadFileList`.
- **Download components.** `DownloadButton` and `ProgressDownloadButton` are removed. Use `<Download download={download}><DownloadTrigger objectKey={key} /></Download>`. `DownloadProgress` shows the progress of a `useFetchDownload` call.
- **Delete components.** `DeleteButton` is removed. Use `<Delete delete={del}><DeleteTrigger objectKey={key} /></Delete>`. `confirmTitle` and `confirmDescription` become `<Delete dialog={<DeleteConfirmDialog title={...} description={...} />}>`.
- **Toasts.** Components no longer toast on their own, and their `toast` props are removed. Mount `UploadToasts`, `DownloadToasts`, or `DeleteToasts` once per hook, plus one `<Toaster />`.
- **Props.**
  - `status`, `StatusSlot`, `resolveStatusSlot`, `attachmentSize`, `attachmentOrientation`, and `displayName` are removed.
  - `FileAttachment` drops `size`, `orientation`, and `onPause`; size it with `className`. Its `fileType` prop is now `contentType`, the same as on `FileTypeGlyph`.
  - `CircleProgress` takes `{ percent, fileName?, label?, strokeWidth?, className? }`: `label` names the ring, else `fileName` does.
  - Control props are plain `Button` props on the trigger. `buttonClassName`, `fillClassName`, and `cancelTooltipText` are removed. Tooltips are opt-in through `tooltip`.
  - `ObjectImage` requires `alt`, and `AvatarUpload` requires `label`.
- **Copy.** "All {count} file(s) uploaded" is now "All {count} files uploaded" ("Upload complete" for one file), and the toast "{count} file(s) uploaded" is now "{count} files uploaded". The multi-file summary reads "{done} of {total} files uploaded" in place of "{done}/{total} files". Rename those keys in your translations.
- **Removed hooks:** `useUploadToast`, `useDownloadToast`, `useDeleteToast`, `useFileRejectToast`, `useUploadUi`, `useDownloadUi`, and `useDeleteUi`.
- **Removed types:** `AttachmentSize`, `AttachmentOrientation`, `AttachmentLayoutProps`, `AttachmentLayoutAliases`, `ObjectListDeleteResult` (use react's `DeleteResult`), and `ObjectListUsageLimits`.
- **Theming.** Override `--dimah-s3-*` instead of `--color-dimah-s3-*`. The `secondary`, `secondary-foreground`, and `accent-foreground` tokens are removed. Tailwind utilities such as `bg-dimah-s3-card` are unchanged.
- **`ObjectList`.**
  - It mounts built-in toasts that step aside for your own `UploadToasts`, `DownloadToasts`, or `DeleteToasts`. `toasts={false}` turns them off.
  - `usageLimits` is removed; limits come from the source's `usage`. `ObjectListUsage` no longer takes `limits`.
  - The context field `remove` is now `delete`, and `afterDelete` and `usageLimits` are gone. `onDeleted` receives react's `DeleteResult`.
  - `ObjectListItemMenu` no longer takes `download`, `delete`, or `onDeleted`.
  - `download` accepts either download hook. `share` must be a `useDownload` return.
  - The list frame is a drop target, not a dropzone, so clicking it no longer opens the file picker, and `noClick` / `noKeyboard` are no longer needed on the list's `useUpload`.
  - A bulk delete deselects the deleted files instead of clearing the whole selection.
- **Registry.** The items `upload-button`, `upload-dropzone`, `download-button`, `progress-download-button`, and `delete-button` are replaced by `upload`, `download`, and `delete`. The registry no longer maps `--color-dimah-s3-secondary*` or `--color-dimah-s3-accent-foreground`. Every item that shows a file name ships `components/dimah-s3/attachment/file-name.tsx`.
- `ObjectListHeader` reads a taken folder name from `FOLDER_EXISTS`, not `CONFLICT`. A custom `createFolder` that throws `CONFLICT` for a taken name should throw `FOLDER_EXISTS`.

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

### New folder takes the object list header

In `ObjectListHeader`, New folder opens its name field across the whole bar. The path and the other controls hide until the folder is created, or until Cancel or Escape closes the field.

## @dimah-s3/ui@1.7.1

### Slash trimming stays fast

`normalizeObjectKey`, `buildObjectKey`, `buildPublicObjectUrl`, and `normalizeS3ApiBasePath` still remove the same slashes as before. They no longer use a regular expression, so a long run of `/` in a key, public URL, or API base path cannot stall the process.

## @dimah-s3/ui@1.7.0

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

## @dimah-s3/ui@1.6.0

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

## @dimah-s3/ui@1.5.11

### Keep the hook request readable

HTTP handlers clone a JSON body before reading it, so `guard` and `resolveScope` can still call `request.clone().json()`. Direct `s3.api` calls copy `query` onto the request URL and replay a JSON `body`, using that endpoint's method and path. A `request` you pass in is left unchanged.

## @dimah-s3/ui@1.5.10

### update deps

## @dimah-s3/ui@1.5.9

### Keep `Error.cause` on wrapped client failures

Upload/hook wrappers (`toUploadError`, `toHookError`) now attach the original throw as `error.cause`.

### Compile to ES2025

Workspace TypeScript presets and `dimah-s3 create` starters now target ES2025 (`lib` / `target`). Published package JS is still bundled with tsup `esnext`.

## @dimah-s3/ui@1.5.8

### Refresh create starters and AWS SDK

`dimah-s3 create` apps now install AWS SDK 3.1133, Hono 4.13.8, and lucide-react 1.46. Starters compile to ES2024 and enable `noFallthroughCasesInSwitch`, `noImplicitOverride`, and `noUncheckedSideEffectImports`. `@dimah-s3/server` uses the same AWS SDK patch.

### Treat S3UploadError as a real `Error`

Client upload failures (`S3UploadError`) now extend `Error` directly, so they type-check and lint as Promise rejections. They still expose `code`, `status`, and `statusCode`. Detect them with `instanceof S3UploadError` rather than `instanceof APIError`.

## @dimah-s3/ui@1.5.7

### Return written rows from pending upsert and confirm

`s3.db.objects.upsertPending()` now returns the written `storage_object` row
via FumaDB `upsert().forceReturning()`. `markActive()` returns the active row
after confirm, including overwrite of an already-active object.

Callers no longer need a follow-up `find` after presign, multipart init, or
confirm. Multipart resume lookup (`findPendingMultipart`) is a single query.

If you implement a custom `StorageObjectStore`, return those records from
`upsertPending` and `markActive` instead of `void`.

## @dimah-s3/ui@1.5.6

### Zod 4.6

`@dimah-s3/core`, `@dimah-s3/server`, and `@dimah-s3/db` now depend on Zod 4.6. Compiled request schemas pick up the 4.6 compiler; failed client error bodies use `.validate()` instead of allocating a parse result.

### React 19.3 starters

`@dimah-s3/cli` templates now scaffold React 19.3 (`react`, `react-dom`, and the matching `@types/*` packages).

## @dimah-s3/ui@1.5.5

### Expand npm package search keywords

Keywords on `@dimah-s3/server`, `@dimah-s3/react`, `@dimah-s3/ui`, `@dimah-s3/db`, `@dimah-s3/cli`, and `@dimah-s3/core` now include targeted search terms (UploadThing / Better Upload alternative, Cloudflare R2 / MinIO, shadcn uploader, multipart resumable upload, and framework adapters).

## @dimah-s3/ui@1.5.4

### Refresh scaffold starter dependencies

`dimah-s3 create` apps now install AWS SDK 3.1126, Base UI 1.8, shadcn 4.21, and matching lucide/cn ranges. `@dimah-s3/server` uses the same AWS SDK patch.

## @dimah-s3/ui@1.5.3

### Point docs and registry URLs at s3.dimah.dev

Published homepage fields, the CLI success link, and scaffolded `components.json` registry entries now use https://s3.dimah.dev.

## @dimah-s3/ui@1.5.2

### Import `cn` from the `cn` package

`@dimah-s3/ui` now imports class names from [`cn`](https://www.npmjs.com/package/cn), matching shadcn's default. There is no `lib/utils.ts` helper. Install `cn` instead of `cnfast`. Registry items declare `cn` so `shadcn add` installs it.

## @dimah-s3/ui@1.5.1

### Align create templates with 1.5.0

`dimah-s3 create` starters now require `@dimah-s3/*` 1.5.0. A fresh scaffold installs the current line, including signed `upload.object` options and catalog status on `useUpload`.

## @dimah-s3/ui@1.5.0

### Sign storage class, cache control, and tags from `upload.object`

Return `storageClass`, `cacheControl`, or `tagging` from `upload.object`. They are signed into PUT, POST, multipart init, and `putObject` so the browser cannot change them.

### Surface route catalog failures on `useUpload`

`policy.catalogStatus` and `policy.catalogError` report a failed `GET /routes` instead of failing silently. Uploads still run — the server enforces constraints. Pass `accept` / `maxFileSize` on the hook when the catalog is unavailable.

## @dimah-s3/ui@1.4.2

### Tighten upload cleanup and client races

Confirm now deletes the object when HeadObject omits `ContentLength`, matching the existing rollback for constraint and `onConfirmed` failures. A failed multipart `onInit` also runs `onAbort`, so plugins like `db()` can drop the pending row.

Resuming a multipart upload only starts a new session when S3 reports the old `uploadId` is gone (`OBJECT_NOT_FOUND`). Transient `listParts` errors no longer discard a valid session, and 4xx API errors are not retried. Overwrite quota checks subtract the replaced object's size. Shared download and delete hooks ignore stale completions after `reset()` or a newer call.

## @dimah-s3/ui@1.4.1

### Clean up failed multipart initialization

Abort multipart uploads when initialization lifecycle hooks fail and cancel retry backoff immediately when an upload is aborted.

## @dimah-s3/ui@1.4.0

### Dismiss completed upload, download, and delete status

Completed and failed attachment rows now include a dismiss action that returns the hook to idle, so status no longer stays on screen until a refresh.

## @dimah-s3/ui@1.3.0

### Use better-call `APIError`

Protocol errors are `APIError` — the same class name as better-call and
better-auth. `DimahS3Error` and `isDimahS3Error` are removed; detect with
`isAPIError` or `isS3ErrorCode`. Throw `APIError.from(status, S3_ERROR_CODES.*)`
or `errors.*` as before.

## @dimah-s3/ui@1.2.1

### Align create templates with 1.2.0

`dimah-s3 create` starters now require `@dimah-s3/*` 1.2.0. Call `useUpload`
in the page and pass the return into `UploadButton` — the control no longer
takes `route`.

## @dimah-s3/ui@1.2.0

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

## @dimah-s3/ui@1.1.1

### Align create templates with named routes

`dimah-s3 create` starters now pin `@dimah-s3/*` 1.1.0 and use
`dimahS3({ routes })` with `route()` policies and
`<UploadButton route="uploads" />`.

## @dimah-s3/ui@1.1.0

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

## @dimah-s3/ui@1.0.2

### Document `prefix` factories

`prefix` on upload, download, delete, and multipart already accepted an async
factory with `ResolveKeyContext` — the same context as `resolveKey`. Docs,
JSDoc, and the public `@dimah-s3/server` export now make that path obvious.
Use a factory for per-user or per-tenant folders so confirm and download of a
stored key stay idempotent. `resolveKey` still replaces the entire key.

## @dimah-s3/ui@1.0.1

### cli templates deps update

## @dimah-s3/ui@1.0.0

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

## @dimah-s3/ui@0.8.6

### deps update

## @dimah-s3/ui@0.8.5

### Clarify npm discovery copy

Package keywords now include S3-compatible storage terms so the packages
show up for more than a single vendor.

## @dimah-s3/ui@0.8.4

### Install registry items from UI source

Namespaced (`@dimah-s3/…`) and GitHub (`dimah-kz/dimah-s3/…`) installs now copy `packages/ui/src` as-is. Import aliases stay `@/` until the shadcn CLI rewrites them for the consuming app.

## @dimah-s3/ui@0.8.3

### Fix shadcn registry installs

Installing `@dimah-s3/*` UI items no longer rewrites layout helpers onto the stock Attachment primitive. Upload items ship the reject-toast hook, `@fuma-translate/react` and `react-file-icon` types install automatically, and dimah color tokens are injected into the project CSS.

## @dimah-s3/ui@0.8.2

### Fix invalid dropzone `accept` mapping

Bare extensions such as `.pdf` now pair with their IANA media type so the file picker no longer warns that a catch-all MIME type is invalid. Hook `accept` still uses HTML unique file type specifiers (`image/*`, `application/pdf`, `.pdf`). The dropzone conversion helper is no longer a public export.

### Allow in-memory upload transports

Custom `S3Api` objects may set `uploadTransport` to move file bytes without PUT/POST to the presigned URL. Use this for in-memory backends and demos that must not send large files through a serverless function.

## @dimah-s3/ui@0.8.1

### Refresh official starters to the current setup

`create` now scaffolds the same file layout as Quickstart / Server / Client / UI
setup (`lib/s3.ts`, `lib/s3-client.ts`, route adapter, `S3Provider` + `Toaster`)
and pins starter `@dimah-s3/*` ranges to the current line, along with updated
Next.js, Hono, and shadcn versions.

## @dimah-s3/ui@0.8.0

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

## @dimah-s3/ui@0.7.4

### Return the pending row from `upsertPending`

`s3.db.objects.upsertPending()` now returns the written `storage_object` row.
FumaDB 0.6 can return that row from the upsert itself (`forceReturning()`), so
callers no longer need a follow-up `find` after presign or multipart init.

If you implement a custom `StorageObjectStore`, return the pending record from
`upsertPending` instead of `void`.

## @dimah-s3/ui@0.7.3

### Align npm discovery metadata

Package keywords, descriptions, and homepage URLs now match how people
search for presigned S3 / R2 uploads. READMEs point coding agents at
llms.txt.

## @dimah-s3/ui@0.7.2

### deps update

## @dimah-s3/ui@0.7.1

### Fix attachment title shimmer in dark mode

In dark mode, uploading/processing titles use
`dark:shimmer-color-dimah-s3-muted-foreground` so the highlight stays visible on
near-white text. Light mode keeps the stock shimmer formula.

## @dimah-s3/ui@0.7.0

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

## @dimah-s3/ui@0.6.3

### Clarify create success message

After scaffolding, the CLI still names the project in the success line, with "Your app" as the fallback when the name is missing.

## @dimah-s3/ui@0.6.2

### scipts update and remove changelog from templates

## @dimah-s3/ui@0.6.1

### Maintenance patch

No public API changes. Keeps the published `@dimah-s3/*` line aligned with the current monorepo release tooling.

## @dimah-s3/ui@0.6.0

### Add Vite and Hono CLI starters

`create` now offers `vite` (React SPA + Hono API) and `hono` (Hono + Vite React) alongside the default Next.js template. Pick a framework interactively or pass `--template vite` / `--template hono`.

### Scaffold Next.js starters under `src/`

Official Next.js templates and examples now keep app code in `src/`. `create` prompts for a `src/` directory (default yes) and accepts `--src` / `--no-src`.

## @dimah-s3/ui@0.5.0

### Add `@dimah-s3/cli`

Scaffold official starters with `npx @dimah-s3/cli@latest create my-app`. Templates are bundled into the CLI at publish time.

## @dimah-s3/ui@0.4.1

### Fix upload toast progress updates

Upload progress toasts now update in place instead of re-adding on each progress tick, so the loading toast stays stable during uploads.

## @dimah-s3/ui@0.4.0

### Add framework adapters for popular servers

Mount `dimahS3().handler` with first-class adapters for Express, Hono, Fastify, Elysia, and SvelteKit (alongside Next.js and Node). Each ships as a subpath export such as `@dimah-s3/server/hono` with no framework peer dependency.

## @dimah-s3/ui@0.3.2

### update domain to https://dimah-s3.vercel.app

## @dimah-s3/ui@0.3.1

### update deps

## @dimah-s3/ui@0.3.0

### Drizzle ORM 1.x peer support

`@dimah-s3/db` now accepts `drizzle-orm` `>=1.0.0-rc.1` alongside `0.44` / `0.45`. Requires FumaDB 0.5+ for the Drizzle adapter.

## @dimah-s3/ui@0.2.0

### Use shadcn Base UI toast instead of Sonner

Upload, download, and delete feedback now uses the shadcn Base UI toast.

- **npm:** mount `<Toaster />` from `@dimah-s3/ui` in your root layout.
- **Registry:** install shadcn `toast` and mount `<Toaster />` from `@/components/ui/toast`.

## @dimah-s3/ui@0.1.3

### docs update

## @dimah-s3/ui@0.1.2

### Verify OIDC publish for all packages

Confirm GitHub Actions trusted publishing works for the full `@dimah-s3/*` line, including `@dimah-s3/db`.

## @dimah-s3/ui@0.1.1

### Verify npm trusted publishing (OIDC)

Test patch to confirm GitHub Actions can publish via trusted publishers without `NPM_TOKEN`.

## @dimah-s3/ui@0.1.0

### Initial release

First public release of the Dimah S3 presigned upload, download, and delete toolkit (`@dimah-s3/core`, `server`, `react`, `ui`, `db`).
