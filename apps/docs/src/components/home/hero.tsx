import { ArrowRight } from "lucide-react";
import { Fragment } from "react";
import Link from "next/link";
import { cn } from "cn";
import { GitHubButton } from "@/components/home/github-button";
import { HeroDemo } from "@/components/home/hero-demo";
import { Spotlight } from "@/components/spotlight";
import { enter, enterDelay, enterHeadline } from "@/lib/motion";
import { siteHook, siteSlogan, siteTagline } from "@/lib/shared";

/**
 * The hero enters in order, each part rising out of a soft blur: the light
 * comes on, the badge, the headline one word after another, the copy, then
 * the window, which stands up into place as it rises.
 */
const words = { start: 80, step: 70 };

/** The words of the tagline set in gold: what dimah-s3 is, read on their own. */
const highlight = "S3 framework";

/**
 * Each word carries its own gradient, so the gradients run top to bottom:
 * across a line they would restart at every word. The gradients sit on inline
 * spans, whose boxes hold the descenders.
 */
const ink =
  "bg-linear-to-b from-fd-foreground from-35% to-fd-foreground/70 bg-clip-text text-transparent";
const gold =
  "bg-linear-to-b from-[#b9782c] from-30% to-[#7f4a12] bg-clip-text text-transparent dark:from-[#f5e1bb] dark:via-[#e2b877] dark:to-[#c4843e]";

type Word = { text: string; at: number; gold: boolean };

/** The words of `text`, each marked gold when it is part of `highlight`. */
function splitWords(text: string): Word[] {
  const from = text.indexOf(highlight);
  const to = from + highlight.length;
  let at = 0;
  return text.split(" ").map((word) => {
    const start = text.indexOf(word, at);
    at = start + word.length;
    return {
      text: word,
      at: start,
      gold: from !== -1 && start >= from && at <= to,
    };
  });
}

/** Words in a row, each rising out of a blur a beat after the one before. */
function Words({ words: list, first }: { words: Word[]; first: number }) {
  return list.map((word, index) => (
    <Fragment key={word.at}>
      {index > 0 ? " " : null}
      <span
        className={cn(
          enter,
          "inline-block motion-safe:animation-duration-800 motion-safe:blur-in-sm motion-safe:slide-in-from-bottom-[0.3em]",
        )}
        style={enterDelay(words.start + (first + index) * words.step)}
      >
        <span className={word.gold ? gold : ink}>{word.text}</span>
      </span>
    </Fragment>
  ));
}

/**
 * The tagline on two lines from `sm` up, broken before " for ".
 *
 * Below `sm` the lines wrap unbalanced, widest first, and the type is sized
 * from the column's width so "The full-stack S3" (7.5em) fills the first line.
 */
function HeroHeading() {
  const all = splitWords(siteTagline);
  const at = siteTagline.indexOf(" for ");
  if (at === -1) return <Words words={all} first={0} />;
  const split = all.findIndex((word) => word.at > at);

  return (
    <>
      <span className="sm:block">
        <Words words={all.slice(0, split)} first={0} />
      </span>{" "}
      <span className="sm:block">
        <Words words={all.slice(split)} first={split} />
      </span>
    </>
  );
}

/** When the headline's last word starts. */
const headlineEnd =
  words.start + (siteTagline.split(" ").length - 1) * words.step;

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate">
      <Spotlight />
      <div className="mx-auto w-full max-w-6xl px-6 pt-20 pb-20 sm:pt-28 sm:pb-28">
        <div className="@container mx-auto flex max-w-5xl flex-col items-center text-center">
          <Link
            href="/docs#if-you-know-better-auth"
            className={cn(
              enterHeadline,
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
            className="mt-7 pb-1 text-[length:clamp(2.25rem,calc(100cqi/7.75),3.5rem)] leading-[1.06] font-semibold tracking-[-0.045em] sm:text-[2.75rem] sm:leading-[1.04] md:text-[3.375rem] lg:text-7xl"
          >
            <HeroHeading />
          </h1>
          <p
            className={cn(
              enterHeadline,
              "mt-6 max-w-2xl text-base leading-7 text-pretty text-fd-muted-foreground sm:text-lg sm:leading-8",
            )}
            style={enterDelay(headlineEnd + 100)}
          >
            <span className="text-fd-foreground">{siteSlogan}.</span> Upload,
            download, delete, browse, and share files, built on AWS SDK v3, with
            React hooks and shadcn UI.
          </p>
          <div
            className={cn(
              enterHeadline,
              "mt-10 flex flex-wrap items-center justify-center gap-3",
            )}
            style={enterDelay(headlineEnd + 200)}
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
          className="relative mt-16 motion-safe:animate-tilt-in sm:mt-20"
          style={enterDelay(headlineEnd + 300)}
        >
          {/* Light rising from the window's top edge, once it stands. */}
          <div
            aria-hidden
            className={cn(
              enter,
              "pointer-events-none absolute inset-x-[18%] top-0 -z-10 h-20 -translate-y-1/2 rounded-[100%] bg-fd-primary/15 blur-3xl motion-safe:animation-duration-1000",
            )}
            style={enterDelay(headlineEnd + 1000)}
          />
          <HeroDemo />
        </div>
      </div>
    </section>
  );
}
