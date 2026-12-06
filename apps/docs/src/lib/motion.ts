/*
 * The site's motion. Everything moves on one curve, and nothing moves under
 * reduced motion.
 *
 * - The hero and each docs page enter with CSS (`enter`), so they play before
 *   JavaScript loads. A docs page plays it again on every navigation: Next.js
 *   keeps visited pages in a hidden `<Activity>`, and showing one restarts its
 *   CSS animations.
 * - Parts below the fold reveal with Motion as they scroll into view
 *   (`src/components/reveal.tsx`).
 * - Changes inside a React transition, such as the hero's code tabs and the
 *   demo's file list, animate with Motion's `AnimateView` over React's
 *   `<ViewTransition>`.
 */

/** A quick start that settles softly. `ease-smooth` in `global.css`. */
export const easeSmooth: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Fades in on mount, in CSS. Add a `slide-in-from-*`, a `duration-*`, and a
 * `delay-*` per part, all `motion-safe:`.
 */
export const enter =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-both motion-safe:ease-smooth";
