import type { SupportArticleSummary } from './types';

export const POPULAR_LIMIT = 7;

const newestFirst = (a: SupportArticleSummary, b: SupportArticleSummary) =>
  b.updatedAt.localeCompare(a.updatedAt) || a.title.localeCompare(b.title);

/**
 * The Popular articles list, in three tiers:
 *   1. editor-featured (featuredOrder set), lowest number first;
 *   2. then by popularity, highest first (ties: newest first). A missing
 *      popularity is "none", not zero, so it never lands here;
 *   3. then everything else, newest first.
 * Popularity has no source yet, so tier 2 is empty until one exists.
 */
export function orderPopular<T extends SupportArticleSummary>(
  articles: T[],
  limit: number = POPULAR_LIMIT
): T[] {
  const featured = articles
    .filter((a) => a.featuredOrder != null)
    .sort((a, b) => (a.featuredOrder as number) - (b.featuredOrder as number) || newestFirst(a, b));

  const popular = articles
    .filter((a) => a.featuredOrder == null && a.popularity != null)
    .sort((a, b) => (b.popularity as number) - (a.popularity as number) || newestFirst(a, b));

  const rest = articles
    .filter((a) => a.featuredOrder == null && a.popularity == null)
    .sort(newestFirst);

  return [...featured, ...popular, ...rest].slice(0, limit);
}
