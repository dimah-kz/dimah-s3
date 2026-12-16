# dev.to

Paste sources for cross-posting blog posts and docs pages to dev.to,
Hashnode, and Medium. Every copy points its canonical URL at the original on
s3.dimah.dev, so the post reaches readers where they search while Google
credits the original. These files are not site routes.

The AWS Builder Center copies of posts about S3 live in
[`../aws-builder-center/`](../aws-builder-center/README.md). The same script
writes them.

Each directory holds one copy: a blog post's directory is its slug, as in
[`../x/`](../x/README.md), and a docs page's is its path after `docs/`, with
`-` for `/`.

- `post.md`: the editor fields (title, tags, series, and canonical URL).
- `body.md`: the body. Paste all of it. Generated, so do not edit it by hand.
- `cover.png`: the cover, at dev.to's 1000×420 size, rendered at 2x.

| Directory                                                              | Original                             |
| ---------------------------------------------------------------------- | ------------------------------------ |
| [cloudflare-r2-nextjs-uploads](./cloudflare-r2-nextjs-uploads/post.md) | `/blog/cloudflare-r2-nextjs-uploads` |
| [aws-s3-nextjs-uploads](./aws-s3-nextjs-uploads/post.md)               | `/blog/aws-s3-nextjs-uploads`        |
| [presigned-upload-mistakes](./presigned-upload-mistakes/post.md)       | `/blog/presigned-upload-mistakes`    |
| [resumable-multipart-uploads](./resumable-multipart-uploads/post.md)   | `/blog/resumable-multipart-uploads`  |
| [nextjs-file-uploads-compared](./nextjs-file-uploads-compared/post.md) | `/blog/nextjs-file-uploads-compared` |
| [migrate-from-uploadthing](./migrate-from-uploadthing/post.md)         | `/blog/migrate-from-uploadthing`     |
| [guides-authentication](./guides-authentication/post.md)               | `/docs/guides/authentication`        |
| [guides-file-records](./guides-file-records/post.md)                   | `/docs/guides/file-records`          |
| [guides-attachments](./guides-attachments/post.md)                     | `/docs/guides/attachments`           |
| [guides-organizations](./guides-organizations/post.md)                 | `/docs/guides/organizations`         |
| [guides-profile-pictures](./guides-profile-pictures/post.md)           | `/docs/guides/profile-pictures`      |
| [guides-storage-quotas](./guides-storage-quotas/post.md)               | `/docs/guides/storage-quotas`        |
| [guides-file-manager](./guides-file-manager/post.md)                   | `/docs/guides/file-manager`          |
| [guides-cleanup](./guides-cleanup/post.md)                             | `/docs/guides/cleanup`               |

## Add a post

1. Write the original: a note at `../blog/{slug}.mdx`, or a docs page.
2. From `apps/docs`, generate the body and the cover. Pass the blog slug, or
   the docs page's URL path without its leading slash, which Git Bash would
   rewrite into a Windows path:

   ```bash
   pnpm dlx tsx scripts/dev-to.tsx {slug}
   pnpm dlx tsx scripts/dev-to.tsx docs/guides/authentication
   ```

3. Copy a `post.md` from another directory and change its fields. Its title
   also titles the cover: run the script again after you change it.

Run the script again after any change to the original. Change a title or a
blog post's date, and the cover changes too.

## Publish

Merge first: the site deploys from `main`, and the canonical URL must answer
before dev.to links to it. Then post on dev.to the same day or the next.

1. Open https://dev.to/new.
2. Upload `cover.png` as the cover image, and set the title and tags from
   `post.md`.
3. Paste all of `body.md`.
4. Open **Post options** (the settings button next to **Publish**). Set the
   canonical URL, and pick the series from `post.md`, or type it the first
   time.
5. Preview, check the code blocks and the repository card at the end, then
   publish.

dev.to keeps no link to this folder. When a note changes after you post,
regenerate `body.md` and paste it into the live post too.

### Guides

Post the guides in their sidebar order, a few days apart: authentication, file
records, attachments, organizations, profile pictures, storage quotas, file
manager, cleanup. Every guide builds on Authentication, and the series keeps
them in that order on dev.to.

## Hashnode

Paste `body.md` without its last line: the `{% github %}` embed is dev.to only.
In the post settings, set the canonical URL as the original article's URL.

## Medium

Use **Import a story** with the canonical URL. Medium sets the canonical link
itself.

## What the script converts

dev.to takes neither MDX nor the site's code block meta. `scripts/dev-to.tsx`:

- Drops the frontmatter and imports. The title is its own field.
- Turns a code block `title` into a bold file name above the block. `npm` and
  `dotenv` blocks become `bash`. `[!code ++]` marks go, and lines marked
  `[!code --]` are dropped.
- Turns `<Callout>` into a blockquote, `<Cards>` into a list of links, and
  each `<Tab>` into its content under its label in bold. Any other component
  stops the script, so no raw tag reaches the editor.
- Joins each paragraph and list item into one line, so the source's wrapping
  never becomes line breaks.
- Makes links to the site, and to headings of the post, absolute.
- Adds a footer: who maintains dimah-s3, a link to the original (the blog
  post, or the docs page where the guide stays up to date), and the
  repository card.
