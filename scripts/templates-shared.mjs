/**
 * Shared helpers for standalone `templates/<id>/` scripts and CLI snapshot.
 * Templates are not pnpm workspace members — see templates/AGENTS.md.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));

export const repoRoot = resolve(__dirname, "..");
export const templatesRoot = resolve(repoRoot, "templates");
export const catalogPath = resolve(templatesRoot, "catalog.json");

/** Signs upload tickets. `create` writes a generated value into `.env`. */
export const SECRET_ENV_KEY = "DIMAH_S3_SECRET";

/**
 * Upload ticket secret for smoke builds only (at least 32 characters). Never
 * use it in a deployed app.
 */
export const DEV_SECRET =
  "dimah-s3-templates-build-dev-secret-not-for-production";

/**
 * Lockfiles a package manager may write into `templates/<id>/`. The root
 * `.gitignore` keeps them out of this repository. A starter's own
 * `.gitignore` must not list them: a scaffolded app commits its lockfile.
 */
export const LOCKFILES = [
  "pnpm-lock.yaml",
  "package-lock.json",
  "yarn.lock",
  "bun.lock",
  "bun.lockb",
];

/** Local-only files and build output that never leave `templates/<id>/`. */
export const TEMPLATE_COPY_EXCLUDE = new Set([
  "node_modules",
  ".next",
  ".turbo",
  "dist",
  "dist-server",
  ...LOCKFILES,
  "next-env.d.ts",
  ".vercel",
  ".DS_Store",
  ".git",
]);

/** `.env`, `.env.local`, … hold real values; only `.env.example` is source. */
function isLocalEnvFile(name) {
  return name.startsWith(".env") && name !== ".env.example";
}

/** @returns {{ id: string, title: string }[]} */
export function listCatalogEntries() {
  if (!existsSync(catalogPath)) {
    throw new Error(`Missing templates catalog at ${catalogPath}`);
  }
  const { templates } = JSON.parse(readFileSync(catalogPath, "utf8"));
  if (!Array.isArray(templates) || templates.length === 0) {
    throw new Error("templates/catalog.json must list at least one template");
  }
  for (const entry of templates) {
    if (typeof entry?.id !== "string" || !entry.id) {
      throw new Error("Each catalog entry needs a string id");
    }
    if (typeof entry.title !== "string" || !entry.title) {
      throw new Error(`Catalog entry "${entry.id}" needs a string title`);
    }
  }
  return templates;
}

