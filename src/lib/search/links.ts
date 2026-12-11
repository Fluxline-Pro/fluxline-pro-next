/**
 * Where a search result links to, and how:
 *   - Fluxline.pro results open in the SAME tab (site-relative, client-side
 *     navigation).
 *   - Every other site opens in a NEW tab, at that site's origin for the
 *     current environment (test or PROD — `sites.ts`).
 */
import { getSearchSiteOrigin } from './sites';
import type { SearchDocument } from './types';

export interface ResultLink {
  href: string;
  /** True when the link leaves Fluxline.pro and opens in a new tab. */
  external: boolean;
  /** Human-readable location shown under the result, e.g. `fluxline.pro/blog/x/`. */
  displayUrl: string;
}

/** Host shown under a result: no scheme, no leading `www.`. */
function displayHost(origin: string): string {
  return new URL(origin).host.replace(/^www\./, '');
}

export function getResultLink(
  doc: Pick<SearchDocument, 'site' | 'path'>
): ResultLink {
  const origin = getSearchSiteOrigin(doc.site);
  const displayUrl = `${displayHost(origin)}${doc.path}`;
  if (doc.site === 'fluxline') {
    return { href: doc.path, external: false, displayUrl };
  }
  return { href: `${origin}${doc.path}`, external: true, displayUrl };
}

export interface SearchHrefParams {
  q?: string;
  site?: string;
  type?: string;
}

/**
 * The results-page URL for a query and filters, e.g. `/search/?q=drive&site=fluxline`.
 * Empty values are omitted; the route keeps its trailing slash (`trailingSlash: true`).
 */
export function buildSearchHref({
  q,
  site,
  type,
}: SearchHrefParams = {}): string {
  const params = new URLSearchParams();
  const query = q?.trim();
  if (query) params.set('q', query);
  if (site) params.set('site', site);
  if (type) params.set('type', type);
  const search = params.toString();
  return search ? `/search/?${search}` : '/search/';
}
