import { getEnvironment, type Environment } from '@/lib/environment';

/**
 * Feature flag for site search: the header search icon, the /search/ page and
 * the search index routes.
 *
 * On in dev and test builds, off in PROD. Build-time only (no client-side
 * environment checks), so the server and browser always agree. Turning it on
 * in PROD is a separate, approved change to this function.
 */
export function isSearchEnabled(
  environment: Environment = getEnvironment()
): boolean {
  return environment !== 'prod';
}
