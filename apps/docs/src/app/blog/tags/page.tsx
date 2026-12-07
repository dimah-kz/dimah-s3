import type { Metadata } from "next";
import {
  BlogBackLink,
  BlogDescription,
  BlogHeader,
  BlogShell,
  BlogTagCards,
  BlogTitle,
} from "@/components/blog";
import { getPosts, getTags } from "@/lib/blog";
import { blogTagsDescription, getBlogTagImage } from "@/lib/blog-content";
import { blogSource } from "@/lib/source";
import { enterDelay, enterHeadline, enterPart } from "@/lib/motion";
import { appName, blogRoute, shareImage } from "@/lib/shared";
import { getSiteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { cn } from "cn";

const title = "Blog Tags";
const description = blogTagsDescription;
const image = shareImage(getBlogTagImage().url, title);

export const metadata: Metadata = {
  alternates: {
    canonical: "/blog/tags",
  },
  description,
  openGraph: {
    description,
    images: image,
    siteName: appName,
    title,
    url: "/blog/tags",
  },
  title,
  twitter: {
    card: "summary_large_image",
    creator: "@dimahkzx",
    description,
    images: image,
    site: "@dimahkzx",
    title,
  },
};

export default function Page() {
  const tags = getTags(getPosts(blogSource.getPages()));

  return (
    <BlogShell>
      <JsonLd
        data={breadcrumbJsonLd(getSiteUrl().origin, [
          { name: "Blog", url: blogRoute },
          { name: "Tags", url: `${blogRoute}/tags` },
        ])}
      />
      <BlogHeader className="gap-5">
        <BlogBackLink href="/blog" className={enterPart} />
        <BlogTitle
          className={cn(enterHeadline, "text-4xl sm:text-5xl")}
          style={enterDelay(40)}
        >
          Tags
        </BlogTitle>
        <BlogDescription className={enterHeadline} style={enterDelay(100)}>
          {description}
        </BlogDescription>
      </BlogHeader>
      <BlogTagCards tags={tags} />
    </BlogShell>
  );
}
