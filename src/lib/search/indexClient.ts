/**
 * Browser-side loader for the build-time merged search index
 * (`/search/ecosystem-index.json`: fluxline.pro plus, in dev and test, the
 * sibling-site fixtures).
 *
 * Fetched on demand by the results page only, once per session: the
 * promise is cached, so navigating away from /search/ and back reuses it. A
 * failed request is not cached, so the next attempt retries.
 */
import type { SearchDocument, SearchMergedIndex } from './types';

export const SEARCH_INDEX_URL = '/search/ecosystem-index.json';

let pending: Promise<SearchDocument[]> | null = null;

export function loadSearchIndex(
  fetcher: typeof fetch = fetch
): Promise<SearchDocument[]> {
  if (!pending) {
    pending = fetcher(SEARCH_INDEX_URL)
      .then((response) => {
        if (!response.ok)
          throw new Error(`Search index request failed (${response.status})`);
        return response.json() as Promise<SearchMergedIndex>;
      })
      .then((index) => {
        if (index?.contractVersion !== 2 || !Array.isArray(index.documents)) {
          throw new Error('Search index has an unexpected shape');
        }
        return index.documents;
      })
      .catch((error: unknown) => {
        pending = null;
        throw error;
      });
  }
  return pending;
}

/** Test helper: forget the cached index. */
export function resetSearchIndexCache(): void {
  pending = null;
}
