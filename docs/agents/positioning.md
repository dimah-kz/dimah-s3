# Positioning

How dimah-s3 introduces itself. Read it before you write a tagline, a page intro, a package or repo description, the README, the landing page, the comparison, or copy that agents read (`llms.txt`, the skill, `context7.json`).

## Identity

Three lines, each with one job. Do not merge them, and keep each in the places listed.

| Line    | Copy                                             | Job                                       | Where                                                                                                  |
| ------- | ------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Slogan  | The standard file backend for the bucket you own | Who we are: the promise, in our own words | The line under the landing H1 and the share card title, README bold line, JSON-LD `slogan`             |
| Tagline | The full-stack S3 framework for TypeScript       | What it is: the category, for search      | Landing H1, share card title, browser and search titles, the first sentence of intros, package READMEs |
| Hook    | The Better Auth architecture, for files          | Where it comes from: instant recognition  | The badge above the landing H1, linked to "If you know Better Auth"                                    |

The landing H1 is the tagline, so a first-time visitor learns what dimah-s3 is before the promise: a full-stack framework, not only a backend. The slogan follows as the first sentence under it and keeps "the bucket you own" in view.

The slogan is ours, so it never names another project. "Better Auth for files" says the same thing faster, but it borrows another brand's identity, reads as an affiliation, and stops fitting once dimah-s3 is known on its own. The hook carries the Better Auth link instead, in a smaller voice. All three live in `apps/docs/src/lib/shared.ts` (`siteSlogan`, `siteTagline`, `siteHook`).

"Standard" is the word the identity rests on: the app keeps its bucket, and dimah-s3 defines the standard on top of it. Use it for that meaning only, never as a boast.

## What it is

**The full-stack S3 framework for TypeScript.**

The app keeps its bucket, and dimah-s3 defines the standard file backend on top of it: presigned upload, verified confirm, download, and delete on the server, a typed client and headless hooks in React, shadcn components, and plugins for database records (`db()`) and share links (`share()`). It builds on AWS SDK v3: the app passes its own `S3Client`.

Uploads are the first feature, not the category. Lead with the whole lifecycle: upload, download, delete, browse, and share.

## The story

Tell it in this order. The Introduction tells it in two paragraphs; never make it longer.

