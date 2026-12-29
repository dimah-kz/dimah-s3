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
        <span className="block bg-linear-to-b from-[#b9782c] from-30% to-[#7f4a12] bg-clip-text text-transparent dark:from-[#f5e1bb] dark:via-[#e2b877] dark:to-[#c4843e] forced-colors:text-fd-primary">
          {highlight}
        </span>
      )}
      {after}
    </h1>
  );
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto grid min-h-[calc(100svh-3.5rem)] w-full max-w-6xl content-center items-center gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-14 lg:gap-12 xl:gap-16 md:landscape:grid-cols-2 md:landscape:pb-28"
    >
      <div className="@container flex min-w-0 flex-col items-center text-center md:landscape:items-start md:landscape:text-start">
        <Link
          data-landing-cta="Better Auth"
          href="/docs#if-you-know-better-auth"
          className="hero-rim group inline-flex items-center gap-1.5 rounded-full border border-fd-foreground/10 bg-card/60 px-2.5 py-1.5 text-xs font-medium text-fd-muted-foreground transition-colors hover:border-fd-foreground/20 hover:text-fd-foreground min-[360px]:gap-2 min-[360px]:px-3 md:landscape:[--rim-x:68%] dark:bg-fd-card"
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
        <p className="mt-4 max-w-md text-base leading-relaxed text-balance text-fd-muted-foreground sm:mt-6 lg:text-lg md:landscape:text-pretty">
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
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-fd-primary px-4 text-sm font-semibold text-fd-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.32),0_2px_8px_rgb(0_0_0/0.08)] transition-colors hover:bg-fd-primary/90 sm:px-5"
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
