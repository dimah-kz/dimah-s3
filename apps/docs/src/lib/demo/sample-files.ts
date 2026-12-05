/**
 * Real files behind object keys the demos list. Each one is served from
 * `public/demo/` at its key's path, so previews, thumbnails, and downloads
 * show actual bytes. Keys follow `uploads/{id}/{name}`.
 */
const SAMPLE_TYPES: Record<string, string> = {
  // Download and ObjectCard actions demos.
  "uploads/2c9a/price-list.pdf": "application/pdf",
  // ObjectList demo.
  "uploads/brand/Brand-guidelines-final-approved-for-print-and-web-Q4-2026-do-not-rename.pdf":
    "application/pdf",
  "uploads/cover/Cover.jpg": "image/jpeg",
  "uploads/notes/Launch notes.md": "text/markdown",
  "uploads/roadmap/Roadmap.pdf": "application/pdf",
  "uploads/pricing/Pricing.xlsx":
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "uploads/jingle/Jingle.wav": "audio/wav",
  "uploads/contract/Contract.docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "uploads/spec/Product spec.md": "text/markdown",
  "uploads/budget/Q4 budget.xlsx":
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "uploads/mountains/Mountains.jpg": "image/jpeg",
  "uploads/release/Release notes.txt": "text/plain",
  "uploads/proposal/Proposal.pdf": "application/pdf",
  "uploads/a11y/Accessibility.md": "text/markdown",
  "uploads/q1/Q1.pdf": "application/pdf",
  "uploads/q2/Q2.pdf": "application/pdf",
  "uploads/q3/Q3.pdf": "application/pdf",
  "uploads/q4/Q4.pdf": "application/pdf",
  "uploads/receipt/Receipt.png": "image/png",
  "uploads/january/January.pdf": "application/pdf",
  "uploads/hero/Hero.jpg": "image/jpeg",
  "uploads/logo/Logo.svg": "image/svg+xml",
  "uploads/icon/Icon.png": "image/png",
  "uploads/social/Social.png": "image/png",
  "uploads/texture/Texture.jpg": "image/jpeg",
  "uploads/wordmark/Wordmark.svg": "image/svg+xml",
  "uploads/aurora/Aurora.jpg": "image/jpeg",
  "uploads/pattern/Pattern.png": "image/png",
};

export type DemoSampleFile = { url: string; contentType: string };

/** The sample file stored at `key`, or `null` when there is none. */
export function getDemoSampleFile(key: string): DemoSampleFile | null {
  if (!Object.hasOwn(SAMPLE_TYPES, key)) return null;
  const path = `/demo/${key.split("/").map(encodeURIComponent).join("/")}`;
  // Absolute, like a presigned URL, so Copy link and Open in new tab work.
  const origin = globalThis.location?.origin ?? "http://localhost";
  return { url: new URL(path, origin).href, contentType: SAMPLE_TYPES[key] };
}
