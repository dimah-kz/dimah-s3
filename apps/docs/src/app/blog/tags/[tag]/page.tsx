import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cn } from "cn";
import {
  BlogBackLink,
  BlogCards,
  BlogDescription,
  BlogHeader,
  BlogShell,
  BlogTagFilter,
  BlogTitle,
} from "@/components/blog";
import { getPosts, getTagPosts, getTags } from "@/lib/blog";
import {
  getBlogPosts,
  getBlogTagImage,
  tagDescription,
} from "@/lib/blog-content";
import { blogSource } from "@/lib/source";
import { enterDelay, enterHeadline, enterPart } from "@/lib/motion";
import { appName, blogRoute, shareImage } from "@/lib/shared";
import { getSiteUrl } from "@/lib/site-url";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";

export default async function Page(props: PageProps<"/blog/tags/[tag]">) {
  const { tag } = await props.params;
  const posts = await getBlogPosts();
  const result = getTagPosts(posts, tag);
  if (!result) notFound();

  return (
    <BlogShell>
      <JsonLd
        data={breadcrumbJsonLd(getSiteUrl().origin, [
          { name: "Blog", url: blogRoute },
          { name: "Tags", url: `${blogRoute}/tags` },
          { name: result.tag.name, url: result.tag.url },
        ])}
      />
      <BlogHeader className="gap-5">
        <BlogBackLink href="/blog" className={enterPart} />
        <BlogTitle
          className={cn(enterHeadline, "text-4xl sm:text-5xl")}
          style={enterDelay(40)}
        >
          {result.tag.name}
        </BlogTitle>
        <BlogDescription className={enterHeadline} style={enterDelay(100)}>
          {tagDescription(result.tag.name, result.posts.length)}
        </BlogDescription>
        <BlogTagFilter
          tags={getTags(posts)}
          active={result.tag.slug}
          className="pt-1"
        />
      </BlogHeader>
      <BlogCards posts={result.posts} latest={posts[0]?.url} />
    </BlogShell>
  );
}

export async function generateMetadata(
  props: PageProps<"/blog/tags/[tag]">,
): Promise<Metadata> {
  const { tag } = await props.params;
  const result = getTagPosts(getPosts(blogSource.getPages()), tag);
  if (!result) notFound();

  const title = result.tag.name;
  const description = tagDescription(result.tag.name, result.posts.length);
  const image = shareImage(getBlogTagImage(result.tag.slug).url, title);

  return {
    alternates: {
      canonical: result.tag.url,
    },
    description,
    openGraph: {
      description,
      images: image,
      siteName: appName,
      title,
      url: result.tag.url,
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
}

export function generateStaticParams(): { tag: string }[] {
  return getTags(getPosts(blogSource.getPages())).map((tag) => ({
    tag: tag.slug,
  }));
}
