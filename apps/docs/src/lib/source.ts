import { blogPosts, docs } from "collections/server";
import { findPath } from "fumadocs-core/page-tree";
import type * as PageTree from "fumadocs-core/page-tree";
import { type InferPageType, loader } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/lucide-icons";
import { toFumadocsSource } from "fumadocs-mdx/runtime/server";
import type { BlogAuthor } from "@/lib/blog";
import { blogRoute, docsImageRoute, docsRoute } from "./shared";
import type { Crumb } from "./structured-data";
import { getSiteUrl } from "./site-url";
import { absolutizeMarkdownUrls, LLM_PAGE_PRIORITY } from "./llm-intro";
import { inlineMdxComponents } from "./llm-markdown";

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin()],
});

export const blogSource = loader({
  baseUrl: blogRoute,
  source: toFumadocsSource(blogPosts, []),
});

export const blogAuthors: Record<string, BlogAuthor> = {
  dimah: {
    name: "dimah",
    title: "Creator of dimah-s3",
    url: "https://github.com/dimah-kz",
    image: "/dimah-avatar.png",
    x: "dimahkzx",
  },
};

export function getPageImage(page: InferPageType<typeof source>) {
  const segments = [...page.slugs, "image.png"];

  return {
    segments,
    url: `${docsImageRoute}/${segments.join("/")}`,
  };
}

/**
 * The trail to a docs page, for its `BreadcrumbList`: Docs, the sidebar tab,
 * each folder that has its own page, then the page. Folders without a page
 * ("Concepts", "Hooks") have no URL to link, so they are left out.
 */
export function getPageBreadcrumbs(
  page: InferPageType<typeof source>,
): Crumb[] {
  const crumbs: Crumb[] = [{ name: "Docs", url: docsRoute }];
  const add = (name: unknown, url: string | undefined) => {
    if (typeof name !== "string" || !url) return;
    if (crumbs.some((crumb) => crumb.url === url)) return;
    crumbs.push({ name, url });
  };

  const path =
    findPath(
      source.getPageTree().children,
      (node) => node.type === "page" && node.url === page.url,
    ) ?? [];
  for (const node of path) {
    if (node.type === "folder") add(node.name, folderPageUrl(node));
  }
  add(page.data.title, page.url);

  return crumbs;
}

/**
 * URL of a folder's own page, its `index.mdx`. Folders whose `meta.json`
 * lists `index` keep it among their children rather than in `index`.
 */
function folderPageUrl(folder: PageTree.Folder): string | undefined {
  if (folder.index) return folder.index.url;

  for (const child of folder.children) {
    if (child.type !== "page") continue;
    const file = source.getNodePage(child)?.path;
    if (file === "index.mdx" || file?.endsWith("/index.mdx")) return child.url;
  }
}

/** Markdown twin of a docs page (`/docs/page.md`), per llmstxt.org. */
export function getPageMarkdownUrl(page: InferPageType<typeof source>) {
  return { url: `${page.url}.md` };
}

export async function getLLMText(page: InferPageType<typeof source>) {
  const processed = await page.data.getText("processed");
  const origin = getSiteUrl().origin;
  const absolute = absolutizeMarkdownUrls(
    inlineMdxComponents(processed),
    origin,
  );

  return `# ${page.data.title} (${origin}${page.url})

${absolute}`;
}

export function orderPagesForLlms<T extends { url: string }>(pages: T[]): T[] {
  const rank = new Map<string, number>(
    LLM_PAGE_PRIORITY.map((url, index) => [url, index]),
  );

  return [...pages].sort((a, b) => {
    const aRank = rank.get(a.url) ?? Number.MAX_SAFE_INTEGER;
    const bRank = rank.get(b.url) ?? Number.MAX_SAFE_INTEGER;
    if (aRank !== bRank) return aRank - bRank;
    return a.url.localeCompare(b.url);
  });
}
