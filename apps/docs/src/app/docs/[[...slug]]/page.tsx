import {
  getPageBreadcrumbs,
  getPageImage,
  getPageMarkdownUrl,
  source,
} from "@/lib/source";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/spacious/page";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/components/mdx";
import type { Metadata } from "next";
import { createRelativeLink } from "fumadocs-ui/mdx";
import {
  appName,
  docsPageKeywords,
  githubContentUrl,
  shareImage,
} from "@/lib/shared";
import { docsPageJsonLd } from "@/lib/structured-data";
import { getSiteUrl } from "@/lib/site-url";
import { DocsSponsors, showSponsors } from "@/components/docs-sponsors";
import { JsonLd } from "@/components/json-ld";
import { PageUpdated } from "@/components/page-updated";
import { documentTitle, sectionName } from "@/lib/source/navigation";
import { enterPart } from "@/lib/motion";
import { cn } from "cn";

/**
 * Each page enters in order, quick enough not to hold up reading: the title,
 * the description, the actions, then the body. A link to another page plays
 * it again, so moving through the docs feels continuous.
 */
export default async function Page(props: PageProps<"/docs/[[...slug]]">) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const markdownUrl = getPageMarkdownUrl(page).url;
  const contentFile = `docs/${page.path}`;

  return (
    <>
      <JsonLd
        data={docsPageJsonLd({
          origin: getSiteUrl().origin,
          url: page.url,
          title: page.data.title,
          description: page.data.description,
          image: getPageImage(page).url,
          section: sectionName(page.path),
          dateModified: page.data.lastModified,
          crumbs: getPageBreadcrumbs(page),
        })}
      />
      <DocsPage
        toc={toc}
        full={page.data.full}
        tableOfContent={showSponsors ? { footer: <DocsSponsors /> } : undefined}
        tableOfContentPopover={
          showSponsors ? { footer: <DocsSponsors /> } : undefined
        }
      >
        <DocsTitle className={enterPart}>{page.data.title}</DocsTitle>
        <DocsDescription className={cn(enterPart, "mb-0 motion-safe:delay-75")}>
          {page.data.description}
        </DocsDescription>
        <div
          className={cn(
            enterPart,
            "flex flex-row flex-wrap items-center gap-2 border-b pb-6 motion-safe:delay-100",
          )}
        >
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover
            markdownUrl={markdownUrl}
            githubUrl={githubContentUrl(contentFile, "view")}
          />
        </div>
        <DocsBody className={cn(enterPart, "motion-safe:delay-150")}>
          <MDX
            components={getMDXComponents({
              // this allows you to link to other pages with relative file paths
              a: createRelativeLink(source, page),
            })}
          />
        </DocsBody>
        <PageUpdated
          date={page.data.lastModified}
          editUrl={githubContentUrl(contentFile, "edit")}
          className="mt-4"
        />
      </DocsPage>
    </>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(
  props: PageProps<"/docs/[[...slug]]">,
): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const markdownUrl = getPageMarkdownUrl(page).url;
  const title = documentTitle(page.data.title, page.path);
  const image = shareImage(getPageImage(page).url, title);

  return {
    title,
    description: page.data.description,
    keywords: docsPageKeywords(page.data.title),
    alternates: {
      canonical: page.url,
      types: {
        "text/markdown": markdownUrl,
      },
    },
    openGraph: {
      title,
      description: page.data.description,
      url: page.url,
      siteName: appName,
      images: image,
      locale: "en_US",
      type: "article",
      section: sectionName(page.path),
      modifiedTime: page.data.lastModified?.toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      site: "@dimahkzx",
      creator: "@dimahkzx",
      title,
      description: page.data.description,
      images: image,
    },
  };
}
