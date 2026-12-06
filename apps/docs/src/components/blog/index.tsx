import Link from "fumadocs-core/link";
import type { TOCItemType } from "fumadocs-core/toc";
import { TOCProvider } from "fumadocs-ui/components/toc";
import {
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  RssIcon,
} from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "cn";
import { Reveal } from "@/components/reveal";
import { Spotlight } from "@/components/spotlight";
import type { BlogAuthor, BlogPost, BlogTag } from "@/lib/blog";
import { enter, enterDelay, enterPart } from "@/lib/motion";
import { rssRoute } from "@/lib/shared";
import { BlogAuthorAvatars } from "./author";
import { BlogCover } from "./cover";
import { BlogPanel } from "./panel";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

/**
 * A card's title link covers the whole card (`after:inset-0`), so the card
 * stays one link while its tags and avatars, raised above it, keep their own.
 */
const stretchedLink =
  "outline-none after:absolute after:inset-0 after:content-['']";

/**
 * A card that lifts a little on hover. The lift is a `translate`, apart from
 * the `transform` a card's entrance moves.
 */
const cardHover =
  "transition-[border-color,box-shadow,translate] duration-300 hover:border-fd-foreground/25 hover:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)] motion-safe:hover:-translate-y-0.5";

/**
 * Parts in a row that enter one after another, `step` milliseconds apart,
 * after `start`.
 */
const row = { start: 150, step: 40 };

/** Page frame of the blog index and tag pages, under the landing page's light. */
export function BlogShell({ className, children }: ComponentProps<"div">) {
  return (
    <div className="relative isolate">
      <Spotlight className="h-[40rem]" />
      <div
        className={cn(
          "mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * The newest post, wide, with a large cover. It rises in under the header as
 * the page opens, and its cover's icon follows.
 */
export function BlogFeaturedCard({ post }: { post: BlogPost }) {
  return (
    <article
      className={cn(
        enter,
        cardHover,
        "group relative grid overflow-hidden rounded-3xl border bg-background has-focus-visible:ring-2 has-focus-visible:ring-fd-ring motion-safe:animation-duration-1000 motion-safe:slide-in-from-bottom-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]",
      )}
      style={enterDelay(250)}
    >
      <BlogCover
        post={post}
        size="featured"
        className="max-md:border-b md:aspect-auto md:h-full md:min-h-80 md:border-e"
      />
      <div className="flex flex-col p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-fd-primary">Latest</span>
          <BlogTags tags={post.tags} className="relative z-10" />
        </div>
        <h2 className="mt-4 text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
          <Link href={post.url} className={stretchedLink}>
            {post.title}
          </Link>
        </h2>
        {post.description ? (
          <p className="mt-3 line-clamp-4 text-base leading-7 text-pretty text-fd-muted-foreground">
            {post.description}
          </p>
        ) : null}
        <BlogByline post={post} size="lg" className="mt-auto pt-8" />
      </div>
    </article>
  );
}

export function BlogCards({
  posts,
  className,
  ...props
}: ComponentProps<"div"> & { posts: BlogPost[] }) {
  return (
    <div
      {...props}
      className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}
    >
      {/* Each card reveals as it scrolls into view, and cards in a row
          follow one another. */}
      {posts.map((post, index) => (
        <Reveal key={post.url} delay={(index % 3) * 0.1} className="grid">
          <BlogCard post={post} />
        </Reveal>
      ))}
    </div>
  );
}

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article
      className={cn(
        cardHover,
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-background has-focus-visible:ring-2 has-focus-visible:ring-fd-ring",
      )}
    >
      <BlogCover post={post} className="border-b" />
      <div className="flex flex-1 flex-col p-5">
        <BlogTags tags={post.tags} className="relative z-10 mb-3" />
        <h2 className="text-lg leading-snug font-semibold tracking-tight text-balance">
          <Link href={post.url} className={stretchedLink}>
            {post.title}
          </Link>
        </h2>
        {post.description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-fd-muted-foreground">
            {post.description}
          </p>
        ) : null}
        <BlogByline post={post} className="mt-auto pt-6" />
      </div>
    </article>
  );
}

