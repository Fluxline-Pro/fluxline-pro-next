/**
 * Paths where Google scripts must not run.
 *
 * `/search` — the ecosystem search results page. Its URL carries what people
 * type, and Fluxline keeps search questions out of Google.
 *
 * Used by `src/components/GoogleAnalytics.tsx` (GA page views and opt-out)
 * and by the root layout, which skips the Tag Manager loader on a page load
 * of an excluded path. Matching is by path segment: `/search`,
 * `/search/` and anything below it, but not `/searching`.
 *
 * Not covered here, and configured in the Google accounts instead: a visitor
 * who reaches `/search/` client-side after Tag Manager loaded on another
 * page (Tag Manager's own exclusion triggers), and AdSense Auto ads (its page
 * exclusions). AdSense's script stays a static tag in the layout.
 */
export const ANALYTICS_EXCLUDED_PATHS = ['/search'] as const;

/**
 * Inline-script check (JavaScript source) that is true when the current page
 * is NOT excluded. Kept next to the list so the two cannot drift; the unit
 * tests evaluate it against `isAnalyticsExcluded`.
 */
export const ANALYTICS_ALLOWED_HERE_JS = `!/^(?:${ANALYTICS_EXCLUDED_PATHS.map(
  (path) => path.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
).join('|')})(?:\\/|$)/.test(location.pathname)`;

export function isAnalyticsExcluded(
  pathname: string | null | undefined
): boolean {
  if (!pathname) return false;
  return ANALYTICS_EXCLUDED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

/** Google's per-property opt-out flag name, e.g. `ga-disable-G-XXXX`. */
export function analyticsOptOutKey(measurementId: string): string {
  return `ga-disable-${measurementId}`;
}

/**
 * Switches GA off synchronously before a client-side navigation to an
 * excluded path (the header search submit). GoogleAnalytics sets the same
 * flag in an effect, but the App Router updates the address bar before that
 * effect runs, and gtag's own history listener could otherwise see the query.
 * GoogleAnalytics turns the flag off again when the visitor leaves.
 */
export function disableAnalyticsBeforeNavigating(
  href: string,
  measurementId: string | undefined = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
): void {
  if (!measurementId || typeof window === 'undefined') return;
  const { pathname } = new URL(href, window.location.href);
  if (!isAnalyticsExcluded(pathname)) return;
  (window as unknown as Record<string, unknown>)[
    analyticsOptOutKey(measurementId)
  ] = true;
}
