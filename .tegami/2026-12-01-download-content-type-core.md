---
packages:
  "@dimah-s3/core": minor
---

### Download responses carry the object's type

`DownloadPresignResponse` has an optional `contentType`: the `Content-Type` the URL serves, from HeadObject. `createS3Client().download` returns it as the server sends it.

- **Optional.** It is missing for an object stored without a type, and from a custom backend that does not send it. Existing backends keep working.
