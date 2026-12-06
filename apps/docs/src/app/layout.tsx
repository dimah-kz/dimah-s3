import "./global.css";
import { Body } from "@/app/layout.client";
import { RootProvider } from "fumadocs-ui/provider/next";
import { Geist } from "next/font/google";
import type { Metadata } from "next";
import { cn } from "cn";
import {
  appName,
  serializeJsonLd,
  siteDescription,
  siteJsonLd,
  siteKeywords,
  siteTitle,
} from "@/lib/shared";
import { siteAuthor } from "@/lib/author";
import { getSiteUrl, isPublicDocsDeploy } from "@/lib/site-url";
import { Toaster } from "@dimah-s3/ui";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MotionProvider } from "@/components/motion-provider";
import { Analytics } from "@vercel/analytics/next";

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const siteUrl = getSiteUrl();
const indexable = isPublicDocsDeploy();

/** Home and docs are prerendered. Request-time rendering fails the build. */
export const ensureStatic = "navigation";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: siteTitle,
    template: `%s | ${appName}`,
  },
  description: siteDescription,
  applicationName: appName,
  category: "technology",
  keywords: [...siteKeywords],
  authors: [{ name: siteAuthor.name, url: siteAuthor.url }],
  creator: "@dimahkzx",
  publisher: appName,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl.origin,
    siteName: appName,
    title: siteTitle,
    description: siteDescription,
    // `app/opengraph-image.tsx` adds the image; pages with their own set it.
  },
  twitter: {
    card: "summary_large_image",
    site: "@dimahkzx",
    creator: "@dimahkzx",
    title: siteTitle,
    description: siteDescription,
  },
  robots: indexable
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default function Layout({ children }: LayoutProps<"/">) {
  const jsonLd = siteJsonLd(siteUrl.origin);

  return (
    // In-page links scroll smoothly; `data-scroll-behavior` keeps a
    // navigation to another page instant.
    <html
      lang="en"
      className={cn(
        fontSans.className,
        "font-sans motion-safe:scroll-smooth",
        fontSans.variable,
      )}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          // JSON-LD from `serializeJsonLd`, which escapes `<`.
          // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(jsonLd),
          }}
        />
      </head>
      <Body>
        <RootProvider
          theme={{
            enabled: true,
          }}
        >
          <MotionProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </MotionProvider>
          <Toaster />
        </RootProvider>
        <Analytics />
      </Body>
    </html>
  );
}
