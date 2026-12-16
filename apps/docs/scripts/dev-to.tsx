import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { Byline } from "../src/components/og/byline";
import { OgCard } from "../src/components/og/og-card";
import { renderImage } from "../src/components/og/render-image";
import { blogAuthors } from "../src/lib/blog-authors";
import { PRODUCTION_SITE_ORIGIN } from "../src/lib/site-url";

/**
 * The dev.to copy of a blog post or a docs page, in `content/dev-to/{slug}/`:
 *
 * - `body.md`, the Markdown to paste: see `toDevTo()`.
 * - `cover.png`, the share card at dev.to's 1000×420 cover size, rendered at
 *   2x, titled with the `title` of the directory's `post.md` when it has one.
 *   The card lays out at the share card's 1200px width (1200×504) and
 *   renders at 5/3 the pixel density.
 *
 * The AWS Builder Center copy too, in `content/aws-builder-center/{slug}/`,
 * when that directory has a `post.md` (only posts about AWS have one):
 *
 * - `body.md`: the same Markdown, with a link to the repository instead of
 *   dev.to's `{% github %}` embed. See `toBuilderCenter()`.
 * - `cover.png`: the card at 16:9, 1920×1080, titled with the `title` of the
 *   directory's `post.md`. It lays out at 1200×675 and renders at 1.6x.
 *
 * Pass a blog slug, or a docs page's URL path without the leading slash, so
 * Git Bash does not rewrite it into a Windows path. A docs page's folder is
 * its path after `docs/`, with `-` for `/`: `docs/guides/authentication`
 * is `guides-authentication`.
 *
 *     pnpm dlx tsx scripts/dev-to.tsx cloudflare-r2-nextjs-uploads
 *     pnpm dlx tsx scripts/dev-to.tsx docs/guides/authentication
 */
const covers = {
  devTo: { width: 2000, height: 840 },
  builderCenter: { width: 1920, height: 1080 },
};
/** Every card lays out at the share card's width. */
const layoutWidth = 1200;
const repository = "dimah-kz/dimah-s3";

// Run from `apps/docs`: the card's fonts load from `src/assets/og`.
const root = process.cwd();

async function main() {
  const target = process.argv[2];

  if (!target) {
    throw new Error(
      "Pass a blog slug or a docs path: pnpm dlx tsx scripts/dev-to.tsx {slug | docs/…}",
    );
  }

  if (covers.devTo.width * 21 !== covers.devTo.height * 50) {
    throw new Error("dev.to covers use a 1000:420 frame");
  }
  if (covers.builderCenter.width * 9 !== covers.builderCenter.height * 16) {
    throw new Error("AWS Builder Center covers use a 16:9 frame");
  }

  const page = /^\/?docs\//.test(target)
    ? await docsPage(target)
    : blogPage(target);
  const source = await readFile(page.file, "utf8");
  const title = frontmatter(source, "title");

  if (!title) {
    throw new Error(`Missing title in ${page.file}`);
  }

  const canonical = `${PRODUCTION_SITE_ORIGIN}${page.path}`;
  const markdown = toMarkdown(source, canonical);
  const meta = page.kind === "blog" ? await byline(source) : undefined;
  const written: string[] = [];

  /**
   * Writes `body.md` and `cover.png` into a platform's directory. The title
   * in the directory's `post.md`, when it sets one, also titles the cover.
   */
  const writeCopy = async (
    directory: string,
    body: string,
    size: { width: number; height: number },
  ) => {
    const fields = await postFields(directory);
    await writeFile(join(directory, "body.md"), body);
    // Takumi sizes the canvas in device pixels and lays out in CSS pixels.
    const image = await renderImage(
      <OgCard
        eyebrow={page.kind === "blog" ? "Blog" : "Docs"}
        meta={meta}
        path={page.path}
        title={(fields && frontmatter(fields, "title")) ?? title}
      />,
      { ...size, devicePixelRatio: size.width / layoutWidth },
    );
    await writeFile(join(directory, "cover.png"), image);
    written.push(join(directory, "body.md"), join(directory, "cover.png"));
  };

  const devTo = join(root, "content", "dev-to", page.slug);
  await mkdir(devTo, { recursive: true });
  await writeCopy(devTo, toDevTo(markdown, canonical, page.kind), covers.devTo);

  const builderCenter = join(root, "content", "aws-builder-center", page.slug);
  if ((await postFields(builderCenter)) !== undefined) {
    await writeCopy(
      builderCenter,
      toBuilderCenter(markdown, canonical, page.kind),
      covers.builderCenter,
    );
  }

  console.log(written.join("\n"));
}

