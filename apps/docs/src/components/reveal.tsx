"use client";

import type { ReactNode } from "react";
import { stagger, type Transition, type Variants } from "motion/react";
import * as m from "motion/react-m";
import { easeSmooth } from "@/lib/motion";

/**
 * A part reveals once its top is 80px into the viewport, and only once:
 * scrolling back up leaves it in place.
 */
export const revealViewport = { once: true, margin: "0px 0px -80px 0px" };

/** How a part settles. */
const settle: Transition = { duration: 0.8, ease: easeSmooth };

/** Before it reveals: lower, transparent, and a little soft. */
function hidden(distance: number) {
  return { opacity: 0, y: distance, filter: "blur(6px)" };
}

/** In place. The blur ends as `none`, so it leaves no filter behind. */
const shown = {
  opacity: 1,
  y: 0,
  filter: "blur(0px)",
  transitionEnd: { filter: "none" },
};

/**
 * For a part inside a group that reveals its children one after another: a
 * `RevealGroup`, or a parent with `initial="hidden"` and `whileInView="shown"`.
 */
export const revealItem: Variants = {
  hidden: hidden(12),
  shown: { ...shown, transition: settle },
};

/** For a small mark, such as an icon, that springs up to size. */
const popItem: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  shown: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", bounce: 0.4, visualDuration: 0.5 },
  },
};

/**
 * A part that fades in and rises into place as it scrolls into view. Parts
 * side by side reveal one after another with a growing `delay`.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  distance = 24,
}: {
  children: ReactNode;
  className?: string;
  /** Seconds to wait after the part enters the viewport. */
  delay?: number;
  /** How far the part rises, in pixels. */
  distance?: number;
}) {
  return (
    <m.div
      className={className}
      initial={hidden(distance)}
      whileInView={shown}
      viewport={revealViewport}
      transition={{ ...settle, delay }}
    >
      {children}
    </m.div>
  );
}

/**
 * Reveals its `RevealItem`s one after another, `gap` seconds apart, as it
 * scrolls into view. It does not move itself.
 */
export function RevealGroup({
  children,
  className,
  delay = 0,
  gap = 0.1,
}: {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before the first item. */
  delay?: number;
  gap?: number;
}) {
  return (
    <m.div
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={revealViewport}
      variants={{
        hidden: {},
        shown: {
          transition: { delayChildren: stagger(gap, { startDelay: delay }) },
        },
      }}
    >
      {children}
    </m.div>
  );
}

/** A part of a `RevealGroup`. `pop` springs a small mark up to size. */
export function RevealItem({
  children,
  className,
  pop = false,
}: {
  children: ReactNode;
  className?: string;
  pop?: boolean;
}) {
  return (
    <m.div className={className} variants={pop ? popItem : revealItem}>
      {children}
    </m.div>
  );
}
