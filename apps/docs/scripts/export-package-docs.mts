/**
 * Writes the product docs as Markdown into `packages/core/docs`, so
 * `@dimah-s3/core` ships a copy that matches the installed version. A coding
 * agent in an app reads it from `node_modules/@dimah-s3/core/docs/`.
 *
 * The pages are the `.md` twins that the site serves: the same processed
 * Markdown, with the demos and the error table inlined (`llm-markdown.ts`).
 * Links between pages become relative file links, so they work offline.
 *
 * `@dimah-s3/core`'s `build` runs it after `tsdown`: the error table reads the
 * built catalog. Run it alone with `node --disable-warning=DEP0205
 * scripts/export-package-docs.mts` from `apps/docs`.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { register as registerHooks } from "node:module";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { llms, loader } from "fumadocs-core/source";
import { register as registerMdx } from "fumadocs-mdx/node";
import { postInstall } from "fumadocs-mdx/next";

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const coreRoot = resolve(appRoot, "../../packages/core");
const outDir = join(coreRoot, "docs");

/** The site the pages come from. A link to a page that is not here points to it. */
const ORIGIN = "https://s3.dimah.dev";
const DOCS_ROUTE = "/docs";

// The MDX config, the demos, and `.source` are all relative to the app.
process.chdir(appRoot);
await postInstall();
registerMdx();
registerHooks("./node-hooks.mjs", import.meta.url);

const { docs } = await import("../.source/server.ts");
const { inlineMdxComponents } = await import("../src/lib/llm-markdown.ts");

const source = loader({ baseUrl: DOCS_ROUTE, source: docs.toFumadocsSource() });
const pages = source.getPages();

/** Output file of each page, relative to `docs/`: `/docs/server/setup` → `server/setup.md`. */
const fileOfUrl = new Map<string, string>();
for (const page of pages) {
  const isIndex = /(?:^|\/)index\.mdx?$/.test(page.path);
  const slug = page.slugs.join("/");
  fileOfUrl.set(
    page.url,
    isIndex ? posix.join(slug, "index.md") : `${slug}.md`,
  );
}

function fileOf(url: string): string {
  const file = fileOfUrl.get(url);
  if (file === undefined) throw new Error(`No file for ${url}`);
  return file;
}

/** A site-relative link rewritten for a file: a sibling page, or the site. */
function rewriteLink(from: string, link: string): string {
  const match = /^([^#?]*)([?#].*)?$/.exec(link);
  const pathname = (match?.[1] ?? link).replace(/(.)\/$/, "$1");
  const suffix = match?.[2] ?? "";
  const target = fileOfUrl.get(pathname);
  if (target === undefined) return `${ORIGIN}${link}`;
  return posix.relative(posix.dirname(from), target) + suffix;
}

/** Rewrites Markdown links and `href` props that start with `/`. */
function rewriteLinks(from: string, markdown: string): string {
  return markdown
    .replaceAll(/\]\((\/[^)\s]*)\)/g, (_, link: string) => {
      return `](${rewriteLink(from, link)})`;
    })
    .replaceAll(/href="(\/[^"\s]*)"/g, (_, link: string) => {
      return `href="${rewriteLink(from, link)}"`;
    });
}

await rm(outDir, { recursive: true, force: true });

for (const page of pages) {
  const file = fileOf(page.url);
  const processed = inlineMdxComponents(await page.data.getText("processed"));
  const text = `# ${page.data.title} (${ORIGIN}${page.url})\n\n${rewriteLinks(file, processed).trimEnd()}\n`;

  await mkdir(dirname(join(outDir, file)), { recursive: true });
  await writeFile(join(outDir, file), text);
}

const { version } = JSON.parse(
  await readFile(join(coreRoot, "package.json"), "utf8"),
) as { version: string };

const { indexNode } = llms(source);
const catalog = rewriteLinks(
  "README.md",
  source
    .getPageTree()
    .children.map((node) => {
      const line = indexNode(node);
      return typeof line === "string" ? line : "";
    })
    .join("\n"),
).trimEnd();

// A page outside the sidebar tree, such as a translation, still gets a line.
const unlisted = pages
  .filter((page) => !catalog.includes(`](${fileOf(page.url)})`))
  .map((page) =>
    `- [${page.data.title}](${fileOf(page.url)}): ${page.data.description ?? ""}`.trimEnd(),
  );
const more =
  unlisted.length > 0 ? `\n\n## More pages\n\n${unlisted.join("\n")}` : "";

await writeFile(
  join(outDir, "README.md"),
  `# dimah-s3 documentation

The documentation of \`@dimah-s3/*\` ${version}. \`@dimah-s3/core\` ships it, so it matches the version installed in this app. Read the page for an API before you write code that uses it, and keep every \`@dimah-s3/*\` package on one version.

- The newest docs are at ${ORIGIN}${DOCS_ROUTE}, and ${ORIGIN}/llms.txt indexes them for agents.
- When dimah-s3 contradicts these pages, or the app needs a feature the library should own, follow [Report an issue](report-an-issue.md).

## Pages

${catalog}${more}
`,
);

console.log(
  `Wrote ${pages.length} pages and README.md to ${outDir.replaceAll("\\", "/")}`,
);
