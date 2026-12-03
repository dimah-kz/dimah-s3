// @ts-check

import eslintReact from "@eslint-react/eslint-plugin";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import jsxA11y from "eslint-plugin-jsx-a11y-x";
import pluginReactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

import { baseConfig } from "./base.js";
import { errorifyRules } from "./errorify.js";

const reactFiles = ["**/*.{js,jsx,ts,tsx}"];
const reactRecommended = eslintReact.configs["recommended-typescript"];
const reactHooksRecommended =
  pluginReactHooks.configs.flat["recommended-latest"];

/**
 * ESLint React's rules that `eslint-plugin-react-hooks` also runs, under the
 * same names. The React team's plugin keeps them.
 */
const hooksPluginRules = Object.fromEntries(
  Object.keys(
    eslintReact.configs["disable-conflict-eslint-plugin-react-hooks"].rules ??
      {},
  ).map((name) => [name.replace(/^react-hooks\//, "@eslint-react/"), "off"]),
);

/** React + hooks rules without Prettier — compose into Next, then append Prettier last. */
export const reactConfig = defineConfig(
  {
    ...reactRecommended,
    name: "workspace/react",
    files: reactFiles,
    languageOptions: {
      ...reactRecommended.languageOptions,
      globals: globals.browser,
    },
    plugins: {
      ...reactRecommended.plugins,
      "@stylistic": stylistic,
    },
    rules: {
      ...errorifyRules(reactRecommended.rules),
      ...hooksPluginRules,
      "@eslint-react/jsx-no-useless-fragment": [
        "error",
        { allowExpressions: true },
      ],
      "@stylistic/jsx-self-closing-comp": "error",
    },
  },
  {
    ...reactHooksRecommended,
    name: "workspace/react-hooks",
    files: reactFiles,
    rules: errorifyRules(reactHooksRecommended.rules),
  },
  {
    ...jsxA11y.configs.recommended,
    name: "workspace/jsx-a11y",
    files: reactFiles,
    rules: errorifyRules(jsxA11y.configs.recommended.rules),
  },
  {
    name: "workspace/shadcn-primitives",
    files: ["**/components/ui/**/*.{ts,tsx}"],
    rules: {
      // shadcn primitives: association happens at the call site.
      "jsx-a11y-x/label-has-associated-control": "off",
      // InputGroupAddon focuses its input on click; the input takes the keys.
      "jsx-a11y-x/click-events-have-key-events": "off",
      "jsx-a11y-x/no-noninteractive-element-interactions": "off",
      // Synced from shadcn as is (`sync:shadcn`), so keep its React idioms.
      "@eslint-react/no-array-index-key": "off",
      "@eslint-react/no-context-provider": "off",
      "@eslint-react/no-use-context": "off",
      // Synced from shadcn as is (`sync:shadcn`), so keep its code style.
      "@typescript-eslint/consistent-type-imports": "off",
      "@typescript-eslint/no-import-type-side-effects": "off",
      eqeqeq: "off",
    },
  },
);

export const config = defineConfig(
  baseConfig,
  reactConfig,
  eslintConfigPrettier,
);