/** @param {string[]} [argv] */
export function resolveTemplateIds(argv = process.argv.slice(2)) {
  const requested = argv.filter((arg) => !arg.startsWith("-"));
  const all = listCatalogEntries().map((e) => e.id);
  if (requested.length === 0) return all;

  const unknown = requested.filter((id) => !all.includes(id));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown template id(s): ${unknown.join(", ")} (known: ${all.join(", ")})`,
    );
  }
  return requested;
}

/** @param {string} id */
export function templateDir(id) {
  const dir = resolve(templatesRoot, id);
  if (!existsSync(dir) || !existsSync(resolve(dir, "package.json"))) {
    throw new Error(`Template folder missing or incomplete: ${dir}`);
  }
  return dir;
}

/**
 * Windows needs `shell: true` for `.cmd` shims; pass a single string there
 * to avoid Node DEP0190 (args + shell).
 * @param {string} command
 * @param {string[]} args
 * @param {string} cwd
 */
export function run(command, args, cwd) {
  console.log(`\n[${cwd}] ${command} ${args.join(" ")}`);
  const result =
    process.platform === "win32"
      ? spawnSync(
          [command, ...args]
            .map((part) =>
              /[\s"]/.test(part) ? `"${part.replaceAll('"', '\\"')}"` : part,
            )
            .join(" "),
          { cwd, stdio: "inherit", shell: true, env: process.env },
        )
      : spawnSync(command, args, {
          cwd,
          stdio: "inherit",
          env: process.env,
        });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(
      `Command failed (${result.status}): ${command} ${args.join(" ")} (in ${cwd})`,
    );
  }
}

/** @param {string} dir */
export function assertConcreteNpmRanges(dir) {
  const pkg = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8"));
  for (const field of [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
  ]) {
    const deps = pkg[field];
    if (!deps || typeof deps !== "object") continue;
    for (const [name, range] of Object.entries(deps)) {
      if (typeof range !== "string") continue;
      if (
        range.startsWith("workspace:") ||
        range.startsWith("catalog:") ||
        name.startsWith("@workspace/")
      ) {
        throw new Error(
          `${dir}/package.json ${field}["${name}"] must use a concrete npm range (got "${range}")`,
        );
      }
    }
  }
}

/**
 * Copies a template folder, skipping `TEMPLATE_COPY_EXCLUDE`, local env files
 * and `*.tsbuildinfo`.
 * @param {string} src
 * @param {string} dest
 * @param {{ exclude?: Iterable<string> }} [options] Extra names to skip.
 */
export function copyTemplateDir(src, dest, options = {}) {
  const exclude = new Set([
    ...TEMPLATE_COPY_EXCLUDE,
    ...(options.exclude ?? []),
  ]);
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    if (exclude.has(entry) || isLocalEnvFile(entry)) continue;
    const from = join(src, entry);
    const to = join(dest, entry);
    if (statSync(from).isDirectory()) {
      copyTemplateDir(from, to, options);
      continue;
    }
    if (entry.endsWith(".tsbuildinfo")) continue;
    cpSync(from, to);
  }
}

const SECRET_LINE = new RegExp(
  String.raw`^(\s*(?:export\s+)?${SECRET_ENV_KEY}\s*=)(.*)$`,
  "m",
);

/**
 * Fails unless `.env.example` lists `DIMAH_S3_SECRET` with an empty value, so
 * `create` has a line to fill and no secret ships in a starter.
 * @param {string} dir
 */
export function assertEnvExampleSecret(dir) {
  const path = join(dir, ".env.example");
  if (!existsSync(path)) {
    throw new Error(`${path} is missing (it must list ${SECRET_ENV_KEY})`);
  }
  const match = SECRET_LINE.exec(readFileSync(path, "utf8"));
  if (!match) {
    throw new Error(`${path} must list ${SECRET_ENV_KEY}=""`);
  }
  const value = (match[2] ?? "").replace(/\s+#.*$/, "").trim();
  if (value !== "" && value !== '""' && value !== "''") {
    throw new Error(`${path} must leave ${SECRET_ENV_KEY} empty`);
  }
}

/**
 * Fails when the starter's `.gitignore` ignores a lockfile. `create` ships
 * that file to every new app, which must commit the lockfile it installs.
 * @param {string} dir
 */
export function assertLockfilesNotIgnored(dir) {
  const path = join(dir, ".gitignore");
  if (!existsSync(path)) return;
  const ignored = readFileSync(path, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^\//, ""))
    .filter((line) => LOCKFILES.includes(line));
  if (ignored.length > 0) {
    throw new Error(
      `${path} must not ignore ${ignored.join(", ")}: the root .gitignore covers templates/, and a scaffolded app commits its lockfile`,
    );
  }
}

const AGENT_RULES_BEGIN = "<!-- BEGIN:dimah-s3-agent-rules -->";
const AGENT_RULES_END = "<!-- END:dimah-s3-agent-rules -->";

/** The docs page that shows the block to apps built by hand. */
export const AGENT_RULES_DOCS_FILE = resolve(
  repoRoot,
  "apps/docs/content/_includes/agents/setup.mdx",
);

/**
 * The `dimah-s3-agent-rules` block of a file, with the indentation a Markdown
 * list adds removed.
 * @param {string} path
 */
function readAgentRules(path) {
  if (!existsSync(path)) throw new Error(`${path} is missing`);
  const text = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
  const start = text.indexOf(AGENT_RULES_BEGIN);
  const end = text.indexOf(AGENT_RULES_END, start);
  if (start === -1 || end === -1) {
    throw new Error(`${path} must contain the ${AGENT_RULES_BEGIN} block`);
  }
  const indent = /[ \t]*$/.exec(text.slice(0, start))?.[0] ?? "";
  return text
    .slice(start, end + AGENT_RULES_END.length)
    .split("\n")
    .map((line) => (line.startsWith(indent) ? line.slice(indent.length) : line))
    .join("\n");
}

/**
 * Fails unless every starter's `AGENTS.md` carries the `dimah-s3-agent-rules`
 * block that the quickstart shows (`AGENT_RULES_DOCS_FILE`), and its
 * `CLAUDE.md` imports `AGENTS.md`, which Claude Code does not read otherwise.
 * The block sends the app's coding agent to the docs and to the issue rules on
 * `/docs/report-an-issue`.
 * @param {string[]} dirs
 * @param {string} [docsFile]
 */
export function assertAgentRules(dirs, docsFile = AGENT_RULES_DOCS_FILE) {
  const expected = readAgentRules(docsFile);
  for (const dir of dirs) {
    const path = join(dir, "AGENTS.md");
    if (readAgentRules(path) !== expected) {
      throw new Error(
        `${path}: its dimah-s3-agent-rules block differs from ${docsFile}`,
      );
    }
    const claude = join(dir, "CLAUDE.md");
    if (
      !existsSync(claude) ||
      !/^@AGENTS\.md\s*$/m.test(readFileSync(claude, "utf8"))
    ) {
      throw new Error(
        `${claude} must import AGENTS.md with an @AGENTS.md line`,
      );
    }
  }
}

/**
 * Writes `.env` from `.env.example` when it is missing, with
 * `DIMAH_S3_SECRET` set to `secret`. An existing `.env` is left alone.
 * @param {string} dir
 * @param {string} [secret]
 */
export function writeSmokeEnv(dir, secret = DEV_SECRET) {
  const envFile = join(dir, ".env");
  if (existsSync(envFile)) return;
  const examplePath = join(dir, ".env.example");
  const example = existsSync(examplePath)
    ? readFileSync(examplePath, "utf8")
    : "";
  let content;
  if (SECRET_LINE.test(example)) {
    content = example.replace(SECRET_LINE, (_, head) => `${head}"${secret}"`);
  } else {
    const base =
      example === "" || example.endsWith("\n") ? example : `${example}\n`;
    content = `${base}${SECRET_ENV_KEY}="${secret}"\n`;
  }
  writeFileSync(envFile, content, "utf8");
}
