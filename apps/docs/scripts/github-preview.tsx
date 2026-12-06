import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { HeroCard } from "../src/components/og/hero-card";
import { renderImage } from "../src/components/og/render-image";

/**
 * The repository's social preview on GitHub: the site's share card at 2:1,
 * without the version badge, which would go stale. GitHub shows it at up to
 * 1280×640 and takes a file under 1 MB. The card keeps its 630px height and
 * lays out at 1260×630, rendered at 1280/1260 the pixel density.
 *
 * Upload it in the repository's Settings → General → Social preview.
 */
const size = { width: 1280, height: 640 };
const devicePixelRatio = size.width / 1260;

if (size.width !== size.height * 2) {
  throw new Error("GitHub social previews use a 2:1 frame");
}

// Run from `apps/docs`: the card's fonts load from `src/assets/og`.
const root = process.cwd();

// Takumi sizes the canvas in device pixels and lays out in CSS pixels.
const image = await renderImage(<HeroCard version={false} />, {
  ...size,
  devicePixelRatio,
});

const output = join(root, "content", "launch", "github-social-preview.png");
await writeFile(output, image);
console.log(`${output} (${Math.round(image.byteLength / 1024)} KB)`);
