import { plainText } from './content';
import type { SearchEntry, SupportArticle } from './types';

/** The static index fetched by the search box. Only ever built from public articles. */
export function buildSearchIndex(articles: SupportArticle[]): SearchEntry[] {
  return articles.map((a) => ({
    id: a.id,
    title: a.title,
    summary: a.summary,
    categoryName: a.categoryName,
    href: a.href,
    text: plainText(a.body),
  }));
}

const TITLE_WEIGHT = 6;
const SUMMARY_WEIGHT = 3;
const BODY_WEIGHT = 1;

/** Lower-cased words of the query. */
export function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/**
 * All-terms-must-match search over title, summary, category and body. A term
 * scores more in the title than the summary than the body. Fast enough for a
 * few hundred articles; switch to a library past about 1,000.
 */
export function searchEntries(
  entries: SearchEntry[],
  query: string,
  limit = 8
): SearchEntry[] {
  const terms = tokenize(query);
  if (terms.length === 0) return [];

  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of entries) {
    const title = entry.title.toLowerCase();
    const summary = entry.summary.toLowerCase();
    const category = entry.categoryName.toLowerCase();
    const text = entry.text.toLowerCase();

    let score = 0;
    let matchedAll = true;
    for (const term of terms) {
      const inTitle = title.includes(term);
      const inSummary = summary.includes(term) || category.includes(term);
      const inBody = text.includes(term);
      if (!inTitle && !inSummary && !inBody) {
        matchedAll = false;
        break;
      }
      score +=
        (inTitle ? TITLE_WEIGHT : 0) +
        (inSummary ? SUMMARY_WEIGHT : 0) +
        (inBody ? BODY_WEIGHT : 0);
    }
    if (matchedAll) scored.push({ entry, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map((s) => s.entry);
}
