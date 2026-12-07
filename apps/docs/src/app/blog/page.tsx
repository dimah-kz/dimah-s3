import type { Metadata } from "next";
import {
  BlogCards,
  BlogDescription,
  BlogFeaturedCard,
  BlogHeader,
  BlogRssLink,
  BlogShell,
  BlogTagFilter,
  BlogTitle,
} from "@/components/blog";
import { getTags } from "@/lib/blog";
import { enterDelay, enterHeadline } from "@/lib/motion";
import { cn } from "cn";
import { blogDescription, blogFeed, getBlogPosts } from "@/lib/blog-content";
import { appName, blogImageRoute, blogRoute, shareImage } from "@/lib/shared";
import { getSiteUrl } from "@/lib/site-url";
import { blogJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";

const blogTitle = "Blog";
const image = shareImage(`${blogImageRoute}/image.png`, blogTitle);

export const metadata: Metadata = {
  alternates: {
    canonical: blogRoute,
    types: {
      "text/markdown": `${blogRoute}.md`,
      ...blogFeed,
    },
  },
  description: blogDescription,
  openGraph: {
    description: blogDescription,
    images: image,
    siteName: appName,
    title: blogTitle,
    type: "website",
    url: blogRoute,
  },
  title: blogTitle,
  twitter: {
    card: "summary_large_image",
    creator: "@dimahkzx",
    description: blogDescription,
    images: image,
    site: "@dimahkzx",
    title: blogTitle,
  },
};

/**
 * The blog's landing enters like the site's: the title rises out of a soft
 * blur, then the description and the tags, and the newest post rises in under
 * them. Older posts reveal as they scroll into view.
 */
export default async function Page() {
  const posts = await getBlogPosts();
  const [latest, ...older] = posts;

  return (
    <BlogShell>
      <JsonLd
        data={blogJsonLd({
          origin: getSiteUrl().origin,
          title: `${appName} Blog`,
          description: blogDescription,
          posts,
        })}
      />
      <BlogHeader className="gap-5">
        <div
          className={cn(
            enterHeadline,
            "flex w-full items-center justify-between gap-4",
          )}
        >
          <BlogTitle className="text-4xl sm:text-5xl">{blogTitle}</BlogTitle>
          <BlogRssLink className="-me-3" />
        </div>
        <BlogDescription className={enterHeadline} style={enterDelay(80)}>
          {blogDescription}
        </BlogDescription>
        <BlogTagFilter tags={getTags(posts)} className="pt-1" />
      </BlogHeader>
      {latest ? <BlogFeaturedCard post={latest} /> : null}
      {older.length > 0 ? <BlogCards posts={older} /> : null}
    </BlogShell>
  );
}
