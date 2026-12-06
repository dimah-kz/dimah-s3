"use client";

import type { ReactNode } from "react";
import type { Variants } from "motion/react";
import * as m from "motion/react-m";
import { easeSmooth } from "@/lib/motion";

/**
 * A part reveals once its top is 80px into the viewport, and only once:
 * scrolling back up leaves it in place.
 */
export const revealViewport = { once: true, margin: "0px 0px -80px 0px" };

/** How long a part takes to settle. */
const duration = 0.8;

/**
 * For a part inside a group that reveals its children one after another (a
 * parent with `initial="hidden"` and `whileInView="shown"`).
 */
export const revealItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration, ease: easeSmooth } },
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
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={revealViewport}
      transition={{ duration, ease: easeSmooth, delay }}
    >
      {children}
    </m.div>
  );
}
