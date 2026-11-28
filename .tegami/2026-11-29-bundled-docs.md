---
packages:
  "@dimah-s3/core": minor
---

### Docs that match your version, in node_modules

`@dimah-s3/core` ships the product docs as Markdown in `docs/`. A coding agent in your app reads the docs of the installed version offline, at `node_modules/@dimah-s3/core/docs/`. It no longer has to rely on the training data of its model, or on a site that describes the newest release.

- **Contents.** `docs/README.md` names the version and lists every page. The pages are the `.md` versions of s3.dimah.dev/docs, with the demo code and the error catalog inlined and relative links between pages.
- **Every package.** The pages cover `@dimah-s3/server`, `@dimah-s3/react`, `@dimah-s3/ui`, `@dimah-s3/db`, and `@dimah-s3/share`, so there is one folder to read. Each package README names it.
- **Pointing an agent at it.** The starters from `@dimah-s3/cli` do. For an existing app, [Set up your coding agent](https://s3.dimah.dev/docs/quickstart#set-up-your-coding-agent) has the block for `AGENTS.md`, and the `npx skills add dimah-kz/dimah-s3` skill.
- **Size.** The package grows by about 0.9 MB unpacked and 0.2 MB packed. The browser bundle does not change, because nothing imports `docs/`.