type Page = {
  kind: "blog" | "docs";
  /** The MDX source. */
  file: string;
  /** URL path on the site, such as `/blog/direct-uploads`. */
  path: string;
  /** Folder under `content/dev-to/`. */
  slug: string;
};

function blogPage(slug: string): Page {
  return {
    kind: "blog",
    file: join(root, "content", "blog", `${slug}.mdx`),
    path: `/blog/${slug}`,
    slug,
  };
}

/** The docs page at a URL path, such as `docs/guides/authentication`. */
async function docsPage(target: string): Promise<Page> {
  const path = `/${target.replaceAll(/^\/+|\/+$/g, "")}`;
  const docs = join(root, "content", "docs");
  const files = await readdir(docs, { recursive: true });
  const file = files.find((entry) => docsUrl(entry) === path);

  if (!file) {
    throw new Error(`No docs page at ${path}`);
  }

  return {
    kind: "docs",
    file: join(docs, file),
    path,
    slug: path.slice("/docs/".length).replaceAll("/", "-"),
  };
}

/** A docs file's URL. Folders in parentheses and `index` stay out of it. */
function docsUrl(file: string) {
  if (!file.endsWith(".mdx")) return undefined;
  const segments = file
    .slice(0, -".mdx".length)
    .split(/[\\/]/)
    .filter((segment) => !/^\(.*\)$/.test(segment));
  if (segments.at(-1) === "index") segments.pop();
  return ["/docs", ...segments].join("/");
}

/** The `post.md` of a platform's directory, when the file exists. */
async function postFields(directory: string) {
  try {
    return await readFile(join(directory, "post.md"), "utf8");
  } catch {
    return undefined;
  }
}

/** A blog post's first author and date, for the end of the card's footer. */
async function byline(source: string) {
  const authorId = frontmatterList(source, "authors")[0];
  const author = authorId
    ? (blogAuthors[authorId] ?? { name: authorId })
    : undefined;
  const date = frontmatter(source, "date");

  if (!author) return undefined;

  return (
    <Byline
      avatar={await avatar(author.image)}
      date={date ? new Date(date) : undefined}
      name={author.name}
    />
  );
}

/**
 * The post as plain Markdown, for any editor that takes it. Editors take
 * neither MDX nor the site's code block meta, so:
 *
 * - Frontmatter and imports go. The title is its own field in the editor.
 * - A code block's `title` becomes a bold file name above the block. `npm`
 *   and `dotenv` blocks become `bash`. `[!code ++]` marks go, and lines
 *   marked `[!code --]` are dropped.
 * - `### Step [step]` loses its tag.
 * - `<Callout>` becomes a blockquote, `<Cards>` a list of links, and each
 *   `<Tab>` its content under its label in bold. Any other component throws,
 *   so nothing reaches the editor as a raw tag.
 * - Paragraphs and list items join into one line each, so no editor turns the
 *   source's wrapping into line breaks.
 * - Links to the site and to headings of the post become absolute.
 *
 * `toDevTo()` and `toBuilderCenter()` add each platform's footer.
 */
