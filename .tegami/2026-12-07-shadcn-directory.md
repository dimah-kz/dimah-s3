---
packages:
  "@dimah-s3/core": patch
---

### shadcn registry without setup

`@dimah-s3` is in the shadcn registry directory, so `npx shadcn@latest add @dimah-s3/<item>` works without a `registries` entry in `components.json`: the CLI finds the registry and writes the entry. `ui/installation.md` in the bundled docs drops the setup step and keeps the manual entry in its FAQ. No API or runtime behavior changes.