/**
 * Avatars, author names, date, and reading time. The avatars sit above a
 * card's stretched link, so they open the author card instead of the post.
 */
export function BlogByline({
  post,
  size = "default",
  className,
}: {
  post: Pick<BlogPost, "authors" | "date" | "readingTime">;
  size?: "default" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <BlogAuthorAvatars
        authors={post.authors}
        size={size}
        className="relative z-10"
      />
      <div className="flex min-w-0 flex-col gap-0.5 text-sm leading-tight">
        {post.authors.length > 0 ? (
          <span className="truncate font-medium">
            {authorNames(post.authors)}
          </span>
        ) : null}
        <BlogMeta
          date={post.date}
          readingTime={post.readingTime}
          className="text-fd-muted-foreground"
        />
      </div>
    </div>
  );
}

function authorNames(authors: BlogAuthor[]) {
  return authors.map((author) => author.name).join(", ");
}

/** "Nov 24, 2026 · 5 min read" */
export function BlogMeta({
  date,
  readingTime,
  className,
}: {
  date?: Date;
  readingTime?: number;
  className?: string;
}) {
  if (!date && !readingTime) return;

  return (
    <span
      className={cn("inline-flex flex-wrap items-center gap-1.5", className)}
    >
      {date ? <BlogDate date={date} /> : null}
      {date && readingTime ? <span aria-hidden>·</span> : null}
      {readingTime ? <span>{readingTime} min read</span> : null}
    </span>
  );
}

export interface BlogPageProps extends ComponentProps<"article"> {
  /** shows a floating panel with the table of contents */
  toc?: TOCItemType[];
}

export function BlogPage({ toc, className, ...props }: BlogPageProps) {
  const article = (
    <article
      {...props}
      className={cn(
        "mx-auto flex w-full max-w-225 flex-col gap-6 px-4 py-8",
        // room for the panel
        toc && "pb-24",
        className,
      )}
    />
  );
  if (!toc) return article;

  return (
    <TOCProvider toc={toc}>
      {article}
      <BlogPanel />
    </TOCProvider>
  );
}

/** Top of a blog page: back link, title, description, and what follows. */
export function BlogHeader({ className, ...props }: ComponentProps<"header">) {
  return (
    <header
      {...props}
      className={cn("flex flex-col items-start gap-4", className)}
    />
  );
}

export function BlogBackLink({
  children = "All posts",
  className,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={cn(
        "group inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground",
        className,
      )}
    >
      <ArrowLeftIcon className="size-3.5 transition-transform group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5" />
      {children}
    </Link>
  );
}

export function BlogTitle({
  className,
  children,
  ...props
}: ComponentProps<"h1">) {
  return (
    <h1
      {...props}
      className={cn(
        "text-3xl leading-[1.12] font-semibold tracking-[-0.035em] text-balance sm:text-4xl",
        className,
      )}
    >
      {children}
    </h1>
  );
}

export function BlogDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      {...props}
      className={cn(
        "max-w-2xl text-lg leading-8 text-pretty text-fd-muted-foreground empty:hidden",
        className,
      )}
    />
  );
}

/** A post's tags, as small links to the tag pages. */
export function BlogTags({
  tags,
  className,
  ...props
}: ComponentProps<"div"> & { tags: BlogTag[] }) {
  if (tags.length === 0) return;

  return (
    <div
      {...props}
      className={cn("flex flex-row flex-wrap items-center gap-1.5", className)}
    >
      {tags.map((tag) => (
        <Link
          key={tag.slug}
          href={tag.url}
          className="rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          {tag.name}
        </Link>
      ))}
    </div>
  );
}