function toMarkdown(mdx: string, original: string) {
  const lines = withoutFrontmatter(mdx).split(/\r?\n/);
  const body: string[] = [];
  let fence: string | undefined;

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index] ?? "";

    if (fence !== undefined) {
      if (line.trim() === fence) {
        body.push(line);
        fence = undefined;
        continue;
      }
      const marker = codeMarker.exec(line);
      if (marker?.[1]?.includes("--")) continue;
      body.push(marker ? line.slice(0, marker.index).trimEnd() : line);
      continue;
    }

    const open = /^(\s*)(`{3,})([\w-]*)((?:\s.*)?)$/.exec(line);
    if (open) {
      const [, indent = "", ticks = "", lang = "", meta = ""] = open;
      const file = /title="([^"]+)"/.exec(meta)?.[1];
      if (file) body.push(`${indent}**\`${file}\`**`, "");
      body.push(`${indent}${ticks}${fenceLanguages[lang] ?? lang}`);
      fence = ticks;
      continue;
    }

    if (/^import\s.+\sfrom\s/.test(line)) continue;
    if (/^<\/Tabs?>$/.test(line.trim())) continue;

    const component = /^<([A-Z]\w*)/.exec(line.trim())?.[1];
    if (component === "Tabs") continue;
    if (component === "Tab") {
      const label = /value="([^"]+)"/.exec(line)?.[1];
      if (!label) throw new Error(`<Tab> without a value: ${line.trim()}`);
      body.push(`**${label}**`);
      continue;
    }
    if (component === "Cards" || component === "Callout") {
      const end = lines.findIndex(
        (entry, at) => at >= index && entry.includes(`</${component}>`),
      );
      if (end === -1) throw new Error(`Unclosed <${component}>`);
      const block = lines.slice(index, end + 1).join("\n");
      body.push(...(component === "Cards" ? cards(block) : callout(block)));
      index = end;
      continue;
    }
    if (component) {
      throw new Error(`<${component}> has no Markdown form: ${line.trim()}`);
    }

    body.push(line.replace(/ \[step\]$/, ""));
  }

  return joinWrappedLines(body)
    .join("\n")
    .replaceAll(/\]\(\/(?!\/)/g, `](${PRODUCTION_SITE_ORIGIN}/`)
    .replaceAll("](#", `](${original}#`)
    .trim();
}

/**
 * The dev.to copy: the footer says who maintains dimah-s3, links the
 * original, and embeds the repository card.
 */
function toDevTo(markdown: string, original: string, kind: Page["kind"]) {
  return `${markdown}

---

${footers[kind](original)}

{% github ${repository} %}
`;
}

/**
 * The AWS Builder Center copy: the same footer, with a plain link to the
 * repository, since `{% github %}` is dev.to only.
 *
 * The editor converts Markdown when it is pasted as plain text, and it saves
 * a bare URL that holds `_` escaped, so the link goes dead. Such a URL stops
 * the script: write it as `[label](url)`.
 */
function toBuilderCenter(
  markdown: string,
  original: string,
  kind: Page["kind"],
) {
  const bare = bareUrls(markdown).filter((url) => url.includes("_"));
  if (bare.length > 0) {
    throw new Error(
      `AWS Builder Center breaks bare URLs with "_". Link them as [label](url): ${bare.join(", ")}`,
    );
  }

  return `${markdown}

---

${footers[kind](original)} The code is on [GitHub](https://github.com/${repository}).
`;
}

/** URLs written as text, outside code and `[label](url)` links. */
function bareUrls(markdown: string) {
  const prose = markdown
    .replaceAll(/^([ \t]*)(`{3,})[\w-]*\n[\s\S]*?^\1\2[ \t]*$/gm, "")
    .replaceAll(/`[^`\n]*`/g, "")
    .replaceAll(/\[[^\]\n]*\]\([^)\s]+\)/g, "");
  return prose.match(/https?:\/\/[^\s)>\]<"]+/g) ?? [];
}

/** Who maintains dimah-s3, and where the original lives. */
const footers: Record<Page["kind"], (original: string) => string> = {
  blog: (original) =>
    `I maintain dimah-s3, the open-source (MIT) library this post uses. This post first appeared on the [dimah-s3 blog](${original}).`,
  docs: (original) =>
    `I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](${original}), where it stays up to date.`,
};

