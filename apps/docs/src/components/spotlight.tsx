import type { CSSProperties } from "react";

/** Fine film grain, so the light does not band. */
const grain: CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
};

/** Center the light above the navigation and clip it to the first viewport. */
export function Spotlight() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(60rem,100svh)] overflow-hidden bg-fd-background"
    >
      <div className="absolute top-0 left-1/2 h-[42rem] w-[135%] max-w-[80rem] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_55%_at_50%_0%,color-mix(in_oklab,var(--color-fd-primary)_14%,transparent),transparent)]" />
      <div
        className="absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_30%,transparent_85%)] opacity-[0.05] mix-blend-overlay dark:opacity-[0.07]"
        style={grain}
      />
    </div>
  );
}
