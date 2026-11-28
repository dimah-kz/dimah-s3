/**
 * Node module hooks for scripts that read the docs outside Next.js.
 *
 * - A compiled MDX page imports the React demos it renders (`@/components/…`).
 *   Those need the app's bundler, and a script that reads only the processed
 *   Markdown never renders them, so each of those imports becomes `undefined`.
 * - A relative import in `src/` has no extension, as the bundler resolves it.
 *   Node needs one, so a specifier that names no file gets `.ts`.
 */
const APP_IMPORT = /^import\b([^"']+?)from\s*["']@\/[^"']+["'];?[ \t]*$/gm;

/**
 * The names an import clause binds: `A`, `{ B, C as D }`, `* as E`, or a mix.
 * @param {string} clause
 * @returns {string[]}
 */
function boundNames(clause) {
  const names = [];
  const named = /\{([^}]*)\}/.exec(clause)?.[1] ?? "";
  for (const part of named.split(",")) {
    const name = part
      .trim()
      .split(/\s+as\s+/)
      .at(-1);
    if (name) names.push(name);
  }
  for (const part of clause.replace(/\{[^}]*\}/, "").split(",")) {
    const name = /([\w$]+)\s*$/.exec(part.trim())?.[1];
    if (name) names.push(name);
  }
  return names;
}

/** @type {import("node:module").ResolveHook} */
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    const relative = specifier.startsWith("./") || specifier.startsWith("../");
    if (!relative || /\.\w+$/.test(specifier)) throw error;
    return nextResolve(`${specifier}.ts`, context);
  }
}

/** @type {import("node:module").LoadHook} */
export async function load(url, context, nextLoad) {
  const result = await nextLoad(url, context);
  if (!url.includes(".mdx?") || result.source == null) return result;

  const source = String(result.source).replaceAll(APP_IMPORT, (_, clause) => {
    const names = boundNames(clause);
    return names.length > 0
      ? `const ${names.map((name) => `${name} = undefined`).join(", ")};`
      : "";
  });
  return { ...result, source };
}
