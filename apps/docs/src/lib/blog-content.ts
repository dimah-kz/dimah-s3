import type { InferPageType } from "fumadocs-core/source";
import { getPosts } from "@/lib/blog";
import { absolutizeMarkdownUrls } from "@/lib/llm-intro";
import { blogAuthors, blogSource } from "@/lib/source";
import { appName, blogImageRoute, blogRoute, rssRoute } from "@/lib/shared";
import { getSiteUrl } from "@/lib/site-url";

export const blogDescription =
  "Releases, guides, and the decisions behind dimah-s3, the standard file backend for the bucket you own.";

/** `alternates.types` entry that points feed readers at the RSS feed. */
export const blogFeed = {
  "application/rss+xml": [{ title: `${appName} Blog`, url: rssRoute }],
};

export type BlogPage = InferPageType<typeof blogSource>;

/** Words a minute, for reading time. Code blocks count like prose. */
const wordsPerMinute = 220;

/** Minutes to read a post, at least one. */
export async function readingTime(page: BlogPage) {
  const text = await page.data.getText("processed");
  const words = text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return Math.max(1, Math.round(words / wordsPerMinute));
}

/** Posts of `pages`, newest first, with their reading time. */
export async function getBlogPosts(pages = blogSource.getPages()) {
  const minutes = new Map(
    await Promise.all(
      pages.map(async (page) => [page.url, await readingTime(page)] as const),
    ),
  );

  return getPosts(pages, blogAuthors).map((post) => ({
    ...post,
    readingTime: minutes.get(post.url),
  }));
}

/** Newest first, in the order `getPosts()` uses. */
export function getBlogPages() {
  const order = new Map(
    getPosts(blogSource.getPages(), blogAuthors).map((post, index) => [
      post.url,
      index,
    ]),
  );

  return blogSource.getPages().sort((a, b) => {
    return (order.get(a.url) ?? 0) - (order.get(b.url) ?? 0);
  });
}

export function blogNoteLines(origin: string) {
  return getBlogPages().map((post) => {
    const description = post.data.description
      ? `: ${post.data.description}`
      : "";

    return `- [${post.data.title}](${origin}${post.url}.md)${description}`;
  });
}

export function llmBlogSection(origin = getSiteUrl().origin) {
  return `## Notes\n\n${blogNoteLines(origin).join("\n")}\n`;
}

export function getBlogIndexLLMText() {
  const origin = getSiteUrl().origin;

  return `# Blog (${origin}${blogRoute})

${blogDescription}

${blogNoteLines(origin).join("\n")}
`;
}

export async function getBlogLLMText(page: BlogPage) {
  const processed = await page.data.getText("processed");
  const origin = getSiteUrl().origin;
  const absolute = absolutizeMarkdownUrls(processed, origin);

  return `# ${page.data.title} (${origin}${page.url})

${absolute}`;
}

export const blogTagsDescription = "Notes on direct uploads, by topic.";

/** Description of a tag page, like "2 posts tagged Guide." */
export function tagDescription(name: string, count: number) {
  return `${count} ${count === 1 ? "post" : "posts"} tagged ${name}.`;
}

export function getBlogPageImage(page: { slugs: string[] }) {
  return blogImage([...page.slugs, "image.png"]);
}

/** Card of `/blog/tags`, or of one tag's page when given its slug. */
export function getBlogTagImage(slug?: string) {
  return blogImage(slug ? ["tags", slug, "image.png"] : ["tags", "image.png"]);
}

function blogImage(segments: string[]) {
  return {
    segments,
    url: `${blogImageRoute}/${segments.join("/")}`,
  };
}
