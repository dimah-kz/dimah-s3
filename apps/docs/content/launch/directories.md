# Directories

Places that list libraries, where developers and coding agents look. Most are a
one-time submission.

## shadcn registry directory

Done. `@dimah-s3` is listed since
[shadcn-ui/ui#12988](https://github.com/shadcn-ui/ui/pull/12988)
(2026-12-07), next to Better Upload. `npx shadcn add @dimah-s3/<item>`,
`shadcn view`, and `shadcn search @dimah-s3` work without a `components.json`
entry, and the registry shows on https://ui.shadcn.com/docs/directory. The
docs keep the manual `components.json` entry as an FAQ on
[UI installation](https://s3.dimah.dev/docs/ui/installation#frequently-asked-questions).

To change the description or logo, open a pull request that edits the
`@dimah-s3` entry in `apps/v4/registry/directory.json`.

[Registry Health](https://ui.shadcn.com/docs/registry/health) checks the index
hourly, a sample of items daily, and one item a week with
`shadcn add --dry-run`. The health score and the item count order the
directory. Failed checks never remove the entry. To keep it ranked:

- Keep `https://s3.dimah.dev/r/registry.json` and the item files online. An
  index that fails for 24 hours is Unavailable and sorts last.
- Keep bot protection off `/r/*`. The CLI and the monitor fetch it without a
  browser.
- Do not rename or remove items. Install commands name them.
- The weekly dry run uses the `radix-vega` style, which has no `toast`, so the
  items that depend on `toast` fail it. Reported in
  [shadcn-ui/ui#13055](https://github.com/shadcn-ui/ui/issues/13055). Do not
  pin `toast` to one style's URL to pass it: the items need a Base UI style
  either way.

## Context7

Coding agents in Cursor, Claude Code, and other editors fetch library docs from
Context7. The repository root has a `context7.json` that limits indexing to the
product docs and package READMEs and adds rules for agents.

1. Open https://context7.com/add-library and choose the **GitHub** tab.
2. Paste `https://github.com/dimah-kz/dimah-s3` and submit.
3. Once it is indexed, claim the library to get the admin panel:
   https://context7.com/docs/howto/claiming-libraries

## Awesome lists

Open one pull request per list. Read its contributing guide first: most want
alphabetical order and a specific line format.

| List                                                                             | Section                    |
| -------------------------------------------------------------------------------- | -------------------------- |
| [awesome-shadcn-ui](https://github.com/birobirobiro/awesome-shadcn-ui)           | Libs and components        |
| [awesome-react-components](https://github.com/brillout/awesome-react-components) | Form components: uploader  |
| [awesome-nextjs](https://github.com/unicodeveloper/awesome-nextjs)               | Extensions or boilerplates |

Entry text:

```md
- [dimah-s3](https://github.com/dimah-kz/dimah-s3) - The standard file backend for your own S3-compatible bucket, with headless React hooks, shadcn components, and plugins.
```

## Alternative directories

People search for "UploadThing alternative". These sites answer that search.

- **AlternativeTo:** https://alternativeto.net. Add dimah-s3 as an
  alternative to UploadThing. Category: developer tools. License: open source.
- **OpenAlternative:** https://openalternative.co. Submit dimah-s3 as an
  open-source alternative to UploadThing.

Description for both:

```text
The standard file backend for the bucket you own. dimah-s3 is an open-source, full-stack S3 framework for React and Next.js on Amazon S3, Cloudflare R2, MinIO, or any S3-compatible bucket. The server signs each upload, the browser sends the file straight to the bucket, and the server confirms it with HeadObject. Includes headless React hooks, shadcn components, private downloads, guarded deletes, and plugins for database records and share links.
```

## Search engines

Google Search Console is set up with the HTML file in `public/`.

1. **Bing Webmaster Tools** (https://www.bing.com/webmasters): sign in and import
   the site from Google Search Console. ChatGPT search and Copilot draw on
   Bing's index.
2. Submit `https://s3.dimah.dev/sitemap.xml` in both tools.
3. After each new guide, request indexing for its URL in both tools.

## GitHub

- **Description**, the line under the repository name and in search results:

  ```bash
  gh repo edit dimah-kz/dimah-s3 --description "The full-stack S3 framework for TypeScript, built on AWS SDK v3."
  ```

- **Social preview:** Settings → General → Social preview. Upload a 1280×640
  image. Without one, shared links show GitHub's default card with the name and
  stats.
- **Discussions:** Settings → General → Features → Discussions, so people can
  ask questions without opening an issue.