/** A `[!code …]` mark at the end of a code line, in any comment style. */
const codeMarker =
  /\s*(?:\/\/|\/\*|\{\/\*|#)\s*\[!code ([^\]]+)\](?:\s*\*\/\}?)?\s*$/;

/** Fence languages dev.to's highlighter lacks, and what to use instead. */
const fenceLanguages: Record<string, string> = {
  npm: "bash",
  dotenv: "bash",
};

/** `<Cards>` as a list of absolute links, each with its description. */
function cards(block: string) {
  const items = [...block.matchAll(/<Card\s([\s\S]*?)\/>/g)].map((match) => {
    const props = attributes(match[1] ?? "");
    const link = `[${props.title}](${props.href})`;
    return props.description ? `- ${link}: ${props.description}` : `- ${link}`;
  });
  return ["More in the docs:", "", ...items];
}

/** `<Callout>` as a blockquote: its title in bold, then its text. */
function callout(block: string) {
  const open = /^\s*<Callout\b([^>]*)>/.exec(block);
  const props = attributes(open?.[1] ?? "");
  const text = block
    .slice(open?.[0].length ?? 0, block.lastIndexOf("</Callout>"))
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replaceAll(/\s+/g, " ").trim())
    .filter(Boolean);
  const lead = props.title ? `**${props.title}** ` : "";
  return text.flatMap((paragraph, at) => [
    ...(at === 0 ? [] : [">"]),
    `> ${at === 0 ? lead : ""}${paragraph}`,
  ]);
}

function attributes(source: string) {
  return Object.fromEntries(
    [...source.matchAll(/(\w+)="([^"]*)"/g)].map(([, name, value]) => [
      name,
      value,
    ]),
  ) as Record<string, string | undefined>;
}

/**
 * Joins a paragraph's or a list item's wrapped lines into one, and keeps one
 * blank line between blocks. Code blocks, headings, tables, quotes, and tags
 * stay as they are.
 */
function joinWrappedLines(lines: string[]) {
  const joined: string[] = [];
  let inCode = false;

  for (const line of lines) {
    if (/^\s*`{3}/.test(line)) {
      inCode = !inCode;
      joined.push(line);
      continue;
    }
    const previous = joined.at(-1);
    // One blank line between blocks, as Prettier leaves it.
    if (!inCode && line.trim() === "" && previous?.trim() === "") continue;
    if (
      !inCode &&
      previous !== undefined &&
      continues(line) &&
      takesMore(previous)
    ) {
      joined[joined.length - 1] = `${previous} ${line.trim()}`;
      continue;
    }
    joined.push(line);
  }

  return joined;
}

/** A line that starts no block of its own. */
function continues(line: string) {
  const text = line.trim();
  return text !== "" && !blockStart.test(text);
}

/** A line that a following text line extends. */
function takesMore(line: string) {
  const text = line.trim();
  return text !== "" && !closedBlock.test(text);
}

const blockStart = /^(?:#{1,6}\s|[-*+]\s|\d+\.\s|[<>|]|`{3}|\{%|---$|\*\*`)/;
const closedBlock = /^(?:#{1,6}\s|[<|]|`{3}|\{%|---$|\*\*`[^`]*`\*\*$)/;

function withoutFrontmatter(markdown: string) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
}

function frontmatter(markdown: string, key: string) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(markdown);
  const line = block?.[1]
    ?.split(/\r?\n/)
    .find((entry) => entry.startsWith(`${key}:`));

  return line
    ?.slice(key.length + 1)
    .trim()
    .replaceAll(/^["']|["']$/g, "");
}

/** A `[a, b]` frontmatter list. */
function frontmatterList(markdown: string, key: string) {
  const value = frontmatter(markdown, key) ?? "";
  return value
    .replaceAll(/^\[|\]$/g, "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

const imageTypes: Record<string, string> = {
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

/** A `public/` image as a data URI. Takumi renders bytes, not site URLs. */
async function avatar(src?: string) {
  const type = src?.startsWith("/") && imageTypes[extname(src).toLowerCase()];
  if (!src || !type) return undefined;

  const bytes = await readFile(join(root, "public", src));
  return `data:${type};base64,${bytes.toString("base64")}`;
}

await main();
