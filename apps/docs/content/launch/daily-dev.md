---
channel: daily.dev
squads: https://app.daily.dev/squads
guidelines: https://docs.daily.dev/docs/for-content-creators/content-guidelines
---

# daily.dev

daily.dev is the feed many developers open in every new browser tab. Posts
reach it two ways: from sources it collects by RSS, and from links people share
into Squads.

## Why not the RSS feed

daily.dev takes only well-known publications and developer blogging platforms
as sources. Company and personal blogs are not eligible, so suggesting
`https://s3.dimah.dev/rss.xml` would be rejected. The docs send creators to
Squads instead: see
[How to get featured](https://docs.daily.dev/docs/for-content-creators/how-to-get-featured).

## Set up once

1. Sign up at https://app.daily.dev with GitHub.
2. In the profile, add a short bio and links to https://s3.dimah.dev and the
   repository.
3. Join three active public Squads that fit: search the
   [Squads directory](https://app.daily.dev/squads) for React, Next.js, AWS,
   and web development. Pick ones with posts from the last few days, and read
   each Squad's rules before you post.

Posts to **Everyone** from an account under 250 reputation show only on its
profile. Until then, every post goes to Squads.

## Share a post

1. Click **New post**, then **Share a link**.
2. Paste the post's URL on s3.dimah.dev, not the dev.to copy. The card takes
   the post's title, description, and share image from the page.
3. Write one or two sentences on what the reader learns, in your own words.
4. Choose up to three of the Squads you joined, and post.
5. Answer every comment in the first hours.

One post every few days. Do not delete a post to share the same link again.

## What to share

Posts that teach, in this order. Release notes and announcements stay out:
daily.dev holds back posts that are mostly a pitch.

| Post                                                                                   | What the reader learns                                       |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| [presigned-upload-mistakes](https://s3.dimah.dev/blog/presigned-upload-mistakes)       | Five holes in presigned upload code, and each fix            |
| [resumable-multipart-uploads](https://s3.dimah.dev/blog/resumable-multipart-uploads)   | How S3 multipart works, and how a browser upload resumes     |
| [nextjs-file-uploads-compared](https://s3.dimah.dev/blog/nextjs-file-uploads-compared) | Seven ways to upload files in Next.js, and when to pick each |
| [cloudflare-r2-nextjs-uploads](https://s3.dimah.dev/blog/cloudflare-r2-nextjs-uploads) | Direct uploads to R2, with CORS and a size you can trust     |
| [aws-s3-nextjs-uploads](https://s3.dimah.dev/blog/aws-s3-nextjs-uploads)               | A private S3 bucket, an IAM policy, and per-user keys        |

daily.dev also limits the reach of posts that read as AI-written and of
dramatic titles. Keep each post's own title.

## Later

- A public Squad for dimah-s3, once readers ask for one. An empty Squad
  reaches no one.
- A Verified Company Squad is paid, and can post from the RSS feed by itself.
