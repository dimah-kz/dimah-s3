# Positioning

How dimah-s3 introduces itself. Read it before you write a tagline, a page intro, a package or repo description, the README, the landing page, the comparison, or copy that agents read (`llms.txt`, the skill, `context7.json`).

## What it is

**The full-stack S3 framework for TypeScript.**

The app keeps its bucket, and dimah-s3 defines the standard file backend on top of it: presigned upload, verified confirm, download, and delete on the server, a typed client and headless hooks in React, shadcn components, and plugins for database records (`db()`) and share links (`share()`). It builds on AWS SDK v3: the app passes its own `S3Client`.

Uploads are the first feature, not the category. Lead with the whole lifecycle: upload, download, delete, browse, and share.

## The story

Tell it in this order, in any length:

1. **The repetition.** Every app that stores files rebuilds the same backend: a presign endpoint behind auth, a check that the upload landed, private downloads, deletes only the owner can run, a table of who owns what, an uploader wired to all of it, and share links.
2. **The gap.** A hosted service keeps the files and bills for them. An upload widget stops once the bytes arrive. The AWS SDK gives every S3 call and leaves the rest to each team.
3. **The model.** [Better Auth](https://www.better-auth.com) solved the same problem for authentication. The app keeps its own database, and Better Auth defines the standard on top of it: the schema, the endpoints, the server API, a typed client, and a plugin ecosystem. Dimah calls that architecture a masterpiece; it is the reason dimah-s3 exists.
4. **The answer.** dimah-s3 brings the Better Auth architecture to files. The app keeps its bucket, and its database when it wants records. dimah-s3 defines the standard file backend on top: one protocol, named routes and their endpoints, the tables, a typed client, React hooks and components, and plugins. The app keeps only its own rules.
5. **The intent.** Solve it once, properly, in the open, so the next app starts from the standard instead of from zero.

The Better Auth link is architecture, not affiliation. The parallel holds piece by piece, and the Introduction shows it as a table ("If you know Better Auth"): `betterAuth()` → `dimahS3()`, `auth.handler` → `s3.handler`, `auth.api` → `s3.api`, `createAuthClient()` → `createS3Client()`, database adapters and a schema CLI → `db()` and `runCli`, plugins → plugins. Keep it to pieces that exist on both sides.

## Principles

These are the claims every introduction rests on. Each is true in `packages/*/src`; do not claim more.

1. **Your bucket, your keys.** Files stay in the app's S3-compatible bucket. Credentials never leave the server.
2. **The server decides, the bucket moves the bytes.** The browser sends a route name. The server runs guards, picks the key, and signs. Files never stream through the app process (the file proxy is opt-in).
3. **Trust S3, not the browser.** Confirm reads size and type with `HeadObject`. A signed ticket stops the browser from changing the key, route, or size.
4. **Built on the AWS SDK, not instead of it.** dimah-s3 owns the file lifecycle. List, copy, tagging, and the rest stay direct `@aws-sdk/client-s3` calls.
5. **The app owns policy.** Auth, quotas, and business rules run in the app's guards and hooks.
6. **One protocol.** `@dimah-s3/core` defines every request, response, and error code. The server, the client, and every plugin share it.
7. **Layers you opt into.** Server first. Hooks, UI, `db()`, `share()`, and custom plugins when the app needs them.
8. **Written for people and agents.** Every page has a Markdown twin, the installed version ships its docs, and a skill teaches the app's agent.

## Canonical copy

Change it here first, then in every place below.

| Use                 | Copy                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tagline             | The full-stack S3 framework for TypeScript                                                                                                                                                                                     |
| One sentence        | Upload, download, delete, browse, and share files on your own S3-compatible bucket, built on AWS SDK v3, with React hooks and shadcn UI.                                                                                       |
| Meta (≤ 160 chars)  | Upload, download, delete, browse, and share files in your own S3, R2, or MinIO bucket. Built on AWS SDK v3 for React and Next.js, with hooks and shadcn UI.                                                                    |
| GitHub repo         | The full-stack S3 framework for TypeScript. Upload, download, delete, browse, and share files on your own bucket, built on AWS SDK v3, with React hooks and shadcn UI.                                                         |
| Package README line | Part of [dimah-s3](https://s3.dimah.dev), the full-stack S3 framework for TypeScript.                                                                                                                                          |
| npm description     | What the package does, then "The server (client, UI) of dimah-s3, the full-stack S3 framework for TypeScript." Plugins say "… plugin for dimah-s3". Keyword `dimah-s3` on every package, `dimah-s3-plugin` on plugins          |
| Pull quote          | "Every app I built stored files, and every time I wrote the same backend again." / "dimah-s3 brings the Better Auth architecture to files. You keep your bucket, and dimah-s3 defines the standard file backend on top of it." |
| Byline              | Dimah, Creator of dimah-s3, linked to https://dimah.dev (`siteAuthor` in `apps/docs/src/lib/author.ts`)                                                                                                                        |

## Words

| Say                                                        | Not                                                                                     |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| S3 framework, the file layer of an app                     | File uploader, upload library, upload widget (as the category)                          |
| Built on AWS SDK v3, you pass your `S3Client`              | S3 SDK wrapper, replaces the AWS SDK                                                    |
| Your bucket, a bucket you own, S3-compatible               | Self-hosted storage, our storage                                                        |
| Follows the Better Auth architecture                       | A Better Auth plugin, made by or affiliated with Better Auth                            |
| Defines the standard file backend                          | Wraps S3, a thin layer over S3                                                          |
| Open-source UploadThing alternative (comparison, keywords) | The same phrase as a headline                                                           |
| Presign-first, verified confirm, server-owned keys         | Secure, blazing fast, powerful, the best, the most (no claim without a proof on a page) |

Counts that change (stars, downloads, versions) stay out of copy. The navbar shows the version.

## Where the copy lives

| Place                                  | Source                                                   | Notes                                                                  |
| -------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Landing H1, tab title, home Open Graph | `siteTagline` in `apps/docs/src/lib/shared.ts`           | The H1 and the card split it at `" for "`                              |
| Meta description, JSON-LD              | `siteDescription` in the same file                       |                                                                        |
| Landing sections                       | `apps/docs/src/app/(home)/page.tsx`                      | Hero, the pull quote, demo, code, principles, start                    |
| Introduction                           | `apps/docs/content/docs/(framework)/index.mdx`           | Holds "Why I built dimah-s3"                                           |
| Comparison                             | `apps/docs/content/docs/(framework)/comparison.mdx`      | See [Comparison](#comparison)                                          |
| Tab overviews                          | `server/index.mdx`, `react/index.mdx`, `ui/index.mdx`    | First sentence places the package among the layers                     |
| README                                 | `README.md`                                              | Minimal: what, quick start, packages, links                            |
| Package READMEs and npm metadata       | `packages/*/README.md`, `description` and `keywords`     | Reaches npm on the next release; no changelog file                     |
| Agent index                            | `llmDecisionSheet()` in `apps/docs/src/lib/llm-intro.ts` | `/llms.txt` and `/llms-full.txt`                                       |
| Context7                               | `context7.json`                                          |                                                                        |
| Consumer skill                         | `skills/dimah-s3/SKILL.md`                               | Reaches users on merge, not on release                                 |
| GitHub description and topics          | `gh repo edit dimah-kz/dimah-s3`                         | The maintainer runs it                                                 |
| Portfolio entry                        | dimah.dev, from the `dimah-portfolio` repository         | Outside this repo; tell the maintainer when the canonical copy changes |

## Voice

- Docs pages follow [docs.md](./docs.md): second person, present tense, no marketing adjectives.
- "Why I built dimah-s3" on the Introduction is the one first-person text. It is Dimah's voice, set in `<AuthorQuote>` (a quote with the author's avatar under it). The landing and the README quote two of its sentences word for word. Change it only when the maintainer asks, and keep the quotes in step.
- The first sentence of every intro says what the thing is without the page around it. Agents often read one paragraph.

## Comparison

- Fair first. Each competitor gets a "pick it when" that is true, and the page says when dimah-s3 is the wrong choice.
- A table cell states what the tool ships, from its official docs, not what someone can build on it.
- Facts carry a "last reviewed" date and the URLs they came from. Re-check them when you change a row.
- Keep the same verdicts in `llmDecisionSheet()`.
