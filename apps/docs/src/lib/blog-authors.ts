import type { BlogAuthor } from "./blog";

/**
 * Blog authors, by the key a post lists in its `authors` frontmatter.
 *
 * `scripts/dev-to.tsx` reads it for the byline on a dev.to cover, so it
 * stays free of the fumadocs collections that `source.ts` loads.
 */
export const blogAuthors: Record<string, BlogAuthor> = {
  dimah: {
    name: "dimah",
    title: "Creator of dimah-s3",
    url: "https://github.com/dimah-kz",
    image: "/dimah-avatar.png",
    x: "dimahkzx",
  },
};
