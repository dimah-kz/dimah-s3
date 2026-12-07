import { EditOnGitHub } from "fumadocs-ui/layouts/spacious/page";
import { cn } from "cn";
import { formatDate } from "@/lib/date";

/**
 * The end of a docs page or a blog post: a link that opens its source in
 * GitHub's editor, and the date of the last commit that changed it. The date
 * renders on the server, in a `<time>` that crawlers read without running
 * scripts.
 */
export function PageUpdated({
  date,
  editUrl,
  className,
}: {
  date?: Date;
  editUrl?: string;
  className?: string;
}) {
  if (!date && !editUrl) return;

  return (
    <div
      className={cn(
        "flex flex-row flex-wrap items-center justify-between gap-4",
        className,
      )}
    >
      {editUrl ? <EditOnGitHub href={editUrl} /> : null}
      {date ? (
        <p className="text-sm text-fd-muted-foreground">
          Last updated on{" "}
          <time dateTime={date.toISOString()}>{formatDate(date)}</time>
        </p>
      ) : null}
    </div>
  );
}
