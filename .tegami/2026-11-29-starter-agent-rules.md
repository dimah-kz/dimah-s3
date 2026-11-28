---
packages:
  "@dimah-s3/cli": patch
---

### Starters send coding agents to the docs and the issue rules

The `AGENTS.md` that `create` writes into every starter carries a `dimah-s3-agent-rules` block. It tells the app's coding agent to read the docs of the installed version in `node_modules/@dimah-s3/core/docs/`, and to follow [Report an issue](https://s3.dimah.dev/docs/report-an-issue) when the library contradicts its docs or lacks a feature it should own. The agent drafts the issue and asks before anything is filed.

- **`CLAUDE.md`.** Every starter has one that imports `AGENTS.md`, because Claude Code does not read `AGENTS.md`.
- **An existing app.** The [quickstart](https://s3.dimah.dev/docs/quickstart#set-up-your-coding-agent) shows the same block, and the `npx skills add dimah-kz/dimah-s3` skill that carries the same rules.
