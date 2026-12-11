import { buildSearchHref, getResultLink } from './links';

describe('getResultLink', () => {
  const saved = process.env.NEXT_PUBLIC_ENVIRONMENT;
  afterEach(() => {
    if (saved === undefined) delete process.env.NEXT_PUBLIC_ENVIRONMENT;
    else process.env.NEXT_PUBLIC_ENVIRONMENT = saved;
  });

  it('keeps Fluxline.pro results on the site, in the same tab', () => {
    process.env.NEXT_PUBLIC_ENVIRONMENT = 'prod';
    expect(
      getResultLink({ site: 'fluxline', path: '/blog/robots-rhythmic/' })
    ).toEqual({
      href: '/blog/robots-rhythmic/',
      external: false,
      displayUrl: 'fluxline.pro/blog/robots-rhythmic/',
    });
  });

  it('sends other sites to their PROD origin in a new tab on PROD builds', () => {
    process.env.NEXT_PUBLIC_ENVIRONMENT = 'prod';
    expect(getResultLink({ site: 'store', path: '/book' })).toEqual({
      href: 'https://store.fluxline.pro/book',
      external: true,
      displayUrl: 'store.fluxline.pro/book',
    });
  });

  it('sends other sites to their TEST origin on test builds', () => {
    process.env.NEXT_PUBLIC_ENVIRONMENT = 'test';
    expect(getResultLink({ site: 'tri', path: '/start-here/' })).toEqual({
      href: 'https://tri-test.theresonantidentity.com/start-here/',
      external: true,
      displayUrl: 'tri-test.theresonantidentity.com/start-here/',
    });
    expect(getResultLink({ site: 'fluxline', path: '/' }).displayUrl).toBe(
      'flx-next-test.fluxline.pro/'
    );
  });
});

describe('buildSearchHref', () => {
  it('builds the results URL with a trailing slash', () => {
    expect(buildSearchHref({ q: 'drive model' })).toBe(
      '/search/?q=drive+model'
    );
  });

  it('includes filters and trims the query', () => {
    expect(
      buildSearchHref({ q: '  azure ', site: 'fluxline', type: 'blog' })
    ).toBe('/search/?q=azure&site=fluxline&type=blog');
  });

  it('omits empty values', () => {
    expect(buildSearchHref({ q: '   ' })).toBe('/search/');
    expect(buildSearchHref()).toBe('/search/');
  });
});
