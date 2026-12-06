import type { CSSProperties } from "react";
import { cn } from "cn";

/*
 * The site's motion. Everything moves on one curve, and nothing moves under
 * reduced motion.
 *
 * - What is on screen when a page opens enters with CSS, so it plays before
 *   JavaScript loads: the landing heroes with `enterHeadline`, docs pages and
 *   blog posts with `enterPart`. A page plays it again on every navigation:
 *   Next.js keeps visited pages in a hidden `<Activity>`, and showing one
 *   restarts its CSS animations.
 * - Parts below the fold reveal with Motion as they scroll into view
 *   (`src/components/reveal.tsx`).
 * - Changes inside a React transition, such as the hero's code tabs and the
 *   demo's file list, animate with Motion's `AnimateView` over React's
 *   `<ViewTransition>`.
 */

/** A quick start that settles softly. `ease-smooth` in `global.css`. */
export const easeSmooth: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Fades in on mount, in CSS. Add a `slide-in-from-*`, an
 * `animation-duration-*` (`duration-*` would also slow hover transitions), and
 * a delay per part, all `motion-safe:`.
 *
 * `backwards` holds the first frame through the delay, and once the part
 * settles it drops the animation's styles: a `filter` or `transform` left
 * behind would make the part a containing block for fixed children.
 */
export const enter =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-backwards motion-safe:ease-smooth";

/** A part of a docs page or a blog post: quick, so reading starts at once. */
export const enterPart = cn(
  enter,
  "motion-safe:animation-duration-500 motion-safe:slide-in-from-bottom-2",
);

/** A part of a landing hero: slower, rising out of a soft blur. */
export const enterHeadline = cn(
  enter,
  "motion-safe:animation-duration-800 motion-safe:blur-in-sm motion-safe:slide-in-from-bottom-3",
);

/**
 * Starts a part's CSS entrance `ms` later. A style rather than a `delay-*`
 * class, which would also delay the part's hover transitions.
 */
export function enterDelay(ms: number): CSSProperties {
  return { animationDelay: `${ms}ms` };
}
