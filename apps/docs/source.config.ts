import { defineConfig } from "fumadocs-mdx/config";
import { remarkSteps } from "fumadocs-core/mdx-plugins/remark-steps";

// Global MDX options. The collections are in `src/lib/collections.ts`.
export default defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkSteps],
  },
});
