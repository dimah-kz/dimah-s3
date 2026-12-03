import path from "node:path";
import { defineConfig, type UserConfig } from "tsdown";

const CLIENT_DIRECTIVE = '"use client";';
const JS_OUTPUT = /\.(?:c|m)?js$/;

export type PackageConfigOptions = UserConfig & {
  /**
   * Entry names whose output starts with `"use client"`, such as `"index"`.
   * Shared chunks and the other entries stay directive-free.
   */
  clientEntries?: readonly string[];
};

/**
 * ESM for `dist/`, with every package import left to the consumer's
 * resolver. Declarations come from `tsc`, not from here.
 */
export function packageConfig(options: PackageConfigOptions) {
  const { clientEntries = [], banner, hooks, ...rest } = options;
  const clients = new Set(clientEntries);
  if (clients.size > 0 && (banner !== undefined || hooks !== undefined)) {
    throw new Error("clientEntries sets the banner and hooks itself.");
  }

  return defineConfig({
    format: "esm",
    target: "esnext",
    sourcemap: true,
    clean: true,
    dts: false,
    outDir: "dist",
    // `.js` for `"type": "module"` packages, as `exports` names them.
    fixedExtension: false,
    deps: { neverBundle: true },
    alias: { "@": path.resolve("src") },
    // A bundle drops the `"use client"` of its modules; `clientEntries`
    // puts the directive back on the entries that need it.
    checks: { moduleLevelDirective: false },
    // Doc comments ship in the `.d.ts` files, where editors read them.
    // License comments and `@__PURE__` annotations stay for consumers.
    outputOptions: {
      comments: { legal: true, annotation: true, jsdoc: false },
    },
    ...rest,
    ...(clients.size > 0
      ? {
          // Bundling strips module-level directives, so the named entries
          // get theirs back here, where the source map counts the line.
          banner: ({ fileName }) =>
            clients.has(fileName.replace(JS_OUTPUT, ""))
              ? { js: CLIENT_DIRECTIVE }
              : undefined,
          hooks: {
            "build:done"({ chunks }) {
              const entries = new Set(
                chunks.flatMap((chunk) =>
                  chunk.type === "chunk" && chunk.isEntry
                    ? [chunk.fileName.replace(JS_OUTPUT, "")]
                    : [],
                ),
              );
              const missing = [...clients].filter((name) => !entries.has(name));
              if (missing.length > 0) {
                throw new Error(
                  `clientEntries has no matching output: ${missing.join(", ")}`,
                );
              }
            },
          },
        }
      : { banner, hooks }),
  });
}
