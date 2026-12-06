import { SiGithub } from "@icons-pack/react-simple-icons";
import { Star } from "lucide-react";
import { formatStars, githubStars } from "@/lib/github";
import { githubRepoUrl } from "@/lib/shared";

/**
 * The hero's GitHub button, with the star count after a divider. Without a
 * count (GitHub did not answer), it is the plain button.
 */
export async function GitHubButton() {
  const stars = await githubStars();

  return (
    <a
      href={githubRepoUrl()}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-fd-border bg-fd-background/60 px-5 text-sm font-medium text-fd-foreground backdrop-blur-sm transition-colors hover:bg-fd-accent"
    >
      <SiGithub aria-hidden color="currentColor" className="size-4" />
      GitHub
      {stars === null ? null : (
        <>
          <span aria-hidden className="mx-0.5 h-4 w-px bg-fd-border" />
          <span className="inline-flex items-center gap-1 text-fd-muted-foreground tabular-nums transition-colors group-hover:text-fd-foreground">
            <Star aria-hidden strokeWidth={1.75} className="size-3.5" />
            {formatStars(stars)}
            <span className="sr-only"> stars</span>
          </span>
        </>
      )}
    </a>
  );
}
