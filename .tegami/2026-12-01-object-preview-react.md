---
packages:
  "@dimah-s3/react": minor
---

### Preview stored files

`useObjectPreview` tells you how to show one stored file without saving it: an image, a video, audio, a PDF, or text. It signs the inline URL with `useObjectUrl` and reads the start of a text file. [useObjectPreview](https://s3.dimah.dev/docs/react/hooks/object-preview).

- **The server decides.** A file previews only when the route's `inlineTypes` lets it open in the browser. The type the server reports picks the `kind`: `image`, `video`, `audio`, `pdf`, or `text`, else `null`.
- **Nothing wasted.** A `contentType` or file name that rules out a preview, or a kind left out of `kinds`, signs and reads nothing. The URL is the one `useObjectUrl` signs for thumbnails, so an image on screen opens from the browser cache.
- **Text.** One ranged `GET` reads at most `maxTextBytes` (256 KiB by default), decoded with the charset of the response. `text.truncated` says the file goes on. In presign mode this needs `GET` in the bucket's CORS rules.
- **`refresh()`.** Reads a text file again, and signs any other file again, such as one whose video failed after its URL expired.
- **`useObjectUrl`.** Returns `disposition` and `contentType`, as the server signed them.
- **`resolvePreviewKind` and `OBJECT_PREVIEW_KINDS`.** From `@dimah-s3/react/engine`: the kind of a type or file name, without a request.