/**
 * "All posts" and every tag with its number of posts. `active` is the slug of
 * the tag page it is on; without it, "All posts" is the current page. The
 * chips enter one after another, under the header's title.
 */
export function BlogTagFilter({
  tags,
  active,
  className,
}: {
  tags: (BlogTag & { count: number })[];
  active?: string;
  className?: string;
}) {
  return (
    <nav aria-label="Tags" className={cn("flex flex-wrap gap-2", className)}>
      <TagChip href="/blog" current={active === undefined} index={0}>
        All posts
      </TagChip>
      {tags.map((tag, index) => (
        <TagChip
          key={tag.slug}
          href={tag.url}
          current={tag.slug === active}
          index={index + 1}
        >
          {tag.name}
          <span className="text-xs tabular-nums opacity-60">{tag.count}</span>
        </TagChip>
      ))}
    </nav>
  );
}

function TagChip({
  href,
  current,
  index,
  children,
}: {
  href: string;
  current: boolean;
  /** Its place in the row, for when it enters. */
  index: number;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      style={enterDelay(row.start + index * row.step)}
      className={cn(
        enterPart,
        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors",
        current
          ? "border-fd-foreground bg-fd-foreground text-background"
          : "bg-background text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground",
      )}
    >
      {children}
    </Link>
  );
}

export function BlogRssLink({ className }: { className?: string }) {
  return (
    <a
      href={rssRoute}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground",
        className,
      )}
    >
      <RssIcon className="size-4" />
      RSS
    </a>
  );
}

export function BlogDate({
  date,
  ...props
}: Omit<ComponentProps<"time">, "children"> & { date: Date | string }) {
  const value = new Date(date);

  return (
    <time dateTime={value.toISOString()} {...props}>
      {dateFormat.format(value)}
    </time>
  );
}

/** adds typography styles */
export function BlogBody(props: ComponentProps<"div">) {
  return <div {...props} className={cn("prose min-w-0", props.className)} />;
}

/** links to the newer and older posts */
export function BlogPostNav({
  newer,
  older,
  className,
  ...props
}: ComponentProps<"nav"> & { newer?: BlogPost; older?: BlogPost }) {
  if (!newer && !older) return;

  return (
    <Reveal>
      <nav {...props} className={cn("grid gap-2 sm:grid-cols-2", className)}>
        {newer && (
          <PostLink post={newer}>
            <ChevronLeftIcon className="size-3.5 rtl:rotate-180" />
            Newer post
          </PostLink>
        )}
        {older && (
          <PostLink post={older} className="sm:col-start-2 sm:items-end">
            Older post
            <ChevronRightIcon className="size-3.5 rtl:rotate-180" />
          </PostLink>
        )}
      </nav>
    </Reveal>
  );
}

function PostLink({
  post,
  className,
  children,
}: {
  post: BlogPost;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={post.url}
      className={cn(
        "flex flex-col gap-1 rounded-xl border bg-fd-card p-4 text-fd-card-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1 text-xs text-fd-muted-foreground">
        {children}
      </span>
      <span className="font-medium">{post.title}</span>
    </Link>
  );
}

/** tags with their number of posts, see `getTags()`, entering one after another */
export function BlogTagCards({
  tags,
  className,
  ...props
}: ComponentProps<"div"> & { tags: (BlogTag & { count: number })[] }) {
  return (
    <div
      {...props}
      className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}
    >
      {tags.map((tag, index) => (
        <Link
          key={tag.slug}
          href={tag.url}
          style={enterDelay(row.start + index * row.step)}
          className={cn(
            enterPart,
            cardHover,
            "flex items-center justify-between gap-4 rounded-2xl border bg-fd-card px-5 py-4 text-fd-card-foreground",
          )}
        >
          <span className="font-medium">{tag.name}</span>
          <span className="text-sm text-fd-muted-foreground tabular-nums">
            {tag.count} {tag.count === 1 ? "post" : "posts"}
          </span>
        </Link>
      ))}
    </div>
  );
}
