# Directories

Places that list libraries, where developers and coding agents look. Most are a
one-time submission.

## shadcn registry directory

The official directory on ui.shadcn.com lists registry namespaces. Once
`@dimah-s3` is listed, `npx shadcn add @dimah-s3/upload` works without editing
`components.json`, and the registry shows up in the directory. Better Upload is
listed already.

1. Fork https://github.com/shadcn-ui/ui.
2. Add this entry to the end of the array in `apps/v4/registry/directory.json`:

   ```json
   {
     "name": "@dimah-s3",
     "homepage": "https://s3.dimah.dev",
     "url": "https://s3.dimah.dev/r/{name}.json",
     "description": "Uploads, downloads, and deletes for your own S3-compatible bucket: dropzone, upload field, avatar upload, and a file browser, on headless React hooks.",
     "logo": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='var(--foreground)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M12 13v8'/><path d='M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242'/><path d='m8 17 4-4 4 4'/></svg>"
   }
   ```

3. Run `pnpm validate:registries` in the fork.
4. Open a pull request titled `feat(registry): add @dimah-s3`.

Follow the steps on https://ui.shadcn.com/docs/registry/registry-index if they
differ from these.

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
  gh repo edit dimah-kz/dimah-s3 --description "The standard file backend for the bucket you own. The full-stack S3 framework for TypeScript, built on AWS SDK v3, with React hooks and shadcn UI."
  ```

- **Social preview:** Settings → General → Social preview. Upload a 1280×640
  image. Without one, shared links show GitHub's default card with the name and
  stats.
- **Discussions:** Settings → General → Features → Discussions, so people can
  ask questions without opening an issue.
