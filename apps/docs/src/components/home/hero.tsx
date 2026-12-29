import { SiBetterauth } from "@icons-pack/react-simple-icons";
import { ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import { GitHubButton } from "@/components/home/github-button";
import { HeroDemo } from "@/components/home/hero-demo";
import { siteHook, siteSlogan, siteTagline } from "@/lib/shared";

function HeroHeading() {
  const highlight = "S3 framework";
  const [before, after] = siteTagline.split(highlight);

  return (
    <h1
      id="hero-heading"
      className="mt-5 text-[clamp(2.25rem,13.2cqi,4.25rem)] leading-[1.04] font-semibold tracking-[-0.055em] sm:mt-6"
    >
      {before}
      {after !== undefined && (
        <span className="block text-fd-primary">{highlight}</span>
      )}
      {after}
    </h1>
  );
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 py-8 sm:px-6 sm:py-14 md:grid-cols-2 lg:gap-12 lg:py-[clamp(3.5rem,calc(25svh-8rem),7.5rem)] xl:gap-16"
    >
      <div className="@container flex min-w-0 flex-col items-center text-center md:items-start md:text-start">
        <Link
          data-landing-cta="Better Auth"
          href="/docs#if-you-know-better-auth"
          className="group inline-flex items-center gap-1.5 rounded-full border border-fd-foreground/10 bg-card/60 px-2.5 py-1.5 text-xs font-medium text-fd-muted-foreground transition-colors hover:border-fd-foreground/20 hover:text-fd-foreground min-[360px]:gap-2 min-[360px]:px-3 dark:bg-fd-card"
        >
          <SiBetterauth
            aria-hidden
            title=""
            className="size-4 text-fd-foreground"
          />
          {siteHook}
          <ChevronRight
            aria-hidden
            className="size-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
          />
        </Link>
        <HeroHeading />
        <p className="mt-4 max-w-md text-base leading-relaxed text-balance text-fd-muted-foreground sm:mt-6 md:text-pretty lg:text-lg">
          <span className="block text-balance text-fd-foreground">
            {siteSlogan}.
          </span>{" "}
          Upload, download, delete, browse, and share files with React hooks and
          shadcn UI.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:gap-3">
          <Link
            data-landing-cta="Get started"
            href="/docs"
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-fd-primary px-4 text-sm font-semibold text-fd-primary-foreground shadow-xs transition-colors hover:bg-fd-primary/90 sm:px-5"
          >
            Get started
            <ArrowRight
              aria-hidden
              className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            />
          </Link>
          <GitHubButton />
        </div>
      </div>
      <HeroDemo />
    </section>
  );
}
