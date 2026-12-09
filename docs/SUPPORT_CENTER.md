# Support Center (fluxline.pro/support)

Public help center built from Sanity `supportArticle` / `supportCategory` documents (schemas: fluxline-pro-cms, `docs/SUPPORT_ARTICLES.md`). Design: https://claude.ai/artifact/2TE9MnyZ7LLgtsqttNkc6a

## How it works

- `src/lib/support/` loads, filters and shapes the content at **build time** (`loadSupportData`, memoized). Pages under `src/app/support/` are static.
- Routes: `/support`, `/support/[category]`, `/support/[category]/[slug]`, and `/support/search-index.json` (the client-side search index, public articles only).
- Search runs in the browser against that JSON, fetched on first focus.
- "Was this helpful?" is interface only: nothing is sent or stored.
- Read time is computed from the body (200 words per minute, minimum 1). Popular articles: `featuredOrder` ascending, then `popularity` descending, then newest, first 7.

## Visibility

This is a static export, so **anything built is public**. The query, the loader and `buildSupportData` all keep only `audience == "external"`. Internal articles never appear in pages, the search index or the sitemap. Real access control for internal articles needs a server-side API (fluxline-pro-next#452) and a dataset that is not world-readable.

Tests scan the data that ships (pages, search index) for an internal-only marker. After a fixtures build you can also check the output:

```
SUPPORT_USE_FIXTURES=1 NEXT_PUBLIC_ENVIRONMENT=dev yarn build
grep -rl "INTERNAL-ONLY-MARKER" out   # must print nothing
```

## Build behaviour

| Situation | Result |
| --- | --- |
| `SANITY_PROJECT_ID` not set | Builds with no articles; warning logged; `/support` shows an "on the way" notice; sitemap omits support |
| Configured but Sanity fails | Build fails (deliberate: keeps a good help center from being replaced by an empty one) |
| No categories or articles | A placeholder param keeps the export valid; it shows the not-found page, is marked noindex and is not in the sitemap (a static host may still answer with status 200) |

Env variables: see `ENVIRONMENT_VARIABLES.md`. Category icons come from a fixed Lucide set in `_components/CategoryIcon.tsx`; keep it in step with the Studio's icon list.
