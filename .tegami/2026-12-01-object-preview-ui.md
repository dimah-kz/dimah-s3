---
packages:
  "@dimah-s3/ui": minor
---

### Object preview

`ObjectPreview` shows a stored image, video, audio file, PDF, or the start of a text file in your layout, and `ObjectPreviewDialog` shows it in a large dialog. `ObjectList` opens files in that dialog with `preview`. [Object Preview](https://s3.dimah.dev/docs/ui/components/object-preview).

- **Built on the browser.** An `<img>`, the `<video>` and `<audio>` controls, the browser's PDF viewer, or a `<pre>`. A browser without an inline PDF viewer gets Open in new tab. Any other file, and any file the route's `inlineTypes` keeps out of the browser, shows a panel with its icon, name, size, and Download.
- **Expired URLs.** A media element keeps the URL it opened with. When it fails on an expired URL, it is signed again once, and a video or audio track goes on from where it was.
- **Dialog.** The header shows the name and size, Open in new tab, Download for the `download` hook you pass, and Previous and Next with `position`. The arrow keys move between files, flipped in a right-to-left page, except while a video or a field has focus.
- **Customize.** `kinds` limits what previews, `maxTextBytes` caps the text read, `render` replaces the view for some files, and `actions` adds header controls.
- **`ObjectList` `preview`.** `preview={{ route }}` opens a file in the dialog when its row is clicked or opened with Enter, moves through the loaded files, and focuses the row of the last file shown on close. Pass it or `onOpenItem`, not both.
- **Registry.** `npx shadcn@latest add @dimah-s3/object-preview` adds both components. The `object-list` and `shared-view` items now ship them too, and need `@dimah-s3/react` 2.7.0 or later.
