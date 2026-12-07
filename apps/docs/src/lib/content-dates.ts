import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import type { z } from "zod";

/*
 * `collections.ts` imports this module, and the package-docs export script
 * runs that in Node, so it stays free of JSX and of the `@/` alias.
 */

const run = promisify(execFile);

/** The folder of every collection, from the app root. */
const CONTENT_DIR = "content";

let contentDates: Promise<Map<string, Date>> | undefined;

/**
 * A collection schema that adds `page.data.lastModified`: the date of the
 * last commit that changed the file, read from git once. The schema runs
 * where the collection is imported, on the file's path from the app root.
 *
 * Unlike the collection option `lastModified: true`, it leaves out dates a
 * shallow clone cannot know, and it reads when a commit landed (`%cI`), not
 * when it was written. Vercel clones a few commits deep unless
 * `VERCEL_DEEP_CLONE` is `true`, and the oldest commit of a shallow clone
 * lists every file as added. A file whose newest commit is that boundary
 * gets no date, so a page never shows the date of an unrelated commit as its
 * last update.
 *
 * A file that git does not track yet, or a process without git (a deployed
 * function), has no date. Prerendered pages keep the date of the build.
 */
export function withLastModified<Schema extends z.ZodObject>(schema: Schema) {
  return ({ path: file }: { path: string }) =>
    schema.transform(async (data) => ({
      ...data,
      lastModified: await lastModifiedOf(file),
    }));
}

async function lastModifiedOf(file: string): Promise<Date | undefined> {
  contentDates ??= readGitDates(path.resolve(CONTENT_DIR));
  return (await contentDates).get(fileKey(path.resolve(file)));
}

/** Last commit date of each file under `dir`, by `fileKey`. */
async function readGitDates(dir: string): Promise<Map<string, Date>> {
  const dates = new Map<string, Date>();

  try {
    const root = await git(dir, "rev-parse", "--show-toplevel");
    const boundaries = await shallowBoundaries(dir);
    // Newest first. `%cI` is when the commit landed on the branch, which is
    // when the published page changed. A rename lists the new path.
    const log = await git(
      dir,
      "-c",
      "core.quotepath=off",
      "log",
      "--format=%x00%H %cI",
      "--name-only",
      "--",
      ".",
    );

    const seen = new Set<string>();
    let date: Date | undefined;
    for (const line of log.split("\n")) {
      if (line.startsWith("\0")) {
        const [hash = "", iso = ""] = line.slice(1).split(" ");
        const parsed = new Date(iso);
        date =
          boundaries.has(hash) || Number.isNaN(parsed.getTime())
            ? undefined
            : parsed;
        continue;
      }

      const file = line.trim();
      if (!file) continue;

      const key = fileKey(path.resolve(root, file));
      if (seen.has(key)) continue;
      seen.add(key);
      if (date) dates.set(key, date);
    }
  } catch {
    // No git, or not a repository: no dates.
  }

  return dates;
}

/** Hashes of the commits a shallow clone cut its history at. */
async function shallowBoundaries(dir: string): Promise<Set<string>> {
  const shallow = await git(dir, "rev-parse", "--is-shallow-repository");
  if (shallow !== "true") return new Set();

  const file = await git(dir, "rev-parse", "--git-path", "shallow");
  const text = await readFile(path.resolve(dir, file), "utf8");
  return new Set(
    text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  );
}

/** Windows paths compare without case; git and the bundler disagree on it. */
function fileKey(absolutePath: string) {
  return process.platform === "win32"
    ? absolutePath.toLowerCase()
    : absolutePath;
}

async function git(cwd: string, ...args: string[]): Promise<string> {
  const { stdout } = await run("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });
  return stdout.trim();
}
