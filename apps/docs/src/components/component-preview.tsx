"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown, CodeXml } from "lucide-react";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { cn } from "cn";
import { DemoS3Provider } from "@/components/demo-s3-provider";
import { Button } from "@/components/ui/button";

type ComponentPreviewProps = {
  children: ReactNode;
  /** Optional controls rendered above the bordered preview frame. */
  toolbar?: ReactNode;
  code?: string;
  lang?: string;
  className?: string;
};

export function ComponentPreview({
  children,
  toolbar,
  code,
  lang = "tsx",
  className,
}: ComponentPreviewProps) {
  const codeId = useId();
  const [open, setOpen] = useState(false);

  return (
    <DemoS3Provider>
      <div className={cn("my-4 sm:my-8", className)}>
        {toolbar ? <div className="mb-3">{toolbar}</div> : null}

        <div className="overflow-hidden rounded-2xl border border-fd-border">
          <div className="not-prose relative isolate flex min-h-52 flex-col items-center justify-center bg-fd-card/40 px-4 py-8 sm:min-h-64 sm:px-6 sm:py-12">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 demo-dots mask-[radial-gradient(ellipse_at_center,black_45%,transparent_100%)] text-fd-foreground/15"
            />
            {children}
          </div>

          {code ? (
            <div className="border-t border-fd-border">
              <Button
                type="button"
                variant="ghost"
                aria-expanded={open}
                aria-controls={codeId}
                onClick={() => setOpen(!open)}
                className="h-11 w-full gap-2 rounded-none bg-fd-card text-[0.8125rem] text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground focus-visible:ring-inset"
              >
                <CodeXml aria-hidden />
                {open ? "Hide code" : "View code"}
                <ChevronDown
                  aria-hidden
                  className="size-3.5 group-aria-expanded/button:rotate-180 motion-safe:transition-transform"
                />
              </Button>
              <div
                id={codeId}
                hidden={!open}
                className="max-h-[min(60dvh,32rem)] overflow-auto border-t border-fd-border [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-0 [&_figure]:shadow-none"
              >
                {open && <DynamicCodeBlock lang={lang} code={code} />}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </DemoS3Provider>
  );
}
