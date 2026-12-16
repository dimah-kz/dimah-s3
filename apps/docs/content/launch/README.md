# Launch

Paste sources for introducing dimah-s3 outside X: Hacker News, Reddit, dev.to,
AWS Builder Center, daily.dev, freeCodeCamp, newsletters, directories, and
people who write roundups. These files are not site routes. X posts stay in
[`../x/`](../x/README.md).

Facts stay aligned with the docs and the root README. When a post names a
feature, the docs page for it must exist.

| File                                                      | Where it goes                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------ |
| [show-hn.md](./show-hn.md)                                | Hacker News: title, URL, and the first comment                     |
| [reddit.md](./reddit.md)                                  | r/nextjs, r/reactjs, r/webdev, r/CloudFlare                        |
| [../dev-to/](../dev-to/README.md)                         | dev.to, Hashnode, and Medium copies of blog posts, with canonical  |
| [../aws-builder-center/](../aws-builder-center/README.md) | AWS Builder Center copies of the posts about S3                    |
| [daily-dev.md](./daily-dev.md)                            | daily.dev Squads: which posts to share, and how                    |
| [freecodecamp.md](./freecodecamp.md)                      | freeCodeCamp News: the application and the tutorial's plan         |
| [newsletters.md](./newsletters.md)                        | This Week in React, JavaScript Weekly, React Status, Node Weekly   |
| [directories.md](./directories.md)                        | shadcn directory, Context7, awesome lists, alternative directories |
| [outreach.md](./outreach.md)                              | Messages to roundup authors and to people asking about uploads     |
| [github-social-preview.png](./github-social-preview.png)  | The repository's link card: Settings → General → Social preview    |

## Before you post

- Read the community's self-promotion rules and use the flair it asks for.
- Say that you built it.
- Rewrite the opening paragraph in your own words. Readers spot a template.
- Stay for the first few hours and answer every comment.
- One channel a day. Do not paste the same text into several communities at
  once.
- Link the docs or a guide, not only the repository.

## GitHub social preview

Every link to the repository (in a post, a chat, or a search result) shows this
card instead of GitHub's default. It is the site's share card at 2:1, without
the version badge, which would go stale.

1. Open https://github.com/dimah-kz/dimah-s3/settings and find **Social
   preview** under General.
2. Click **Edit**, then **Upload an image**, and pick
   `github-social-preview.png`.

After the slogan or the card changes, render it again from `apps/docs`:

```bash
pnpm dlx tsx scripts/github-preview.tsx
```
