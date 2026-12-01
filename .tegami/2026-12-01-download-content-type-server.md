---
packages:
  "@dimah-s3/server": minor
---

### Downloads report the object's type

`GET /presign/download` and `s3.api.download` return `contentType`, the `Content-Type` the URL serves, in presign and proxy mode. It comes from the HeadObject the download already runs, so no request is added.

- **Value.** The stored type, or, for an object stored without one that opens inline, the type matched from its file name, which the URL is signed or served with. It is left out when the object has no type.
- **Plugins.** `env.download.presign` returns the same fields as before.
