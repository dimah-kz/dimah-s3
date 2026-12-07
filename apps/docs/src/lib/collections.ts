import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { defineCollections, defineDocs } from "fumadocs-mdx/macro";
import { blogPageSchema } from "./blog";
import { withLastModified } from "./content-dates";

/*
 * The content collections. The fumadocs-mdx macro compiles each call into
 * imports of its content files. `source.ts` builds the site's sources from
 * them, and the package-docs export script imports this module in plain
 * Node, so it keeps relative imports, without the `@/` alias.
 *
 * Pages load their content on demand: `await page.data.load()`.
 */

// https://fumadocs.dev/docs/integrations/blog
export const blogPosts = defineCollections({
  type: "doc",
  dir: "content/blog",
  schema: withLastModified(blogPageSchema),
});

export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    schema: withLastModified(pageSchema),
  },
  meta: {
    schema: metaSchema,
  },
});
