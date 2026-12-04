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
import { blogDescription, blogFeed, getBlogPosts } from "@/lib/blog-content";
import { appName, blogImageRoute, blogRoute, shareImage } from "@/lib/shared";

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

export default async function Page() {
  const posts = await getBlogPosts();
  const [latest, ...older] = posts;

  return (
    <BlogShell>
      <BlogHeader className="gap-5">
        <div className="flex w-full items-center justify-between gap-4">
          <BlogTitle className="text-4xl sm:text-5xl">{blogTitle}</BlogTitle>
          <BlogRssLink className="-me-3" />
        </div>
        <BlogDescription>{blogDescription}</BlogDescription>
        <BlogTagFilter tags={getTags(posts)} className="pt-1" />
      </BlogHeader>
      {latest ? <BlogFeaturedCard post={latest} /> : null}
      {older.length > 0 ? <BlogCards posts={older} /> : null}
    </BlogShell>
  );
}
