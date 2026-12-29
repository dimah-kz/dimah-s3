# docs

The site at [s3.dimah.dev](https://s3.dimah.dev): the landing page, the
product docs, the blog, and the Markdown copies coding agents read
(`/llms.txt`, `/llms-full.txt`, and each page plus `.md`). Built with
[Fumadocs](https://fumadocs.dev) on Next.js. How dimah-s3 describes itself:
[positioning.md](../../docs/agents/positioning.md).

## Deploy on Vercel

1. **Root Directory:** `apps/docs` (enable _Include source files outside of the Root Directory_).
2. **Node.js:** `24.x` in Vercel (matches `engines.node` `>=24` and CI).
3. **Environment variables:** the public canonical is `https://s3.dimah.dev` (`VERCEL_ENV=production` or git ref `main`). `v2.s3.dimah.dev` redirects there. Set `NEXT_PUBLIC_SITE_URL` only on other previews or a local tunnel (see [`.env.example`](./.env.example)).
   Set `VERCEL_DEEP_CLONE=true` so Vercel clones the full git history. Each page's "Last updated" date, its `dateModified` in JSON-LD, and its `<lastmod>` in the sitemap come from the last commit that changed its file (`src/lib/content-dates.ts`). A shallow clone only knows the files its last few commits changed; the other pages go without a date rather than show a wrong one.
4. `vercel.json` pins install/build for the monorepo (`turbo run build --filter=docs` from the repo root) and skips unaffected commits via `ignoreCommand` (`npx turbo-ignore`).

Run development server:

```bash
npm run dev
# or
pnpm dev
# or
yarn dev
```

Open http://localhost:3000 with your browser to see the result.

## Landing page clicks

In Vercel Web Analytics, open **Events → Landing Click** and group by
`button` to compare total clicks. For click-through rates, use the number
of **page views** of `/` in the same period, before applying event filters.

- **Per button** — filter by `button` and `firstForButton = true`. Divide
  the event count by landing page views and multiply by 100.
- **Any tracked action** — filter by `firstClick = true` across all buttons.
  Use the same calculation. A visit with several actions counts once.

Compare equal periods after deployment with the same audience filters.
Keep `data-landing-cta` labels stable and independent of user input.

## Explore

In the project, you can see:

- `lib/source.ts`: Code for content source adapter, [`loader()`](https://fumadocs.dev/docs/headless/source-api) provides the interface to access your content.
- `lib/layout.shared.tsx`: Shared options for layouts, optional but preferred to keep.

| Route                     | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| `app/(home)`              | The route group for your landing page and other pages. |
| `app/docs`                | The documentation layout and pages.                    |
| `app/api/search/route.ts` | The Route Handler for search.                          |

### Fumadocs MDX

A `source.config.ts` config file has been included, you can customise different options like frontmatter schema.

Read the [Introduction](https://fumadocs.dev/docs/mdx) for further details.

## Learn More

To learn more about Next.js and Fumadocs, take a look at the following
resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js
  features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [Fumadocs](https://fumadocs.dev) - learn about Fumadocs
