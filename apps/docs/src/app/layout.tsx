import "./global.css";
import { Body } from "@/app/layout.client";
import { RootProvider } from "fumadocs-ui/provider/next";
import { Geist, Vazirmatn } from "next/font/google";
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
import { getSiteUrl, isPublicDocsDeploy } from "@/lib/site-url";
import { Toaster } from "@dimah-s3/ui";
import { TooltipProvider } from "@/components/ui/tooltip";

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

/** Persian pages (`lang="fa"`). Not preloaded: only those pages download it. */
const fontPersian = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-persian",
  preload: false,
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
  authors: [{ name: "dimah", url: "https://github.com/dimah-kz" }],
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
    <html
      lang="en"
      className={cn(
        fontSans.className,
        "font-sans",
        fontSans.variable,
        fontPersian.variable,
      )}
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
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster />
        </RootProvider>
      </Body>
    </html>
  );
}
