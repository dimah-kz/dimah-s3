import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BlogBackLink,
  BlogBody,
  BlogByline,
  BlogDescription,
  BlogHeader,
  BlogPage,
  BlogPostNav,
  BlogTags,
  BlogTitle,
} from "@/components/blog";
import { getMDXComponents } from "@/components/mdx";
import { findPost, getPosts } from "@/lib/blog";
import { blogFeed, getBlogPageImage, readingTime } from "@/lib/blog-content";
import { blogAuthors, blogSource } from "@/lib/source";
import { enterPart } from "@/lib/motion";
import { appName, docsPageKeywords, shareImage } from "@/lib/shared";
import { cn } from "cn";

/**
 * A post enters like a docs page, quick enough not to hold up reading: the
 * back link, the title with its tags and description, the byline, then the
 * body. The links to the next posts reveal as they scroll into view.
 */
export default async function Page(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const page = blogSource.getPage([slug]);
  const found =
    page && findPost(getPosts(blogSource.getPages(), blogAuthors), page.url);
  if (!page || !found) notFound();

  const { post, newer, older } = found;
  const MDX = page.data.body;

  return (
    <BlogPage toc={page.data.toc}>
      <BlogHeader className="gap-6 border-b pt-4 pb-8">
        <BlogBackLink href="/blog" className={enterPart} />
        <div
          className={cn(
            enterPart,
            "flex flex-col items-start gap-4 motion-safe:delay-75",
          )}
        >
          <BlogTags tags={post.tags} />
          <BlogTitle>{post.title}</BlogTitle>
          <BlogDescription>{post.description}</BlogDescription>
        </div>
        <BlogByline
          post={{ ...post, readingTime: await readingTime(page) }}
          size="lg"
          className={cn(enterPart, "motion-safe:delay-100")}
        />
      </BlogHeader>
      <BlogBody className={cn(enterPart, "motion-safe:delay-150")}>
        <MDX components={getMDXComponents()} />
      </BlogBody>
      <BlogPostNav newer={newer} older={older} />
    </BlogPage>
  );
}

export function generateStaticParams(): { slug: string }[] {
  return blogSource.getPages().flatMap((page) => {
    const slug = page.slugs[0];
    return slug ? [{ slug }] : [];
  });
}

export async function generateMetadata(
  props: PageProps<"/blog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const page = blogSource.getPage([slug]);
  if (!page) notFound();

  const image = shareImage(getBlogPageImage(page).url, page.data.title);
  const authors = page.data.authors ?? [];

  return {
    alternates: {
      canonical: page.url,
      types: {
        "text/markdown": `${page.url}.md`,
        ...blogFeed,
      },
    },
    description: page.data.description,
    keywords: ["blog", ...docsPageKeywords(page.data.title)],
    openGraph: {
      authors,
      description: page.data.description,
      images: image,
      locale: "en_US",
      publishedTime:
        page.data.date instanceof Date
          ? page.data.date.toISOString()
          : page.data.date,
      siteName: appName,
      title: page.data.title,
      type: "article",
      url: page.url,
    },
    title: page.data.title,
    twitter: {
      card: "summary_large_image",
      creator: "@dimahkzx",
      description: page.data.description,
      images: image,
      site: "@dimahkzx",
      title: page.data.title,
    },
  };
}
