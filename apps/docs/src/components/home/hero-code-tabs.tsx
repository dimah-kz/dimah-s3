"use client";

import { startTransition, useState, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { CodeXml, X } from "lucide-react";
import { CodeBlockTabs } from "fumadocs-ui/components/codeblock";
import Link from "next/link";

/**
 * The hero's code tabs. Switching tabs runs in a transition, so the code
 * panels' `AnimateView` (in `hero-demo.tsx`) crossfades the old file into the
 * new one instead of swapping it.
 */
export function HeroCodeTabs({
  defaultValue,
  children,
}: {
  defaultValue: string;
  children: ReactNode;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <Dialog.Root>
      <Dialog.Trigger
        data-landing-cta="View code"
        className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[0.8125rem] font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
      >
        <CodeXml aria-hidden className="size-4" />
        View code
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-1/2 overflow-hidden rounded-2xl border border-fd-border bg-fd-background text-fd-foreground shadow-2xl">
          <div className="flex items-center justify-between border-b border-fd-border py-2 ps-4 pe-2">
            <Dialog.Title className="text-sm font-medium">
              File upload example
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close code example"
              className="rounded-md p-2 text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
            >
              <X aria-hidden className="size-4" />
            </Dialog.Close>
          </div>
          <CodeBlockTabs
            value={value}
            onValueChange={(next: string) =>
              startTransition(() => setValue(next))
            }
            className="my-0 rounded-none border-0 bg-transparent"
          >
            {children}
          </CodeBlockTabs>
          <div className="border-t border-fd-border px-4 py-3 text-sm">
            <Link
              data-landing-cta="Follow the quickstart"
              href="/docs/quickstart"
              className="font-medium text-fd-primary hover:underline"
            >
              Follow the quickstart
            </Link>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
