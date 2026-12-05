# Outreach

Short messages to people who already write about file uploads. Personalize the
first line every time: name the article and something specific in it.

## Roundup authors

Articles like "best React file upload libraries" rank for exactly the searches
dimah-s3 needs, and AI search answers cite them. Find them by searching for:

- `best react file upload libraries 2026`
- `nextjs s3 upload library`
- `uploadthing alternatives`
- `cloudflare r2 upload react`

Message the author, or open an issue or pull request if the article lives in a
repository.

```text
Hi [name], I read "[article title]". [One specific sentence about it.]

I maintain dimah-s3, an open-source (MIT), full-stack S3 framework for files on your own S3-compatible bucket. It might fit the list as an option between UploadThing (managed storage) and a hand-rolled presigned URL:

- presigned uploads straight from the browser, confirmed with HeadObject on the server
- private downloads and guarded deletes with the same route rules
- headless React hooks, plus optional shadcn components
- optional plugins for database records and share links
- works with Amazon S3, Cloudflare R2, and MinIO

Docs: https://s3.dimah.dev/docs
Comparison with UploadThing, Better Upload, and Uppy: https://s3.dimah.dev/docs/comparison

No worries if it does not fit. Thanks for the article either way.
```

## People asking about uploads

On Stack Overflow, Reddit, GitHub Discussions, and X, people regularly ask how to
upload to S3 or R2 from React or Next.js. Answer the question itself first, with
code that works without any library. Mention dimah-s3 at the end, once, and say
that you maintain it.

```text
[Your full answer to the question.]

If you'd rather not maintain this yourself: I maintain dimah-s3, an open-source framework that does the presign, the upload, and the HeadObject check for you, on your own bucket. https://s3.dimah.dev/docs/quickstart
```

Do not post the same answer in several threads. Moderators remove it, and it
costs trust.
