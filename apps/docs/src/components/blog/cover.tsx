import { Image } from "fumadocs-core/framework";
import { icons, type LucideIcon, NewspaperIcon } from "lucide-react";
import { createElement } from "react";
import { cn } from "cn";
import type { BlogPost } from "@/lib/blog";
import { enter, enterDelay } from "@/lib/motion";

/** A Lucide icon by name, as frontmatter writes it, or `Newspaper` for none. */
function coverIcon(name?: string): LucideIcon {
  return (name && icons[name as keyof typeof icons]) || NewspaperIcon;
}

/**
 * A post's cover, at the 1200×630 ratio of its share card. The `image`
 * from frontmatter when the post has one. Otherwise the share card's art
 * without its text: the drafting grid, fading out, and the post's `icon` on
 * a raised tile three cells wide, so its edges sit on grid lines. Drawn in
 * CSS, so it follows the theme. On the featured card the tile grows into
 * place once the card has risen.
 */
export function BlogCover({
  post,
  size = "card",
  className,
}: {
  post: Pick<BlogPost, "image" | "icon">;
  size?: "card" | "featured";
  className?: string;
}) {
  if (post.image) {
    return (
      <div
        className={cn(
          "relative aspect-1200/630 overflow-hidden bg-fd-muted",
          className,
        )}
      >
        <Image
          src={post.image}
          alt=""
          width={1200}
          height={630}
          sizes={
            size === "featured"
              ? "(min-width: 768px) 50vw, 100vw"
              : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          }
          className="size-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={cn(
        "relative isolate flex aspect-1200/630 items-center justify-center overflow-hidden bg-fd-card",
        size === "featured" ? "[--cell:2.25rem]" : "[--cell:1.75rem]",
        className,
      )}
    >
      <div className="absolute inset-0 -z-10 [background-image:linear-gradient(to_right,var(--color-fd-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-fd-border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_65%_80%_at_50%_45%,black_25%,transparent)] [background-size:var(--cell)_var(--cell)] bg-center" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--color-fd-primary)_12%,transparent),transparent_70%)]" />
      <div
        className={cn(
          "flex size-[calc(var(--cell)*3)] items-center justify-center rounded-[calc(var(--cell)*0.6)] border bg-background shadow-[0_1px_2px_rgb(0_0_0/0.04),0_16px_32px_-12px_rgb(0_0_0/0.18)] transition-transform duration-300 ease-out group-hover:-translate-y-1",
          size === "featured" &&
            cn(
              enter,
              "motion-safe:animation-duration-700 motion-safe:zoom-in-75 motion-safe:blur-in-sm",
            ),
        )}
        style={size === "featured" ? enterDelay(650) : undefined}
      >
        {
          // An icon chosen by name, as frontmatter writes it.
          createElement(coverIcon(post.icon), {
            strokeWidth: 1.5,
            className: "size-[calc(var(--cell)*1.25)] text-fd-foreground",
          })
        }
      </div>
    </div>
  );
}
