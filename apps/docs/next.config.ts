import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";
import { PRODUCTION_SITE_ORIGIN } from "./src/lib/site-url";

const withMDX = createMDX();

/** Hosts that should not be canonical. One 308 onto https://s3.dimah.dev. */
const alternateHosts = [
  "v1.s3.dimah.dev",
  "v2.s3.dimah.dev",
  "www.s3.dimah.dev",
  "dimah-s3.vercel.app",
  "dimah-s3-docs-v2.vercel.app",
] as const;

/** Pages removed from the site, mapped onto the page that replaced them. */
const movedPages = {
  "/docs/react/ui/components/upload-button": "/docs/ui/components/upload",
  "/docs/react/ui/components/upload-dropzone": "/docs/ui/components/upload",
  "/docs/react/ui/components/download-button": "/docs/ui/components/download",
  "/docs/react/ui/components/progress-download-button":
    "/docs/ui/components/download",
  "/docs/react/ui/components/delete-button": "/docs/ui/components/delete",
  "/docs/react/ui/customization/theming": "/docs/ui/theming",
  "/docs/react/ui/customization/custom-ui": "/docs/ui/custom-ui",
  "/docs/react/ui/customization": "/docs/ui/theming",
  "/docs/react/ui/components": "/docs/ui",
  "/docs/react/ui": "/docs/ui",
  "/docs/migration-1-8": "/docs/migration-2-0",
  // The Persian ArvanCloud guide and blog post; the English guide replaces both.
  "/docs/providers/arvancloud-fa": "/docs/providers/arvancloud",
  "/blog/arvancloud-s3": "/docs/providers/arvancloud",
  // Guides has no index page: its first guide stands in for it.
  "/docs/guides": "/docs/guides/authentication",
  // Recipes became Guides. File records replaces the own-table recipe.
  "/docs/recipes": "/docs/guides/authentication",
  "/docs/recipes/auth": "/docs/guides/authentication",
  "/docs/recipes/save-to-database": "/docs/guides/file-records",
  "/docs/recipes/file-manager": "/docs/guides/file-manager",
  "/docs/recipes/profile-picture": "/docs/guides/profile-pictures",
} as const;

/**
 * Sections that moved as a whole: each page keeps its slug under the new
 * base. Runs after `movedPages`, which wins for the pages it lists.
 */
const movedSections = {
  "/docs/react/ui/components": "/docs/ui/components",
} as const;

type PermanentRedirect = {
  source: string;
  destination: string;
  permanent: true;
  has: [{ type: "host"; value: string }];
};

function hostRedirect(
  host: string,
  source: string,
  destination: string,
): PermanentRedirect {
  return {
    source,
    destination,
    permanent: true,
    has: [{ type: "host", value: host }],
  };
}

const nextConfig: NextConfig = {
  // Indexable URLs have no trailing slash (`/docs`, not `/docs/`).
  trailingSlash: false,
  // Every docs URL is prerendered (`generateStaticParams` + `ensureStatic =
  // "navigation"`). Partial prefetching only ships the shared shell and streams
  // each article on click, so keep the full static prefetch.
  cacheComponents: true,
  partialPrefetching: false,
  reactCompiler: true,
  // Takumi (share images, icons) loads a native `.node` addon, which can't be bundled.
  serverExternalPackages: ["@takumi-rs/core"],
  experimental: {
    // Native Rust React Compiler inside Turbopack (default bundler in Next 16).
    turbopackRustReactCompiler: true,
  },
  async headers() {
    const cors = { key: "Access-Control-Allow-Origin", value: "*" };
    const describedBy = {
      key: "Link",
      value: '</llms.txt>; rel="describedby"',
    };
    const previewRobots =
      process.env.VERCEL_ENV === "preview" &&
      process.env.VERCEL_GIT_COMMIT_REF !== "main"
        ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
        : [];
    const corpusRobots = { key: "X-Robots-Tag", value: "noindex" };

    return [
      { source: "/", headers: [describedBy, ...previewRobots] },
      { source: "/docs", headers: [describedBy, ...previewRobots] },
      { source: "/docs/:path*", headers: [describedBy, ...previewRobots] },
      { source: "/blog", headers: [describedBy, ...previewRobots] },
      { source: "/blog/:path*", headers: [describedBy, ...previewRobots] },
      { source: "/llms.txt", headers: [cors, corpusRobots] },
      { source: "/llms-full.txt", headers: [cors, corpusRobots] },
      { source: "/docs.md", headers: [cors] },
      { source: "/docs/:path*.md", headers: [cors] },
      { source: "/blog.md", headers: [cors, describedBy] },
      { source: "/blog/:path*.md", headers: [cors, describedBy] },
      { source: "/llms.mdx/docs", headers: [cors] },
      { source: "/llms.mdx/docs/:path*", headers: [cors] },
      { source: "/llms.mdx/blog", headers: [cors, describedBy] },
      { source: "/llms.mdx/blog/:path*", headers: [cors, describedBy] },
      // Demo sample files save instead of opening when the demo S3 API
      // asks for an attachment, as a presigned S3 URL does.
      {
        source: "/demo/:path*",
        has: [
          {
            type: "query",
            key: "response-content-disposition",
            value: "attachment",
          },
        ],
        headers: [{ key: "Content-Disposition", value: "attachment" }],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/docs.md", destination: "/llms.mdx/docs" },
      { source: "/docs.mdx", destination: "/llms.mdx/docs" },
      { source: "/docs/:path*.md", destination: "/llms.mdx/docs/:path*" },
      { source: "/docs/:path*.mdx", destination: "/llms.mdx/docs/:path*" },
      { source: "/blog.md", destination: "/llms.mdx/blog" },
      { source: "/blog.mdx", destination: "/llms.mdx/blog" },
      { source: "/blog/:path*.md", destination: "/llms.mdx/blog/:path*" },
      { source: "/blog/:path*.mdx", destination: "/llms.mdx/blog/:path*" },
    ];
  },
  async redirects() {
    return [
      ...alternateHosts.flatMap((host) => [
        hostRedirect(host, "/:path+/", `${PRODUCTION_SITE_ORIGIN}/:path+`),
        hostRedirect(host, "/", PRODUCTION_SITE_ORIGIN),
        hostRedirect(host, "/:path+", `${PRODUCTION_SITE_ORIGIN}/:path+`),
      ]),
      ...Object.entries(movedPages).map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
      ...Object.entries(movedSections).map(([source, destination]) => ({
        source: `${source}/:path+`,
        destination: `${destination}/:path+`,
        permanent: true,
      })),
    ];
  },
};

export default withMDX(nextConfig);
