---
channel: Hacker News
submit: https://news.ycombinator.com/submit
guidelines: https://news.ycombinator.com/showhn.html
---

## Title

```text
Show HN: dimah-s3 – A file backend for your own S3 bucket, shaped like Better Auth
```

## URL

```text
https://github.com/dimah-kz/dimah-s3
```

Leave the text field empty. Post the comment below on your own submission as
soon as it is up.

## First comment

```text
Hi HN, I built dimah-s3, the full-stack S3 framework for TypeScript. Every app I built stored files, and every time I wrote the same backend again: presigned uploads behind auth, a check that each upload landed, private downloads, owner-only deletes, a table of who owns what, and share links. dimah-s3 brings the Better Auth architecture to files: you keep your bucket (Amazon S3, Cloudflare R2, MinIO, and others), and it defines the standard file backend on top of it.

It is presign-first. The browser asks your server to upload on a named route, like "avatar". The server runs your auth check, picks the object key, and signs a short-lived URL. The browser uploads straight to the bucket, so files never pass through your server and credentials never reach the client.

Things I cared about:

- The server confirms each upload with HeadObject before your callback runs, so the size and type you save come from S3, not from the browser.
- Presign returns a signed upload ticket. Confirm and every multipart call send only that ticket back, so the client cannot change the key or the limits between steps.
- Multipart uploads resume after a page reload.
- The same route rules cover private downloads and guarded deletes.
- Headless React hooks, plus optional shadcn components: a dropzone, an avatar upload, and a file browser.
- Optional plugins for database records (ownership, folders, quotas) and for share links.

If you know Better Auth, the shape will feel familiar: one server instance, a handler you mount in your framework, a typed client, and plugins for the rest.

It does not wrap the rest of the S3 API on purpose. List, copy, and tagging stay in your own AWS SDK code.

Compared with UploadThing, your files stay in your bucket. Compared with Better Upload, it covers more of what happens after the upload. The docs have a comparison page.

Docs: https://s3.dimah.dev/docs
Demo that runs in your browser: https://s3.dimah.dev

I would love feedback on the API, and on anything in the docs that is unclear.
```

## Notes

- HN does not allow asking for upvotes. Do not share a direct link and ask
  people to vote.
- If it gets no traction, you can repost once after a few weeks with a better
  title. Do not delete and repost the same day.
