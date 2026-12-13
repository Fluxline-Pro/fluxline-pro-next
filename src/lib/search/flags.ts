import { getEnvironment, type Environment } from '@/lib/environment';

/**
 * Feature flag for site search: the header search icon, the /search/ page and
 * the search index routes.
 *
 * On in every environment (PROD was turned on on 2026-12-12 once each
 * site's production `/search-index.json` was verified). Build-time only (no
 * client-side environment checks), so the server and browser always agree.
 * To switch search off in an environment, remove it from this list.
 */
const SEARCH_ENABLED_ENVIRONMENTS: readonly Environment[] = [
  'dev',
  'test',
  'prod',
];

export function isSearchEnabled(
  environment: Environment = getEnvironment()
): boolean {
  return SEARCH_ENABLED_ENVIRONMENTS.includes(environment);
}
