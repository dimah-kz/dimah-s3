import { readFileSync } from "node:fs";
import { join } from "node:path";
import { siteAuthor } from "./author";
import { errorCodeTableMarkdown } from "./error-code-catalog";

/**
 * Turns the MDX components that only render in the browser into Markdown,
 * so the `.md` twin of a page and `llms-full.txt` carry the same content:
 *
 * - `<DemoPreview name="x.tsx">` becomes the demo's source, as a code block.
 * - `<ErrorCodeTable raisedBy="…" />` becomes the error catalog table.
 * - `<AuthorQuote>…</AuthorQuote>` becomes a blockquote signed by its author.
 *
 * `<Flow>` diagrams are dropped by the Markdown pass. Pages describe each
 * flow in prose or a table too.
 */
export function inlineMdxComponents(markdown: string): string {
  return markdown
    .replaceAll(
      /<DemoPreview\s+name="([^"]+)"[^>]*?(?:\/>|>[\s\S]*?<\/DemoPreview>)/g,
      (_, name: string) => demoSource(name),
    )
    .replaceAll(
      /<ErrorCodeTable(?:\s+raisedBy="(server|client)")?\s*\/>/g,
      (_, raisedBy?: "server" | "client") => errorCodeTableMarkdown(raisedBy),
    )
    .replaceAll(
      /<AuthorQuote\b[^>]*>([\s\S]*?)<\/AuthorQuote>/g,
      (_, body: string) => authorQuote(body),
    );
}

function authorQuote(body: string): string {
  const byline = `— [${siteAuthor.name}](${siteAuthor.url}), ${siteAuthor.title.toLowerCase()}`;
  return [...body.trim().split("\n"), "", byline]
    .map((line) => (line.trim() ? `> ${line.trim()}` : ">"))
    .join("\n");
}

const demosDir = join(process.cwd(), "src/components/demos");

function demoSource(name: string): string {
  const code = readFileSync(join(demosDir, name), "utf-8").trimEnd();
  return `\`\`\`tsx title="${name}"\n${code}\n\`\`\``;
}
