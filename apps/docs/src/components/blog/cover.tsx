import { Image } from "fumadocs-core/framework";
import { cn } from "cn";
import type { BlogPost } from "@/lib/blog";

/**
 * A post's cover on its card, at the 1200×630 ratio of its share card: the
 * `image` from frontmatter, such as a screenshot or a diagram. A post without
 * one gets no cover, and its card is text only.
 */
export function BlogCover({
  post,
  className,
}: {
  post: Pick<BlogPost, "image">;
  className?: string;
}) {
  if (!post.image) return;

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
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="size-full object-cover"
      />
    </div>
  );
}
