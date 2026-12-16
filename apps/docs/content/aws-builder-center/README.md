# AWS Builder Center

Paste sources for cross-posting blog posts to
[AWS Builder Center](https://builder.aws.com), AWS's own community site, where
developers who build on S3 read. Every copy points its canonical URL at the
original on s3.dimah.dev. These files are not site routes.

Builder Center welcomes cross-posts, but only about AWS, and only when the
article teaches. A post about Cloudflare R2, or one that reads as a pitch, is
off-topic there. So only posts about S3 get a directory here.

Each directory is a blog post's slug, as in [`../dev-to/`](../dev-to/README.md):

- `post.md`: the editor fields (title, description, tags, series, and
  canonical URL). Written by hand.
- `body.md`: the body. Paste all of it. Generated, so do not edit it by hand.
  It ends with a link to the repository instead of dev.to's `{% github %}`
  embed.
- `cover.png`: the cover at 16:9, 1920×1080.

Publish them in this order, about a week apart:

| Directory                                                            | Original                            |
| -------------------------------------------------------------------- | ----------------------------------- |
| [presigned-upload-mistakes](./presigned-upload-mistakes/post.md)     | `/blog/presigned-upload-mistakes`   |
| [aws-s3-nextjs-uploads](./aws-s3-nextjs-uploads/post.md)             | `/blog/aws-s3-nextjs-uploads`       |
| [resumable-multipart-uploads](./resumable-multipart-uploads/post.md) | `/blog/resumable-multipart-uploads` |

## Add a post

1. Create the directory with the post's slug and a `post.md`: copy one from
   another directory and change its fields. Keep the description short: the
   editor checks its length.
2. From `apps/docs`, run the script that writes the dev.to copy. It writes
   this copy too whenever this directory has a `post.md`:

   ```bash
   pnpm dlx tsx scripts/dev-to.tsx {slug}
   ```

Run the script again after any change to the original or to the title.

## Publish

Merge first: the canonical URL must answer before Builder Center links to it.

1. Sign in at https://builder.aws.com with an AWS Builder ID. It needs no AWS
   account. The first time, claim an alias (it becomes the profile URL), and
   add a photo, a short bio, and links to https://s3.dimah.dev and the
   repository.
2. Click **+** in the top bar and choose **Create article**.
3. Set the title and the description from `post.md`.
4. Copy all of `body.md`, click into the empty body, and paste with
   **Ctrl+Shift+V** (paste as plain text). The editor turns Markdown into
   headings, tables, and code blocks only when the clipboard holds plain text.
   A plain Ctrl+V of text copied from VS Code carries HTML too, and the whole
   article becomes one code block. Paste once: pasting into a body that
   already has text can duplicate it.
5. Add `cover.png` as the cover.
6. Pick up to five tags. The editor offers a fixed list and cannot add new
   ones, so pick the closest to the `tags` in `post.md`.
7. Open the gear icon, then **More Settings**, and set the canonical URL from
   `post.md`. Under **More Options**, choose **Create New Series** with the
   `series` name the first time, and **Select Existing Series** after that.
8. Click **Preview** and scroll to the end. Sections are headings, tables are
   tables, every code block has its own line numbers, no ` ``` ` or `**`
   shows as text, and the last paragraph links to GitHub.
9. Click **Review**. It lists the errors that block publishing. Then click
   **Publish**.

Review checks the links. When it blocks an article on a link without naming
it, look first for a URL written as text instead of `[label](url)`. The script
already refuses a bare URL that holds `_`: the editor escapes it, and the link
goes dead.

Edits keep the article's URL. To fix a published article, open it in the
editor, select the whole body and delete it, paste `body.md` again with
Ctrl+Shift+V, and check the preview before you publish. Do the same when a
note changes after you post: regenerate `body.md` first.
