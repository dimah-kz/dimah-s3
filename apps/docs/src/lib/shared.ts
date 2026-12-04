import corePackage from "../../../../packages/core/package.json";

export const appName = "dimah-s3";
export const packageVersion = corePackage.version;
/**
 * `openGraph.images` and `twitter.images` for a generated card, with the size
 * and type crawlers read before they fetch it. Cards are 1200×630 PNGs.
 */
export function shareImage(url: string, alt: string) {
  return { url, alt, width: 1200, height: 630, type: "image/png" };
}

export const docsRoute = "/docs";
export const docsImageRoute = "/og/docs";
export const docsContentRoute = "/llms.mdx/docs";
export const blogRoute = "/blog";
export const blogImageRoute = "/og/blog";
export const blogContentRoute = "/llms.mdx/blog";
/** RSS 2.0 feed of the blog. */
export const rssRoute = "/rss.xml";

/** Landing H1, browser tab, and Open Graph title — keep these in sync. */
export const siteTagline = "S3 file uploads for React and Next.js";
export const siteTitle = `${appName} — ${siteTagline}`;
export const siteDescription =
  "File uploads for React and Next.js on your own S3, Cloudflare R2, or MinIO bucket. An open-source UploadThing alternative, with React hooks and shadcn UI.";

/** Site-wide terms for the homepage, layout, and JSON-LD — not copied onto every docs page. */
export const siteKeywords = [
  "s3",
  "s3-compatible",
  "aws s3",
  "aws sdk v3",
  "cloudflare r2",
  "minio",
  "arvancloud",
  "dimah s3",
  "dimah-s3",
  "object storage",
  "presigned url",
  "presigned post",
  "file upload",
  "file download",
  "file uploader",
  "direct upload to s3",
  "multipart upload",
  "resumable upload",
  "headless",
  "react",
  "react hooks",
  "next.js",
  "next.js app router",
  "shadcn",
  "shadcn ui",
  "hono",
  "express",
  "fastify",
  "elysia",
  "sveltekit",
  "drizzle orm",
  "uploadthing alternative",
  "better upload alternative",
  "self-hosted uploadthing",
  "open source uploadthing alternative",
  "s3 compatible",
  "typescript",
];

/** Brand + storage terms for per-page docs meta. */
export const pageBrandKeywords = [
  "dimah-s3",
  "dimah s3",
  "s3",
  "s3-compatible",
] as const;

export function docsPageKeywords(title: string): string[] {
  const extra = title.toLowerCase().trim();
  const keywords: string[] = [...pageBrandKeywords];
  if (extra && !keywords.includes(extra)) {
    keywords.push(extra);
  }
  return keywords;
}

export const gitConfig = {
  user: "dimah-kz",
  repo: "dimah-s3",
  branch: "main",
  contentPath: "apps/docs/content/docs",
};

export const xProfileUrl = "https://x.com/dimahkzx";

export const npmPackageUrls = [
  "https://www.npmjs.com/package/@dimah-s3/server",
  "https://www.npmjs.com/package/@dimah-s3/react",
  "https://www.npmjs.com/package/@dimah-s3/ui",
  "https://www.npmjs.com/package/@dimah-s3/core",
  "https://www.npmjs.com/package/@dimah-s3/db",
  "https://www.npmjs.com/package/@dimah-s3/cli",
  "https://www.npmjs.com/package/@dimah-s3/share",
] as const;

export function githubRepoUrl() {
  return `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function docsArticleJsonLd(input: {
  origin: string;
  url: string;
  title: string;
  description: string;
}) {
  const pageUrl = `${input.origin}${input.url}`;

  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: input.title,
    description: input.description,
    url: pageUrl,
    inLanguage: "en",
    isPartOf: {
      "@type": "WebSite",
      name: appName,
      url: input.origin,
    },
    author: {
      "@type": "Organization",
      name: appName,
      url: input.origin,
    },
  };
}

export function siteJsonLd(origin: string) {
  const repo = githubRepoUrl();
  const orgId = `${origin}/#organization`;
  const sameAs = [repo, xProfileUrl, ...npmPackageUrls];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: appName,
        url: origin,
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: appName,
        url: origin,
        description: siteDescription,
        inLanguage: "en",
        keywords: siteKeywords.join(", "),
        publisher: { "@id": orgId },
      },
      {
        "@type": "SoftwareApplication",
        name: appName,
        description: siteDescription,
        url: origin,
        applicationCategory: "DeveloperApplication",
        applicationSubCategory: "Cloud Storage / Developer Tools",
        operatingSystem: "Web",
        softwareVersion: packageVersion,
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        downloadUrl: npmPackageUrls[0],
        keywords: siteKeywords.join(", "),
        publisher: { "@id": orgId },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "Presigned S3-compatible direct uploads",
          "S3-compatible storage, with guides for Amazon S3, Cloudflare R2, MinIO, and ArvanCloud",
          "Presigned downloads & proxy preview",
          "Server-side deletion with lifecycle guards",
          "Resumable multipart uploads for large files",
          "Headless React hooks with progress & state tracking",
          "Pre-built optional shadcn UI components and dropzone",
          "Next.js App Router, Hono, Express, Fastify, Elysia, and SvelteKit adapters",
          "Optional database tracking with Drizzle, Prisma, and Kysely setup patterns",
        ],
      },
      {
        "@type": "SoftwareSourceCode",
        name: appName,
        description: siteDescription,
        url: origin,
        codeRepository: repo,
        programmingLanguage: "TypeScript",
        runtimePlatform: "Node.js",
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        publisher: { "@id": orgId },
        sameAs,
      },
    ],
  };
}