1. **The repetition.** Every app that stores files rebuilds the same backend: a presign endpoint behind auth, a check that the upload landed, private downloads, deletes only the owner can run, a table of who owns what, an uploader wired to all of it, and share links.
2. **The gap.** A hosted service keeps the files and bills for them. An upload widget stops once the bytes arrive. The AWS SDK gives every S3 call and leaves the rest to each team.
3. **The model.** [Better Auth](https://www.better-auth.com) solved the same problem for authentication. The app keeps its own database, and Better Auth defines the standard on top of it: the schema, the endpoints, the server API, a typed client, and a plugin ecosystem. Dimah calls that architecture a masterpiece; it is the reason dimah-s3 exists.
4. **The answer.** dimah-s3 brings the Better Auth architecture to files. The app keeps its bucket, and its database when it wants records. dimah-s3 defines the standard file backend on top: one protocol, named routes and their endpoints, the tables, a typed client, React hooks and components, and plugins. The app keeps only its own rules.
5. **The intent.** Solve it once, properly, in the open, so the next app starts from the standard instead of from zero.

The Better Auth link is architecture, not affiliation. The Introduction says it in prose under "If you know Better Auth": if you know Better Auth, you already know dimah-s3. Keep it a short analogy, without a table or an API-by-API list. When an agent or a comparison needs the detail, the parallel holds piece by piece: `betterAuth()` → `dimahS3()`, `auth.handler` → `s3.handler`, `auth.api` → `s3.api`, `createAuthClient()` → `createS3Client()`, database adapters and a schema CLI → `db()` and `runCli`, plugins → plugins. Name only pieces that exist on both sides.

## Principles

These are the claims every introduction rests on. Each is true in `packages/*/src`; do not claim more.

1. **Your bucket, your keys.** Files stay in the app's S3-compatible bucket. Credentials never leave the server.
2. **The server decides, the bucket moves the bytes.** The browser sends a route name. The server runs guards, picks the key, and signs. Files never stream through the app process (the file proxy is opt-in).
3. **Trust S3, not the browser.** Confirm reads size and type with `HeadObject`. A signed ticket stops the browser from changing the key, route, or size.
4. **Built on the AWS SDK, not instead of it.** dimah-s3 owns the file lifecycle: upload, download, copy, and delete, each through a route. List, tagging, and the rest stay direct `@aws-sdk/client-s3` calls.
5. **The app owns policy.** Auth, quotas, and business rules run in the app's guards and hooks.
6. **One protocol.** `@dimah-s3/core` defines every request, response, and error code. The server, the client, and every plugin share it.
7. **Layers you opt into.** Server first. Hooks, UI, `db()`, `share()`, and custom plugins when the app needs them.
8. **Written for people and agents.** Every page has a Markdown twin, the installed version ships its docs, and a skill teaches the app's agent.

## Canonical copy

Change it here first, then in every place below.

| Use                 | Copy                                                                                                                                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Slogan              | The standard file backend for the bucket you own                                                                                                                                                                                                                                                              |
| Tagline             | The full-stack S3 framework for TypeScript                                                                                                                                                                                                                                                                    |
| Hook                | The Better Auth architecture, for files                                                                                                                                                                                                                                                                       |
| One sentence        | Upload, download, delete, browse, and share files on your own S3-compatible bucket, built on AWS SDK v3, with React hooks and shadcn UI.                                                                                                                                                                      |
| Meta (≤ 160 chars)  | Upload, download, delete, browse, and share files in your own S3, R2, or MinIO bucket. Built on AWS SDK v3 for React and Next.js, with hooks and shadcn UI.                                                                                                                                                   |
| GitHub repo         | The full-stack S3 framework for TypeScript, built on AWS SDK v3.                                                                                                                                                                                                                                              |
| Package README line | Part of [dimah-s3](https://s3.dimah.dev), the full-stack S3 framework for TypeScript.                                                                                                                                                                                                                         |
| npm description     | What the package does, then "The server (client, UI) of dimah-s3, the full-stack S3 framework for TypeScript." Plugins say "… plugin for dimah-s3". Keyword `dimah-s3` on every package, `dimah-s3-plugin` on plugins                                                                                         |
| Pull quote          | Labeled "Why I built dimah-s3", no headline of its own: "dimah-s3 brings the Better Auth architecture to files. You keep your bucket, and dimah-s3 defines the standard file backend on top of it." The first sentence in muted ink, the second in full, under an opening quotation mark on a row of its own. |
| Byline              | Dimah, Creator of dimah-s3, linked to https://dimah.dev (`siteAuthor` in `apps/docs/src/lib/author.ts`)                                                                                                                                                                                                       |

## Words

| Say                                                               | Not                                                                                     |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| The standard file backend, S3 framework, the file layer of an app | File uploader, upload library, upload widget (as the category)                          |
| Built on AWS SDK v3, you pass your `S3Client`                     | S3 SDK wrapper, replaces the AWS SDK                                                    |
| Your bucket, a bucket you own, S3-compatible                      | Self-hosted storage, our storage                                                        |
| Follows the Better Auth architecture                              | A Better Auth plugin, made by or affiliated with Better Auth                            |
| Defines the standard file backend                                 | Wraps S3, a thin layer over S3                                                          |
| Open-source UploadThing alternative (comparison, keywords)        | The same phrase as a headline                                                           |
| Presign-first, verified confirm, server-owned keys                | Secure, blazing fast, powerful, the best, the most (no claim without a proof on a page) |

Counts that change (stars, downloads, versions) stay out of copy. The navbar shows the version.

## Where the copy lives

| Place                             | Source                                                   | Notes                                                                                                   |
| --------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Landing H1, home Open Graph title | `siteTagline` in `apps/docs/src/lib/shared.ts`           | The H1 and the card split it at `" for "`                                                               |
| Browser tab and search titles     | `siteTitle` (`siteTagline`) in the same file             |                                                                                                         |
| Line under the landing H1         | `siteSlogan` in the same file                            | Also under the home Open Graph title                                                                    |
| Landing badge                     | `siteHook` in the same file                              |                                                                                                         |
| Meta description, JSON-LD         | `siteDescription` in the same file                       |                                                                                                         |
| Landing sections                  | `apps/docs/src/app/(home)/page.tsx`                      | Hero (the primary button opens the Introduction), the pull quote, file browser, principles, start       |
| Introduction                      | `apps/docs/content/docs/(framework)/index.mdx`           | Holds "Why I built dimah-s3"                                                                            |
| Comparison                        | `apps/docs/content/docs/(framework)/comparison.mdx`      | See [Comparison](#comparison)                                                                           |
| Tab overviews                     | `server/index.mdx`, `react/index.mdx`, `ui/index.mdx`    | First sentence places the package among the layers                                                      |
| README                            | `README.md`                                              | Minimal: what, quick start, packages, links                                                             |
| Package READMEs and npm metadata  | `packages/*/README.md`, `description` and `keywords`     | Reaches npm on the next release; no changelog file                                                      |
| Agent index                       | `llmDecisionSheet()` in `apps/docs/src/lib/llm-intro.ts` | `/llms.txt` and `/llms-full.txt`                                                                        |
| Context7                          | `context7.json`                                          |                                                                                                         |
| Consumer skill                    | `skills/dimah-s3/SKILL.md`                               | Reaches users on merge, not on release                                                                  |
| GitHub description and topics     | `gh repo edit dimah-kz/dimah-s3`                         | The maintainer runs it                                                                                  |
| Launch kit and X posts            | `apps/docs/content/launch/`, `apps/docs/content/x/`      | A title may lead with the reader's search ("UploadThing alternative"); the body uses the identity lines |
| Blog description and RSS          | `blogDescription` in `apps/docs/src/lib/blog-content.ts` |                                                                                                         |
| Portfolio entry                   | dimah.dev, from the `dimah-portfolio` repository         | Outside this repo; tell the maintainer when the canonical copy changes                                  |

## Voice

- Docs pages follow [docs.md](./docs.md): second person, present tense, no marketing adjectives.
- "Why I built dimah-s3" on the Introduction is the one first-person text. It is Dimah's voice, set in `<AuthorQuote>`: an opening quotation mark on a row of its own, the words, and the author's avatar under them. The landing quotes its key sentences word for word, and the README quotes its opening too. Change it only when the maintainer asks, and keep the quotes in step.
- The first sentence of every intro says what the thing is without the page around it. Agents often read one paragraph.

## Comparison

- Fair first. Each competitor gets a "pick it when" that is true, and the page says when dimah-s3 is the wrong choice.
- A table cell states what the tool ships, from its official docs, not what someone can build on it.
- Facts carry a "last reviewed" date and the URLs they came from. Re-check them when you change a row.
- Keep the same verdicts in `llmDecisionSheet()`.
