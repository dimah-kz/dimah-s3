import { cacheLife } from "next/cache";
import { getPosts } from "@/lib/blog";
import { blogDescription } from "@/lib/blog-content";
import { blogAuthors, blogSource } from "@/lib/source";
import { appName, blogRoute, rssRoute } from "@/lib/shared";
import { getSiteUrl } from "@/lib/site-url";

/**
 * `/rss.xml`: RSS 2.0 feed of the blog, newest post first. Written by hand:
 * the `feed` package that the Fumadocs guide uses adds a dependency for one
 * short template.
 */
export async function GET() {
  return new Response(await blogRss(), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}

async function blogRss() {
  "use cache";
  cacheLife("max");

  const origin = getSiteUrl().origin;
  const posts = getPosts(blogSource.getPages(), blogAuthors);
  const newest = posts.find((post) => post.date)?.date;

  const items = posts.map((post) => {
    const link = `${origin}${post.url}`;
    return [
      "    <item>",
      `      <title>${xml(post.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      post.description
        ? `      <description>${xml(post.description)}</description>`
        : undefined,
      post.date
        ? `      <pubDate>${post.date.toUTCString()}</pubDate>`
        : undefined,
      ...post.authors.map(
        (author) => `      <dc:creator>${xml(author.name)}</dc:creator>`,
      ),
      ...post.tags.map((tag) => `      <category>${xml(tag.name)}</category>`),
      "    </item>",
    ]
      .filter((line) => line !== undefined)
      .join("\n");
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xml(`${appName} Blog`)}</title>
    <link>${origin}${blogRoute}</link>
    <description>${xml(blogDescription)}</description>
    <language>en</language>
    <atom:link href="${origin}${rssRoute}" rel="self" type="application/rss+xml"/>${
      newest
        ? `\n    <lastBuildDate>${newest.toUTCString()}</lastBuildDate>`
        : ""
    }
${items.join("\n")}
  </channel>
</rss>
`;
}

/** Escapes text for an XML element. */
function xml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
