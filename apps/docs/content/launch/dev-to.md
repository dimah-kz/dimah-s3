# dev.to, Hashnode, and Medium

Cross-post the R2 guide so it ranks where people search, while Google credits
the original on s3.dimah.dev. Every copy points its canonical URL at the
original.

## dev.to

Fill these in the editor at https://dev.to/new:

| Field         | Value                                                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Cover image   | [dev-to-cover.png](./dev-to-cover.png)                                                                                     |
| Title         | `Upload files to Cloudflare R2 from Next.js`                                                                               |
| Tags          | `nextjs`, `react`, `cloudflare`, `webdev`                                                                                  |
| Body          | All of [dev-to-body.md](./dev-to-body.md)                                                                                  |
| Canonical URL | `https://s3.dimah.dev/blog/cloudflare-r2-nextjs-uploads`, under the settings button next to **Publish** (**Post options**) |

Preview it, then publish.

## Hashnode

Paste [dev-to-body.md](./dev-to-body.md) without its last line (the
`{% github %}` tag is dev.to only). Set the original URL as the canonical
URL in the post settings.

## Medium

Use **Import a story** with the original URL. Medium sets the canonical link
itself.

## When the guide changes

Regenerate `dev-to-body.md` from `../blog/cloudflare-r2-nextjs-uploads.mdx`:
code block titles become a bold file name above the block, `npm` blocks
become `bash`, `[!code ++]` marks go, and links become absolute.
