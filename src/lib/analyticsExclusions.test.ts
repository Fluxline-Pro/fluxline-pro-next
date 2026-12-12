import {
  ANALYTICS_EXCLUDED_PATHS,
  ANALYTICS_ALLOWED_HERE_JS,
  disableAnalyticsBeforeNavigating,
  isAnalyticsExcluded,
} from './analyticsExclusions';

describe('isAnalyticsExcluded', () => {
  it('excludes the search results page', () => {
    expect(ANALYTICS_EXCLUDED_PATHS).toContain('/search');
    expect(isAnalyticsExcluded('/search')).toBe(true);
    expect(isAnalyticsExcluded('/search/')).toBe(true);
    expect(isAnalyticsExcluded('/search/anything')).toBe(true);
  });

  it('matches whole path segments only', () => {
    expect(isAnalyticsExcluded('/searching')).toBe(false);
    expect(isAnalyticsExcluded('/blog/search-tips/')).toBe(false);
  });

  it('does not exclude other pages or a missing path', () => {
    expect(isAnalyticsExcluded('/')).toBe(false);
    expect(isAnalyticsExcluded('/blog/')).toBe(false);
    expect(isAnalyticsExcluded(null)).toBe(false);
    expect(isAnalyticsExcluded(undefined)).toBe(false);
  });
});

describe('disableAnalyticsBeforeNavigating', () => {
  const flag = () =>
    (window as unknown as Record<string, unknown>)['ga-disable-G-TEST'];
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>)['ga-disable-G-TEST'];
  });

  it('sets the opt-out flag before navigating to /search/', () => {
    disableAnalyticsBeforeNavigating('/search/?q=private', 'G-TEST');
    expect(flag()).toBe(true);
  });

  it('leaves the flag alone for other destinations', () => {
    disableAnalyticsBeforeNavigating('/blog/?q=x', 'G-TEST');
    expect(flag()).toBeUndefined();
  });

  it('does nothing without a measurement id', () => {
    expect(() =>
      disableAnalyticsBeforeNavigating('/search/', '')
    ).not.toThrow();
    expect(flag()).toBeUndefined();
  });
});

describe('ANALYTICS_ALLOWED_HERE_JS (inline check in the root layout)', () => {
  it.each([
    '/search',
    '/search/',
    '/search/x/',
    '/searching/',
    '/',
    '/blog/search-tips/',
  ])('agrees with isAnalyticsExcluded for %s', (pathname) => {
    const allowed = new Function(
      'location',
      `return ${ANALYTICS_ALLOWED_HERE_JS};`
    )({
      pathname,
    });
    expect(allowed).toBe(!isAnalyticsExcluded(pathname));
  });
});
