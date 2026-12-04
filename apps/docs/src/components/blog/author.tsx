import { SiGithub, SiX } from "@icons-pack/react-simple-icons";
import { LinkIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import type { BlogAuthor } from "@/lib/blog";

type AvatarSize = "sm" | "default" | "lg";

/** Overlapping avatars of a post's authors. Each opens its author's card on hover. */
export function BlogAuthorAvatars({
  authors,
  size = "default",
  className,
}: {
  authors: BlogAuthor[];
  size?: AvatarSize;
  className?: string;
}) {
  if (authors.length === 0) return;

  return (
    <div className={cn("flex shrink-0 -space-x-2", className)}>
      {authors.map((author) => (
        <BlogAuthorAvatar key={author.name} author={author} size={size} />
      ))}
    </div>
  );
}

/**
 * An author's avatar. Hover shows a card with the name, the role, and
 * profile links. With a `url`, the avatar links to it, and focus shows the
 * card too.
 */
export function BlogAuthorAvatar({
  author,
  size = "default",
}: {
  author: BlogAuthor;
  size?: AvatarSize;
}) {
  return (
    <HoverCard>
      <HoverCardTrigger
        href={author.url}
        render={author.url ? undefined : <span />}
        aria-label={author.name}
        delay={200}
        className="rounded-full ring-2 ring-background outline-none focus-visible:ring-fd-ring"
      >
        <AuthorImage author={author} size={size} />
      </HoverCardTrigger>
      <HoverCardContent side="top" className="w-72 p-4">
        <div className="flex items-center gap-3">
          <AuthorImage author={author} size="lg" />
          <div className="flex min-w-0 flex-col">
            <p className="truncate font-semibold">{author.name}</p>
            {author.title ? (
              <p className="truncate text-xs text-muted-foreground">
                {author.title}
              </p>
            ) : null}
          </div>
        </div>
        {author.url || author.x ? (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t pt-3 text-xs text-muted-foreground">
            {author.url ? (
              <ProfileLink href={author.url}>
                {new URL(author.url).hostname === "github.com" ? (
                  <SiGithub aria-hidden color="currentColor" />
                ) : (
                  <LinkIcon aria-hidden />
                )}
                {author.url.replace(/^https?:\/\/(www\.)?/, "")}
              </ProfileLink>
            ) : null}
            {author.x ? (
              <ProfileLink href={`https://x.com/${author.x}`}>
                <SiX aria-hidden color="currentColor" />@{author.x}
              </ProfileLink>
            ) : null}
          </div>
        ) : null}
      </HoverCardContent>
    </HoverCard>
  );
}

function AuthorImage({
  author,
  size,
}: {
  author: BlogAuthor;
  size: AvatarSize;
}) {
  return (
    <Avatar size={size}>
      {author.image ? (
        <AvatarImage src={author.image} alt={author.name} />
      ) : null}
      <AvatarFallback>{author.name.slice(0, 2).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

function ProfileLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground [&_svg]:size-3.5"
    >
      {children}
    </a>
  );
}
