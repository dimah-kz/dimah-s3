---
slug: presigned-upload-mistakes
canonical: https://s3.dimah.dev/blog/presigned-upload-mistakes
date: 2026-12-07
---

The AWS presigner does not sign Content-Type unless you ask. Your "images only" upload URL takes text/html.

That is one of 5 mistakes in typical presigned S3 upload code. Each comes with the fix.

https://s3.dimah.dev/blog/presigned-upload-mistakes
