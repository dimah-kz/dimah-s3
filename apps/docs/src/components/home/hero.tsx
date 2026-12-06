import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "cn";
import { GitHubButton } from "@/components/home/github-button";
import { HeroDemo } from "@/components/home/hero-demo";
import { enter } from "@/lib/motion";
import { siteHook, siteSlogan, siteTagline } from "@/lib/shared";

/** The brand color at `percent` strength, for gradients drawn in CSS. */
const brand = (percent: number) =>
  `color-mix(in oklab, var(--color-fd-primary) ${percent}%, transparent)`;

/**
 * A fan of thin rays pointing down from the top center. 150deg + 30deg is
 * straight down, so the rays sit around 30deg.
 */
const rays: CSSProperties = {
  backgroundImage: `conic-gradient(from 150deg at 50% 0%, transparent 0deg, transparent 8deg, ${brand(10)} 12deg, transparent 16deg, transparent 19deg, ${brand(16)} 22deg, transparent 25deg, transparent 27deg, ${brand(24)} 30deg, transparent 33deg, transparent 35deg, ${brand(16)} 38deg, transparent 41deg, transparent 44deg, ${brand(10)} 48deg, transparent 52deg)`,
};

/** Fine film grain, so the light does not band. */
const grain: CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
};

/**
 * The hero enters in order: the light comes on, then the copy rises a little,
 * one part after another, and the window rises further and slower.
 */
const riseCopy = cn(
  enter,
  "motion-safe:duration-700 motion-safe:slide-in-from-bottom-3",
);

/** Light from above the navbar: a warm spotlight, soft rays, and grain. */
function HeroBackdrop() {
  return (
    <div
      aria-hidden
      className={cn(
        enter,
        "pointer-events-none absolute inset-x-0 -top-14 -z-10 h-[60rem] overflow-hidden motion-safe:duration-1000",
      )}
    >
      <div className="absolute top-0 left-1/2 h-[42rem] w-[80rem] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_55%_at_50%_0%,color-mix(in_oklab,var(--color-fd-primary)_20%,transparent),transparent)]" />
      <div
        className="absolute top-0 left-1/2 h-[48rem] w-[96rem] -translate-x-1/2 [mask-image:radial-gradient(ellipse_45%_75%_at_50%_0%,#000_15%,transparent_80%)] blur-2xl"
        style={rays}
      />
      <div
        className="absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_30%,transparent_85%)] opacity-[0.05] mix-blend-overlay dark:opacity-[0.07]"
        style={grain}
      />
    </div>
  );
}

/** The words of the tagline set in gold: what dimah-s3 is, read on their own. */
const highlight = "S3 framework";
const ink =
  "bg-linear-to-b from-fd-foreground from-35% to-fd-foreground/70 bg-clip-text text-transparent";
const gold =
  "bg-linear-to-r from-[#b9782c] via-[#a86a1b] to-[#7f4a12] bg-clip-text text-transparent dark:from-[#f5e1bb] dark:via-[#e2b877] dark:to-[#c4843e]";

/**
 * `text` in a soft white (or ink) gradient, with `highlight` in the brand's
 * gold. The gradients sit on inline spans, whose boxes hold the descenders.
 */
function Inked({ text }: { text: string }) {
  const at = text.indexOf(highlight);
  if (at === -1) return <span className={ink}>{text}</span>;
  const before = text.slice(0, at);
  const after = text.slice(at + highlight.length);

  return (
    <>
      {before ? <span className={ink}>{before}</span> : null}
      <span className={gold}>{highlight}</span>
      {after ? <span className={ink}>{after}</span> : null}
    </>
  );
}

/**
 * The tagline on two lines from `sm` up, broken before " for ".
 *
 * Below `sm` the lines wrap unbalanced, widest first, and the type is sized
 * from the column's width so "The full-stack S3" (7.5em) fills the first line.
 */
function HeroHeading() {
  const at = siteTagline.indexOf(" for ");
  if (at === -1) return <Inked text={siteTagline} />;

  return (
    <>
      <span className="sm:block">
        <Inked text={siteTagline.slice(0, at)} />
      </span>{" "}
      <span className="sm:block">
        <Inked text={siteTagline.slice(at + 1)} />
      </span>
    </>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate">
      <HeroBackdrop />
      <div className="mx-auto w-full max-w-6xl px-6 pt-20 pb-20 sm:pt-28 sm:pb-28">
        <div className="@container mx-auto flex max-w-5xl flex-col items-center text-center">
          <Link
            href="/docs#if-you-know-better-auth"
            className={cn(
              riseCopy,
              "group relative inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-background/50 py-1 ps-2.5 pe-3 text-xs font-medium text-fd-muted-foreground shadow-sm backdrop-blur-md transition-colors hover:text-fd-foreground",
            )}
          >
            {/* The same light edge as the window's. */}
            <span
              aria-hidden
              className="absolute inset-x-5 -top-px h-px bg-linear-to-r from-transparent via-fd-primary/70 to-transparent"
            />
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-fd-primary shadow-[0_0_8px_var(--color-fd-primary)]"
            />
            {siteHook}
            <ArrowRight
              aria-hidden
              strokeWidth={1.75}
              className="size-3 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
          <h1
            id="hero-heading"
            className={cn(
              riseCopy,
              "mt-7 pb-1 text-[length:clamp(2.25rem,calc(100cqi/7.75),3.5rem)] leading-[1.06] font-semibold tracking-[-0.045em] motion-safe:delay-75 sm:text-[2.75rem] sm:leading-[1.04] md:text-[3.375rem] lg:text-7xl",
            )}
          >
            <HeroHeading />
          </h1>
          <p
            className={cn(
              riseCopy,
              "mt-6 max-w-2xl text-base leading-7 text-pretty text-fd-muted-foreground motion-safe:delay-150 sm:text-lg sm:leading-8",
            )}
          >
            <span className="text-fd-foreground">{siteSlogan}.</span> Upload,
            download, delete, browse, and share files, built on AWS SDK v3, with
            React hooks and shadcn UI.
          </p>
          <div
            className={cn(
              riseCopy,
              "mt-10 flex flex-wrap items-center justify-center gap-3 motion-safe:delay-200",
            )}
          >
            <Link
              href="/docs"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-fd-primary px-5 text-sm font-medium text-fd-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_1px_2px_rgb(0_0_0/0.15),0_10px_28px_-8px_var(--color-fd-primary)] transition-[background-color,box-shadow] hover:bg-fd-primary/90 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_1px_2px_rgb(0_0_0/0.15),0_12px_32px_-6px_var(--color-fd-primary)]"
            >
              Get started
              <ArrowRight
                aria-hidden
                strokeWidth={1.75}
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
            <GitHubButton />
          </div>
        </div>
        <div
          className={cn(
            enter,
            "relative mt-16 motion-safe:delay-300 motion-safe:duration-1000 motion-safe:slide-in-from-bottom-6 sm:mt-20",
          )}
        >
          {/* Light rising from the window's top edge. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[18%] top-0 -z-10 h-20 -translate-y-1/2 rounded-[100%] bg-fd-primary/15 blur-3xl"
          />
          <HeroDemo />
        </div>
      </div>
    </section>
  );
}
