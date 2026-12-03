---
packages:
  "@dimah-s3/react": minor
  "@dimah-s3/ui": minor
---

### Saved file names apart from titles, and Copy link off

An `ObjectList` row can show a title, such as "Site plan", and save the stored file under its own name, `site-plan.pdf`. `share={false}` leaves Copy link out of the file menu while `download` still adds Download to the menu and the preview.

- **`ObjectListFile.fileName`.** `getFile` can return `fileName` beside `name`. Download, Copy link, and the preview dialog save the file under it, and the file's icon and thumbnail read its extension. The row, the dialog's title, and the delete confirmation keep `name`. Without `fileName`, everything uses `name` as before.
- **`fileNameOf(entry)`.** `@dimah-s3/react/engine` returns the name a file entry is saved as: `entry.file.fileName`, else `entry.file.name`.
- **`ObjectPreviewFile.title`.** `ObjectPreviewDialog` shows `title` in its header and file panel and names the preview with it. Download saves `fileName`. `title` defaults to `fileName`.
- **`ObjectList` `share={false}`.** Copy link stays out of the file menu, even with a `useDownload` `download`. The menu and the preview dialog keep Download.
- **`ObjectListEntryMenu` `fileName`.** Inside a list, Download and Copy link default to the entry's `fileName`, else its name. The delete confirmation still shows the entry's name.
