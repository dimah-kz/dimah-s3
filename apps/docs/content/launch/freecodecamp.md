---
channel: freeCodeCamp News
apply: https://forms.gle/HzY5nDLsqug1FqhS6
guidelines: https://www.freecodecamp.org/news/developer-news-style-guide/
---

# freeCodeCamp News

freeCodeCamp News ranks high for the "how to" searches developers type, and
its tutorials stay in search results for years. It publishes only authors it
accepts, so this one starts with an application.

This file is a plan, not an article. The publication takes human-written text
only: no AI-written prose and no AI-made images. Write every sentence yourself.

## Rules that shape the article

From the [style guide](https://www.freecodecamp.org/news/developer-news-style-guide/):

- **Not a cross-post.** Publish the tutorial in one place. Combining your own
  blog posts into one longer tutorial is fine. Afterwards, the blog can feature
  it with a canonical URL that points at freeCodeCamp.
- **One sentence for the library.** A single call to action at the end. Do not
  open with a link to it. The tutorial must teach something on its own.
- **Tested code.** Run every snippet in a real app before you submit.
- **Images.** Your own, under 1 MB each, uploaded to the editor, with alt text.
  Their designer makes the cover.
- **Shape.** The title starts with "How to" or "What is". H2 for sections,
  paragraphs of one to three sentences, "you" rather than "we", and a table of
  contents for a long piece.

## 1. Apply

1. Open the form: https://forms.gle/HzY5nDLsqug1FqhS6.
2. Give three writing samples, the dev.to copies of:
   - presigned-upload-mistakes
   - resumable-multipart-uploads
   - aws-s3-nextjs-uploads
3. Answer in your own words. Say what you build and that you maintain
   dimah-s3.

They answer only when they accept, and reviewing applications takes a while.

## 2. Write the tutorial

**Title:** How to Upload Files Directly to Amazon S3 from Next.js with
Presigned URLs

The tutorial uses `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`
only, so it teaches the pattern itself. It combines
[aws-s3-nextjs-uploads](../blog/aws-s3-nextjs-uploads.mdx),
[presigned-upload-mistakes](../blog/presigned-upload-mistakes.mdx), and the
first part of
[resumable-multipart-uploads](../blog/resumable-multipart-uploads.mdx).

Sections:

1. **Why the file should skip your server**: request body limits on
   serverless hosts, memory, and cost.
2. **Prerequisites**: an AWS account, Node.js, a Next.js App Router app.
3. **How a presigned upload works**: a diagram of the four steps (ask, sign,
   upload, confirm).
4. **Create the bucket and an IAM policy for one bucket.**
5. **Allow your app in the bucket's CORS policy.**
6. **Sign the upload on the server**: an auth check, a key the server picks,
   and a signed size and type.
7. **Upload from the browser with progress.**
8. **Confirm the upload with HeadObject**: trust the size and type S3
   reports, not the browser's.
9. **Show private files with signed GET URLs.**
10. **Mistakes to avoid**: the five from presigned-upload-mistakes, short.
11. **Large files**: what multipart changes, in a few paragraphs.
12. **Conclusion**: what the reader built, then the one sentence about
    dimah-s3, with a link to https://s3.dimah.dev/docs.

## 3. Submit

1. Write the draft in the freeCodeCamp editor on Hashnode, which you get once
   accepted.
2. Click **Submit** in the editor, then email the draft's link to
   editorial@freecodecamp.org. Both steps are needed.
3. An editor may change the title, the opening, and the formatting, or send it
   back with notes.

## 4. After it is published

- Share the freeCodeCamp URL on X, Reddit, and daily.dev.
- Link it from the dimah-s3 blog or docs as further reading.
