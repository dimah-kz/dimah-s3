import { cacheLife } from "next/cache";
import { cn } from "cn";
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";

/** A highlighted code block for a tab. Highlighting runs once at build time. */
export async function CachedCode({
  code,
  lang,
  className,
}: {
  code: string;
  lang: string;
  /** Classes for the code block's frame, after the default `border-0`. */
  className?: string;
}) {
  "use cache";
  cacheLife("max");

  return (
    <ServerCodeBlock
      code={code}
      lang={lang}
      codeblock={{
        className: cn("border-0", className),
        viewportProps: { className: "max-h-none" },
      }}
    />
  );
}
