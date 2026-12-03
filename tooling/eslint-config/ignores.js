/** Build artifacts and generated files — shared by all ESLint configs. */
export const ignorePatterns = [
  "**/node_modules/**",
  "**/dist/**",
  "**/.next/**",
  "**/.source/**",
  "**/out/**",
  "**/build/**",
  "**/.turbo/**",
  "**/coverage/**",
  "**/.vitest/**",
  "**/.translations/**",
  "**/.eslintcache",
  "**/.prettiercache",
  "**/next-env.d.ts",
];

/** @type {import("eslint").Linter.Config} */
export const globalIgnores = {
  ignores: ignorePatterns,
};
