"use client";

import { startTransition, useState, type ReactNode } from "react";
import { CodeBlockTabs } from "fumadocs-ui/components/codeblock";

/**
 * The hero's code tabs. Switching tabs runs in a transition, so the code
 * panels' `AnimateView` (in `hero-demo.tsx`) crossfades the old file into the
 * new one instead of swapping it.
 */
export function HeroCodeTabs({
  defaultValue,
  className,
  children,
}: {
  defaultValue: string;
  className?: string;
  children: ReactNode;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <CodeBlockTabs
      value={value}
      onValueChange={(next: string) => startTransition(() => setValue(next))}
      className={className}
    >
      {children}
    </CodeBlockTabs>
  );
}
