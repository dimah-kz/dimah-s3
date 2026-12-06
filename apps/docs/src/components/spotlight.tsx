import type { CSSProperties } from "react";
import { cn } from "cn";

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
 * Light from above the navbar, behind a landing's top: a warm spotlight, soft
 * rays, and grain. It comes on as the page opens. Place it in a `relative
 * isolate` parent, and set its height with `className`.
 */
export function Spotlight({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 -top-14 -z-10 h-[60rem] origin-top overflow-hidden motion-safe:animate-light-in",
        className,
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
