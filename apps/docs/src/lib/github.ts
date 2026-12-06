import { cacheLife } from "next/cache";
import { gitConfig } from "./shared";

/**
 * The repository's star count, refreshed hourly. `null` when GitHub does not
 * answer (a rate limit, an outage), so a caller shows no count instead of a
 * wrong one, and the build never fails on it.
 *
 * Unauthenticated, the REST API allows 60 requests an hour per IP. Set
 * `DOCS_GITHUB_TOKEN` (a fine-grained token with no permissions) to lift that.
 */
export async function githubStars(): Promise<number | null> {
  "use cache";
  cacheLife("hours");

  const headers = new Headers({
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  });
  const token = process.env.DOCS_GITHUB_TOKEN?.trim();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  try {
    const response = await fetch(
      `https://api.github.com/repos/${gitConfig.user}/${gitConfig.repo}`,
      { headers, signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return null;

    const data = (await response.json()) as { stargazers_count?: unknown };
    return typeof data.stargazers_count === "number"
      ? data.stargazers_count
      : null;
  } catch {
    return null;
  }
}

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** `13`, `1.2K`, `12K`: the count as GitHub and npm badges print it. */
export function formatStars(stars: number) {
  return compact.format(stars);
}
