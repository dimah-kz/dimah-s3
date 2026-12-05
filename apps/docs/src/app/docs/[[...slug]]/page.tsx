import { getPageImage, getPageMarkdownUrl, source } from "@/lib/source";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/components/mdx";
import type { Metadata } from "next";
import { createRelativeLink } from "fumadocs-ui/mdx";
import {
  appName,
  docsArticleJsonLd,
  docsPageKeywords,
  gitConfig,
  serializeJsonLd,
  shareImage,
} from "@/lib/shared";
import { getSiteUrl } from "@/lib/site-url";
import { DocsSponsors, showSponsors } from "@/components/docs-sponsors";
import { documentTitle } from "@/lib/source/navigation";

export default async function Page(props: PageProps<"/docs/[[...slug]]">) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;
  const jsonLd = docsArticleJsonLd({
    origin: getSiteUrl().origin,
    url: page.url,
    title: page.data.title,
    description: page.data.description ?? "",
  });

  return (
    <>
      <script
        type="application/ld+json"
        // JSON-LD from `serializeJsonLd`, which escapes `<`.
        // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(jsonLd),
        }}
      />
      <DocsPage
        toc={page.data.toc}
        full={page.data.full}
        tableOfContent={showSponsors ? { footer: <DocsSponsors /> } : undefined}
        tableOfContentPopover={
          showSponsors ? { footer: <DocsSponsors /> } : undefined
        }
      >
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription className="mb-0">
          {page.data.description}
        </DocsDescription>
        <div className="flex flex-row flex-wrap items-center gap-2 border-b pb-6">
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover
            markdownUrl={markdownUrl}
            githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/${gitConfig.contentPath}/${page.path}`}
          />
        </div>
        <DocsBody>
          <MDX
            components={getMDXComponents({
              // this allows you to link to other pages with relative file paths
              a: createRelativeLink(source, page),
            })}
          />
        </DocsBody>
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
