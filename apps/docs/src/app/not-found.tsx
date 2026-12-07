import { ArrowRight, BookOpen, Rocket, Rss } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { buttonVariants } from "@/components/ui/button";
import { baseOptions } from "@/lib/layout.shared";
import { enterDelay, enterHeadline } from "@/lib/motion";
import { cn } from "cn";

// Next.js adds `<meta name="robots" content="noindex">` to a 404 itself.
export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist. It may have moved.",
};

const destinations = [
  {
    icon: BookOpen,
    title: "Introduction",
    body: "What dimah-s3 is and how its parts fit.",
    href: "/docs",
  },
  {
    icon: Rocket,
    title: "Quickstart",
    body: "Upload your first file in a few minutes.",
    href: "/docs/quickstart",
  },
  {
    icon: Rss,
    title: "Blog",
    body: "Releases, guides, and the decisions behind them.",
    href: "/blog",
  },
];

/**
 * The site's 404, inside the landing chrome so the navbar and search stay
 * at hand. Old docs URLs redirect in `next.config.ts`; anything else lands
 * here with a way back in.
 */
export default function NotFound() {
  return (
    <HomeLayout {...baseOptions()}>
      {/* `HomeLayout` renders the `<main>`. */}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-20 text-center sm:py-28">
        <p className={cn(enterHeadline, "text-sm font-medium text-fd-primary")}>
          404
        </p>
        <h1
          className={cn(
            enterHeadline,
            "mt-3 text-4xl font-semibold tracking-[-0.025em] text-balance sm:text-5xl",
          )}
          style={enterDelay(40)}
        >
          Page not found
        </h1>
        <p
          className={cn(
            enterHeadline,
            "mt-4 max-w-md text-pretty text-fd-muted-foreground",
          )}
          style={enterDelay(100)}
        >
          This page does not exist, or it moved. Search the docs, or start from
          one of these.
        </p>
        <ul
          className={cn(
            enterHeadline,
            "mt-10 grid w-full gap-px overflow-hidden rounded-2xl border border-fd-border bg-fd-border text-start sm:grid-cols-3",
          )}
          style={enterDelay(160)}
        >
          {destinations.map((item) => (
            <li key={item.href} className="bg-fd-background">
              <Link
                href={item.href}
                className="group flex h-full flex-col p-5 transition-colors hover:bg-fd-card"
              >
                <item.icon
                  aria-hidden
                  strokeWidth={1.75}
                  className="size-4.5 text-fd-foreground"
                />
                <span className="mt-4 inline-flex items-center gap-1.5 font-medium">
                  {item.title}
                  <ArrowRight
                    aria-hidden
                    strokeWidth={1.75}
                    className="size-3.5 text-fd-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  />
                </span>
                <span className="mt-1.5 text-sm leading-6 text-pretty text-fd-muted-foreground">
                  {item.body}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            enterHeadline,
            "mt-8",
          )}
          style={enterDelay(220)}
        >
          Back to home
        </Link>
      </div>
    </HomeLayout>
  );
}
