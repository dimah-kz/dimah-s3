---
packages:
  "@dimah-s3/core": patch
---

### Step anchors without the step marker

The docs that `@dimah-s3/core` ships in `docs/`, like the pages on s3.dimah.dev, drop the step marker from heading anchors. Links between the bundled pages use the new anchors.

- **Tagged steps.** `### Install [step]` is `#install`. It was `#install-step`.
- **Numbered steps.** `## 1. Create the client` is `#create-the-client`. It was `#1-create-the-client`.
