import type { MetadataRoute } from "next";
import { getPosts, getTags } from "@/lib/blog";
import { getBlogPages } from "@/lib/blog-content";
import { blogAuthors, blogSource, source } from "@/lib/source";
import { blogRoute } from "@/lib/shared";
import { canonicalUrl } from "@/lib/site-url";

/**
 * `/sitemap.xml` — 1 home · 0.9 intro/quickstart · 0.8 decision pages · 0.6
 * blog · then by depth.
 *
 * `lastmod` is the last commit that changed a page's source, so crawlers
 * revisit what changed. Pages built from code (home) have none: a build date
 * would claim a change on every deploy.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts(blogSource.getPages(), blogAuthors);
  const postDates = new Map(
    blogSource
      .getPages()
      .map((page) => [
        page.url,
        latest(
          page.data.lastModified,
          page.data.date === undefined ? undefined : new Date(page.data.date),
        ),
      ]),
  );
  const newestPost = (urls: string[]) =>
    latest(...urls.map((url) => postDates.get(url)));
  const tags = getTags(posts).map((tag) => ({
    url: tag.url,
    lastModified: newestPost(
      posts
        .filter((post) => post.tags.some((item) => item.slug === tag.slug))
        .map((post) => post.url),
    ),
  }));
  const allPosts = newestPost(posts.map((post) => post.url));

  return [
    entry(canonicalUrl("/"), 1),
    entry(canonicalUrl(blogRoute), 0.6, allPosts),
    entry(canonicalUrl(`${blogRoute}/tags`), 0.4, allPosts),
    ...tags.map((tag) => entry(canonicalUrl(tag.url), 0.4, tag.lastModified)),
    ...getBlogPages().map((page) =>
      entry(canonicalUrl(page.url), 0.5, postDates.get(page.url)),
    ),
    ...source
      .getPages()
      .map((page) =>
        entry(
          canonicalUrl(page.url),
          docsPriority(page.url),
          page.data.lastModified,
        ),
      ),
  ].sort(byImportance);
}

function entry(
  url: string,
  priority: number,
  lastModified?: Date,
): MetadataRoute.Sitemap[number] {
  return {
    url,
    lastModified,
    changeFrequency: priority >= 0.8 ? "weekly" : "monthly",
    priority,
  };
}

/** The newest of `dates`, skipping unknown ones. */
function latest(...dates: (Date | undefined)[]): Date | undefined {
  let newest: Date | undefined;
  for (const date of dates) {
    if (date && (!newest || date > newest)) newest = date;
  }
  return newest;
}

function docsPriority(url: string): number {
  if (url === "/docs" || url === "/docs/quickstart") return 0.9;
  if (url === "/docs/comparison") return 0.8;

  const depth = url.split("/").filter(Boolean).length;
  if (depth === 2) return 0.7;
  if (depth === 3) return 0.5;
  return 0.3;
}

function byImportance(
  a: MetadataRoute.Sitemap[number],
  b: MetadataRoute.Sitemap[number],
) {
  return (b.priority ?? 0) - (a.priority ?? 0) || a.url.localeCompare(b.url);
}
