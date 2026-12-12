/**
 * Fetches the sibling sites' `/search-index.json` files at build time.
 *
 * Each file is checked with the contract validator and must come from the
 * expected site and environment. A site whose file is missing, unreachable,
 * slow or invalid is left out with a warning: a sibling problem never fails
 * the fluxline.pro build. Results only refresh when fluxline.pro rebuilds.
 *
 * Build/server time only.
 */
import type { Environment } from '@/lib/environment';

import {
  SEARCH_SITES,
  type SearchIndexFile,
  type SearchSite,
} from './contract/types';
import {
  formatSearchContractErrors,
  validateSearchIndexFile,
} from './contract/validate';
import { getSearchSiteOrigin } from './sites';

/**
 * The platform `fetch`, not Next's patched one. Inside a static route the
 * patched fetch either caches responses in `.next/cache` (stale sibling
 * indexes across builds) or, with `cache: 'no-store'`, turns the route
 * dynamic and breaks the export. Next keeps the original on
 * `_nextOriginalFetch`. That is an internal: if a Next upgrade drops it, the
 * fallback is the patched fetch, which caches responses in `.next/cache`, so
 * re-check sibling freshness after upgrading Next.
 */
export function platformFetch(): typeof fetch {
  const patched = globalThis.fetch as typeof fetch & {
    _nextOriginalFetch?: typeof fetch;
  };
  return patched._nextOriginalFetch ?? patched;
}

/**
 * Longest one attempt may take. Generous because a hybrid sibling app (the
 * store) cold-starts on its first request after idle.
 */
export const SIBLING_FETCH_TIMEOUT_MS = 22_000;

/** Attempts per sibling (one retry), and the pause before the retry. The worst case per sibling is about 2 × 22 s + 1 s = 45 s; siblings run in parallel. Keep it well under Next's 60 s static page generation limit (the index route fails the export past it). */
export const SIBLING_FETCH_ATTEMPTS = 2;
export const SIBLING_RETRY_DELAY_MS = 1_000;

/** The sites fetched from their origins (fluxline.pro is built locally). */
export const SIBLING_SITES: SearchSite[] = SEARCH_SITES.filter(
  (site) => site !== 'fluxline'
);

export interface SiblingFetchOptions {
  /** Defaults to `platformFetch()` (Next's unpatched fetch); injectable for tests. */
  fetchImpl?: typeof fetch;
  /** Per attempt. */
  timeoutMs?: number;
  attempts?: number;
  retryDelayMs?: number;
  warn?: (message: string) => void;
}

export interface SiblingLoadResult {
  files: SearchIndexFile[];
  /** Sites left out, with the reason. */
  skipped: Array<{ site: SearchSite; reason: string }>;
}

/**
 * One sibling's index file, or `null` (after a warning) when it can't be
 * used.
 */
export async function fetchSiblingIndex(
  site: SearchSite,
  environment: Environment,
  {
    fetchImpl,
    timeoutMs = SIBLING_FETCH_TIMEOUT_MS,
    attempts = SIBLING_FETCH_ATTEMPTS,
    retryDelayMs = SIBLING_RETRY_DELAY_MS,
    warn = console.warn,
  }: SiblingFetchOptions = {}
): Promise<{ file: SearchIndexFile } | { reason: string }> {
  const url = `${getSearchSiteOrigin(site, environment)}/search-index.json`;
  const skip = (reason: string) => {
    warn(`[search] ${site}: left out of the merged index. ${reason} (${url})`);
    return { reason };
  };

  // Timeouts, network errors and 5xx (a cold start, a deploy in progress) are
  // retried; a 4xx or a body that isn't JSON won't change on a second try.
  let json: unknown;
  for (let attempt = 1; ; attempt++) {
    let retryable: boolean;
    let reason: string;
    try {
      const response = await (fetchImpl ?? platformFetch())(url, {
        signal: AbortSignal.timeout(timeoutMs),
        headers: { accept: 'application/json' },
      });
      if (response.ok) {
        json = await response.json();
        break;
      }
      retryable = response.status >= 500;
      reason = `HTTP ${response.status}`;
    } catch (error) {
      const name = error instanceof Error ? error.name : '';
      const message = error instanceof Error ? error.message : String(error);
      if (name === 'TimeoutError' || name === 'AbortError') {
        retryable = true;
        reason = `No answer within ${timeoutMs} ms`;
      } else {
        // A body that arrived but isn't JSON is a SyntaxError: not retried.
        retryable = name !== 'SyntaxError';
        reason = `Unreachable or not JSON: ${message}`;
      }
    }
    if (!retryable || attempt >= attempts) return skip(reason);
    await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
  }

  const { valid, errors } = validateSearchIndexFile(json, {
    targetEnvironment: environment,
  });
  if (!valid)
    return skip(`Invalid file:\n${formatSearchContractErrors(errors, 5)}`);

  const file = json as SearchIndexFile;
  if (file.site !== site)
    return skip(`Expected site "${site}", got "${file.site}"`);
  if (file.environment !== environment)
    return skip(
      `Expected environment "${environment}", got "${file.environment}"`
    );
  if (environment !== 'dev' && file.documents.some((doc) => doc.mock))
    return skip('File contains mock documents');
  return { file };
}

/** Every sibling's index for the build's environment, fetched in parallel. */
export async function loadSiblingIndexes(
  environment: Environment,
  options: SiblingFetchOptions = {}
): Promise<SiblingLoadResult> {
  const outcomes = await Promise.all(
    SIBLING_SITES.map(
      async (site) =>
        [site, await fetchSiblingIndex(site, environment, options)] as const
    )
  );
  const result: SiblingLoadResult = { files: [], skipped: [] };
  for (const [site, outcome] of outcomes) {
    if ('file' in outcome) result.files.push(outcome.file);
    else result.skipped.push({ site, reason: outcome.reason });
  }
  return result;
}
