# Positioning

How dimah-s3 introduces itself. Read it before you write a tagline, a page intro, a package or repo description, the README, the landing page, the comparison, or copy that agents read (`llms.txt`, the skill, `context7.json`).

## What it is

**The full-stack S3 framework for TypeScript.**

dimah-s3 builds on AWS SDK v3. The app passes its own `S3Client`, and dimah-s3 adds the file layer every app needs around it: presigned upload, verified confirm, download, and delete on the server, headless hooks in React, shadcn components, and plugins for database records (`db()`) and share links (`share()`). The design follows [Better Auth](https://www.better-auth.com): one server instance, a typed client, and plugins for the rest.

Uploads are the first feature, not the category. Lead with the whole lifecycle: upload, download, delete, browse, and share.

## Why it exists

Every app that stores files rebuilds the same backend: a presign endpoint behind auth, a check that the upload landed, private downloads, deletes only the owner can run, a table of who owns what, an uploader wired to all of it, and share links. The alternatives each stop short: a hosted service keeps the files and bills for them, an upload widget stops at the upload, and the AWS SDK alone leaves the glue to every team. dimah-s3 writes that layer once, in the open.

## Principles

These are the claims every introduction rests on. Each is true in `packages/*/src`; do not claim more.

1. **Your bucket, your keys.** Files stay in the app's S3-compatible bucket. Credentials never leave the server.
2. **The server decides, the bucket moves the bytes.** The browser sends a route name. The server runs guards, picks the key, and signs. Files never stream through the app process (the file proxy is opt-in).
3. **Trust S3, not the browser.** Confirm reads size and type with `HeadObject`. A signed ticket stops the browser from changing the key, route, or size.
4. **Built on the AWS SDK, not instead of it.** dimah-s3 owns the file lifecycle. List, copy, tagging, and the rest stay direct `@aws-sdk/client-s3` calls.
5. **The app owns policy.** Auth, quotas, and business rules run in the app's guards and hooks.
6. **Layers you opt into.** Server first. Hooks, UI, `db()`, `share()`, and custom plugins when the app needs them.
7. **Written for people and agents.** Every page has a Markdown twin, the installed version ships its docs, and a skill teaches the app's agent.

## Canonical copy

Change it here first, then in every place below.

| Use                 | Copy                                                                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tagline             | The full-stack S3 framework for TypeScript                                                                                                                             |
| One sentence        | Upload, download, delete, browse, and share files on your own S3-compatible bucket, built on AWS SDK v3, with React hooks and shadcn UI.                               |
| Meta (≤ 160 chars)  | Upload, download, delete, browse, and share files in your own S3, R2, or MinIO bucket. Built on AWS SDK v3 for React and Next.js, with hooks and shadcn UI.            |
| GitHub repo         | The full-stack S3 framework for TypeScript. Upload, download, delete, browse, and share files on your own bucket, built on AWS SDK v3, with React hooks and shadcn UI. |
| Package README line | Part of [dimah-s3](https://s3.dimah.dev), the full-stack S3 framework for TypeScript.                                                                                  |

## Words

| Say                                                        | Not                                                                                     |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| S3 framework, the file layer of an app                     | File uploader, upload library, upload widget (as the category)                          |
| Built on AWS SDK v3, you pass your `S3Client`              | S3 SDK wrapper, replaces the AWS SDK                                                    |
| Your bucket, a bucket you own, S3-compatible               | Self-hosted storage, our storage                                                        |
| Inspired by Better Auth (the API design)                   | A Better Auth plugin, made by Better Auth                                               |
| Open-source UploadThing alternative (comparison, keywords) | The same phrase as a headline                                                           |
| Presign-first, verified confirm, server-owned keys         | Secure, blazing fast, powerful, the best, the most (no claim without a proof on a page) |

Counts that change (stars, downloads, versions) stay out of copy. The navbar shows the version.

## Where the copy lives

| Place                                  | Source                                                   | Notes                                                                  |
| -------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Landing H1, tab title, home Open Graph | `siteTagline` in `apps/docs/src/lib/shared.ts`           | The H1 and the card split it at `" for "`                              |
| Meta description, JSON-LD              | `siteDescription` in the same file                       |                                                                        |
| Landing sections                       | `apps/docs/src/app/(home)/page.tsx`                      |                                                                        |
| Introduction                           | `apps/docs/content/docs/(framework)/index.mdx`           | Holds "Why I built dimah-s3"                                           |
| Comparison                             | `apps/docs/content/docs/(framework)/comparison.mdx`      | See [Comparison](#comparison)                                          |
| Tab overviews                          | `server/index.mdx`, `react/index.mdx`, `ui/index.mdx`    | First sentence places the package among the layers                     |
| README                                 | `README.md`                                              | Minimal: what, quick start, packages, links                            |
| Package READMEs                        | `packages/*/README.md`                                   | The README line above. Reaches npm on the next release                 |
| Agent index                            | `llmDecisionSheet()` in `apps/docs/src/lib/llm-intro.ts` | `/llms.txt` and `/llms-full.txt`                                       |
| Context7                               | `context7.json`                                          |                                                                        |
| Consumer skill                         | `skills/dimah-s3/SKILL.md`                               | Reaches users on merge, not on release                                 |
| GitHub description and topics          | `gh repo edit dimah-kz/dimah-s3`                         | The maintainer runs it                                                 |
| Portfolio entry                        | dimah.dev, from the `dimah-portfolio` repository         | Outside this repo; tell the maintainer when the canonical copy changes |

## Voice

- Docs pages follow [docs.md](./docs.md): second person, present tense, no marketing adjectives.
- "Why I built dimah-s3" on the Introduction is the one first-person text. It is Dimah's voice. Change it only when the maintainer asks; the landing quotes it.
- The first sentence of every intro says what the thing is without the page around it. Agents often read one paragraph.

## Comparison

- Fair first. Each competitor gets a "pick it when" that is true, and the page says when dimah-s3 is the wrong choice.
- A table cell states what the tool ships, from its official docs, not what someone can build on it.
- Facts carry a "last reviewed" date and the URLs they came from. Re-check them when you change a row.
- Keep the same verdicts in `llmDecisionSheet()`.
