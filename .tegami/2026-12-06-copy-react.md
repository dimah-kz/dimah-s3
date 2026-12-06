---
packages:
  "@dimah-s3/react": minor
---

### Copy files through useObjectList

An `ObjectListSource` can set `copyFile({ item, parent, name })`. `useObjectList` then returns `canCopy` and `copyEntries(entries, parent, { name? })`, which copies the files one at a time, reloads once, and resolves with an `ObjectListCopyResult` of what was copied and what failed. A copy is named after the file's saved name (`fileName`, else `name`) unless `name` says otherwise.

- **`useFormatError`.** Words `FEATURE_DISABLED` with `feature: "copy"` as "Copying is disabled".
- **Translations.** New keys for the copy actions, the dialog, and the toasts.
