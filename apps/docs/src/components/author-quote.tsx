import type { ReactNode } from "react";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { siteAuthor } from "@/lib/author";

/**
 * A quote from the creator of dimah-s3, with their avatar under it.
 *
 * - `default`: the Introduction's "Why I built dimah-s3", in the reading
 *   column. The Markdown twin turns it into a blockquote with the byline
 *   (`src/lib/llm-markdown.ts`).
 * - `lg`: the landing page's pull quote, centered and set large. Every
 *   paragraph but the last is muted, so the last one lands.
 */
export function AuthorQuote({
  children,
  size = "default",
  className,
}: {
  children: ReactNode;
  size?: "default" | "lg";
  className?: string;
}) {
  const lg = size === "lg";

  return (
    <figure
      className={cn(
        "not-prose",
        lg ? "mx-auto flex max-w-3xl flex-col items-center" : "my-8",
        className,
      )}
    >
      <blockquote
        className={cn(
          "relative text-pretty",
          lg
            ? "space-y-5 text-center text-2xl leading-[1.35] font-medium tracking-tight text-balance sm:text-[1.75rem] [&>p:not(:last-child)]:text-fd-muted-foreground"
            : "space-y-4 border-s-2 border-fd-primary ps-6 text-[1.0625rem] leading-8 text-fd-foreground [&>p:last-child]:font-medium",
          "[&_a]:underline [&_a]:decoration-fd-muted-foreground/50 [&_a]:underline-offset-4 [&_a:hover]:decoration-current",
        )}
      >
        <QuoteMark
          className={cn(
            "text-fd-primary",
            lg ? "mx-auto mb-6 size-9" : "mb-4 size-7",
          )}
        />
        {children}
      </blockquote>
      <figcaption
        className={cn(
          "flex items-center gap-3",
          lg ? "mt-8" : "mt-6 ps-[calc(1.5rem+2px)]",
        )}
      >
        <Avatar size="lg">
          <AvatarImage src={siteAuthor.image} alt="" />
          <AvatarFallback>{siteAuthor.name.slice(0, 1)}</AvatarFallback>
        </Avatar>
        <div className="text-start text-sm leading-5">
          <a
            href={siteAuthor.url}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-fd-foreground hover:underline"
          >
            {siteAuthor.name}
          </a>
          <p className="text-fd-muted-foreground">{siteAuthor.title}</p>
        </div>
      </figcaption>
    </figure>
  );
}

/** An opening quotation mark, drawn so it does not depend on the font. */
function QuoteMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 24"
      fill="currentColor"
      className={cn("block", className)}
    >
      <path d="M0 24V14.4C0 6.24 4.16 1.44 12.48 0l1.2 3.36C9.6 4.56 7.44 7.2 7.2 11.04H13.2V24H0Zm18.24 0V14.4C18.24 6.24 22.4 1.44 30.72 0L31.92 3.36C27.84 4.56 25.68 7.2 25.44 11.04H31.44V24h-13.2Z" />
    </svg>
  );
}
