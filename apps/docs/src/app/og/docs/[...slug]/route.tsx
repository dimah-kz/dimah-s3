import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { findPath } from "fumadocs-core/page-tree";
import type * as PageTree from "fumadocs-core/page-tree";
import { HeroCard } from "@/components/og/hero-card";
import { IconTile, lucideIcon } from "@/components/og/icon-tile";
import { OgCard, ogSize } from "@/components/og/og-card";
import { renderImage } from "@/components/og/render-image";
import { getPageImage, source } from "@/lib/source";

export async function GET(
  _req: Request,
  { params }: RouteContext<"/og/docs/[...slug]">,
) {
  const { slug } = await params;
  const image = await renderDocsImage(slug);
  if (!image) notFound();

  return new Response(image, { headers: { "Content-Type": "image/png" } });
}

// Cached, so the build prerenders every page's card.
async function renderDocsImage(slug: string[]) {
  "use cache";
  cacheLife("max");

  const page = source.getPage(slug.slice(0, -1));
  if (!page) return null;

  // The docs index shares the landing hero, under its own eyebrow.
  if (page.slugs.length === 0) {
    return renderImage(
      <HeroCard eyebrow="Documentation" path={page.url} />,
      ogSize,
    );
  }

  const path = sidebarPath(page.url);
  // A lucide name from frontmatter; an element (frontmatter in code) has none.
  const icon =
    typeof page.data.icon === "string" ? page.data.icon : iconName(path);

  return renderImage(
    <OgCard
      art={<IconTile icon={lucideIcon(icon)} />}
      description={plain(page.data.description)}
      eyebrow={eyebrow(path, page.data.title)}
      path={page.url}
      title={page.data.title}
    />,
    ogSize,
  );
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    slug: getPageImage(page).segments,
  }));
}

/** Sidebar nodes from the top down to the page. */
function sidebarPath(url: string): PageTree.Node[] {
  return (
    findPath(
      source.getPageTree().children,
      (node) =>
        (node.type === "page" && node.url === url) ||
        (node.type === "folder" && node.index?.url === url),
    ) ?? []
  );
}

/**
 * The sidebar folders above the page, like "Server / Hooks". A folder named
 * like the page, its own index, is left out.
 */
function eyebrow(path: PageTree.Node[], title: string) {
  const names = path.flatMap((node) =>
    node.type === "folder" &&
    typeof node.name === "string" &&
    node.name !== title
      ? [node.name]
      : [],
  );

  return names.join(" / ") || "Documentation";
}

/** Icon name of the nearest node on the path that has one. */
function iconName(path: PageTree.Node[]): string | undefined {
  for (const node of path.toReversed()) {
    const icon =
      node.type === "page"
        ? source.getNodePage(node)?.data.icon
        : node.type === "folder"
          ? source.getNodeMeta(node)?.data.icon
          : undefined;
    if (typeof icon === "string" && icon) return icon;
  }
}

/** Frontmatter descriptions use backticks for code; cards have no code font. */
function plain(text?: string) {
  return text?.replaceAll("`", "").trim() || undefined;
}
