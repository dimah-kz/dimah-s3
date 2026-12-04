<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# apps/docs

Product docs (Fumadocs). Keep examples aligned with published APIs.

Writing rules, navigation, and page templates: [docs/agents/docs.md](../../docs/agents/docs.md). API references are hand-written Markdown tables, checked against `packages/*/src` — no `AutoTypeTable`.

Do not map `@dimah-s3/*` to source in this app's tsconfig (Next.js would compile those files with the docs `@/` alias).

`scripts/export-package-docs.mts` writes the docs that `@dimah-s3/core` ships (`bundle-docs`). It runs in Node, so what it imports from `src/lib` stays free of JSX and the `@/` alias: [docs/agents/docs.md](../../docs/agents/docs.md#bundled-copy).

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
