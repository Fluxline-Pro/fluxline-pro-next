/**
 * The five sites the ecosystem search spans, and where each one lives per
 * environment.
 *
 * PROD builds link to PROD origins; dev and test builds link to the test
 * origins. Each sibling origin can be overridden at build time with its
 * `NEXT_PUBLIC_*` variable — the store and CMS reuse the variables the
 * integrations layer already reads (`src/lib/integrations/config.ts`). Every
 * origin is HTTPS: a bare host or an `http://` override is upgraded, except
 * for localhost during local development.
 *
 * TerenceWaters.com has no known test host yet, so dev and test builds link
 * to its PROD origin until one exists (or `NEXT_PUBLIC_TW_URL` is set).
 */
import {
  getEnvironment,
  isLoopbackHost,
  type Environment,
} from '@/lib/environment';
import type { SearchSite } from './types';

interface SiteOrigins {
  prod: string;
  test: string;
}

export const SEARCH_SITE_ORIGINS: Record<SearchSite, SiteOrigins> = {
  fluxline: {
    prod: 'https://www.fluxline.pro',
    test: 'https://flx-next-test.fluxline.pro',
  },
  store: {
    prod: 'https://store.fluxline.pro',
    test: 'https://test-store.fluxline.pro',
  },
  cms: {
    prod: 'https://cms.fluxline.pro',
    test: 'https://cms-test.fluxline.pro',
  },
  terencewaters: {
    prod: 'https://terencewaters.com',
    test: 'https://terencewaters.com',
  },
  tri: {
    prod: 'https://theresonantidentity.com',
    test: 'https://tri-test.theresonantidentity.com',
  },
};

/**
 * Build-time override for a site's origin. Next.js only inlines
 * `process.env.NEXT_PUBLIC_*` on literal member access, so each variable is
 * spelled out (same rule as integrations/config.ts).
 */
function configuredOrigin(site: SearchSite): string | undefined {
  switch (site) {
    case 'store':
      return process.env.NEXT_PUBLIC_STORE_URL;
    case 'cms':
      return process.env.NEXT_PUBLIC_CMS_URL;
    case 'terencewaters':
      return process.env.NEXT_PUBLIC_TW_URL;
    case 'tri':
      return process.env.NEXT_PUBLIC_TRI_URL;
    case 'fluxline':
      return undefined; // Fluxline.pro results are site-relative links.
  }
}

/**
 * `https://host[:port]` from a configured value, or `null` if it isn't a
 * usable origin. Bare hosts and `http://` become `https://`; localhost
 * keeps its scheme for local development. Paths and trailing slashes are dropped.
 */
export function normalizeOrigin(
  value: string | undefined | null
): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    // An origin never carries credentials (also catches e.g. "mailto:a@b.c").
    if (url.username || url.password) return null;
    if (url.protocol === 'http:' && !isLoopbackHost(url.hostname))
      url.protocol = 'https:';
    return url.origin;
  } catch {
    return null;
  }
}

/** The origin of `site` for the given (default: current) environment. */
export function getSearchSiteOrigin(
  site: SearchSite,
  environment: Environment = getEnvironment()
): string {
  const defaults = SEARCH_SITE_ORIGINS[site];
  return (
    normalizeOrigin(configuredOrigin(site)) ??
    (environment === 'prod' ? defaults.prod : defaults.test)
  );
}
