import {
  SEARCH_SITE_ORIGINS,
  getSearchSiteOrigin,
  normalizeOrigin,
} from './sites';
import type { SearchSite } from './types';

const ENV_KEYS = [
  'NEXT_PUBLIC_ENVIRONMENT',
  'NEXT_PUBLIC_STORE_URL',
  'NEXT_PUBLIC_CMS_URL',
  'NEXT_PUBLIC_TW_URL',
  'NEXT_PUBLIC_TRI_URL',
] as const;
const saved: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const key of ENV_KEYS) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
});
afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

const SITES = Object.keys(SEARCH_SITE_ORIGINS) as SearchSite[];

describe('getSearchSiteOrigin', () => {
  it('uses the PROD origins in PROD builds', () => {
    expect(SITES.map((site) => getSearchSiteOrigin(site, 'prod'))).toEqual([
      'https://www.fluxline.pro',
      'https://store.fluxline.pro',
      'https://cms.fluxline.pro',
      'https://terencewaters.com',
      'https://theresonantidentity.com',
    ]);
  });

  it.each(['test', 'dev'] as const)(
    'uses the test origins in %s builds',
    (environment) => {
      expect(
        SITES.map((site) => getSearchSiteOrigin(site, environment))
      ).toEqual([
        'https://flx-next-test.fluxline.pro',
        'https://test-store.fluxline.pro',
        'https://cms-test.fluxline.pro',
        'https://tw-next-test.terencewaters.com',
        'https://tri-test.theresonantidentity.com',
      ]);
    }
  );

  it('reads the current environment by default', () => {
    process.env.NEXT_PUBLIC_ENVIRONMENT = 'test';
    expect(getSearchSiteOrigin('tri')).toBe(
      'https://tri-test.theresonantidentity.com'
    );
    process.env.NEXT_PUBLIC_ENVIRONMENT = 'prod';
    expect(getSearchSiteOrigin('tri')).toBe('https://theresonantidentity.com');
  });

  it('lets each sibling origin be overridden at build time', () => {
    process.env.NEXT_PUBLIC_STORE_URL = 'https://store.example.test/';
    process.env.NEXT_PUBLIC_CMS_URL = 'https://cms.example.test/api';
    process.env.NEXT_PUBLIC_TW_URL = 'https://tw.example.test';
    process.env.NEXT_PUBLIC_TRI_URL = 'https://tri.example.test';
    expect(getSearchSiteOrigin('store', 'prod')).toBe(
      'https://store.example.test'
    );
    expect(getSearchSiteOrigin('cms', 'prod')).toBe('https://cms.example.test');
    expect(getSearchSiteOrigin('terencewaters', 'prod')).toBe(
      'https://tw.example.test'
    );
    expect(getSearchSiteOrigin('tri', 'test')).toBe('https://tri.example.test');
  });

  it('upgrades http:// and bare-host overrides to https://', () => {
    process.env.NEXT_PUBLIC_TW_URL = 'http://tw-next-test.terencewaters.com';
    process.env.NEXT_PUBLIC_TRI_URL = 'tri-test.theresonantidentity.com';
    expect(getSearchSiteOrigin('terencewaters', 'test')).toBe(
      'https://tw-next-test.terencewaters.com'
    );
    expect(getSearchSiteOrigin('tri', 'test')).toBe(
      'https://tri-test.theresonantidentity.com'
    );
  });

  it('falls back to the default when an override is empty or unusable', () => {
    process.env.NEXT_PUBLIC_STORE_URL = '   ';
    process.env.NEXT_PUBLIC_CMS_URL = 'ftp://cms.example.test';
    expect(getSearchSiteOrigin('store', 'test')).toBe(
      'https://test-store.fluxline.pro'
    );
    expect(getSearchSiteOrigin('cms', 'test')).toBe(
      'https://cms-test.fluxline.pro'
    );
  });
});

describe('normalizeOrigin', () => {
  it.each([
    ['https://store.fluxline.pro', 'https://store.fluxline.pro'],
    ['https://store.fluxline.pro/book/', 'https://store.fluxline.pro'],
    ['http://store.fluxline.pro', 'https://store.fluxline.pro'],
    ['store.fluxline.pro', 'https://store.fluxline.pro'],
    ['  https://store.fluxline.pro:8443  ', 'https://store.fluxline.pro:8443'],
    ['http://localhost:3001', 'http://localhost:3001'],
  ])('%j → %j', (input, expected) => {
    expect(normalizeOrigin(input)).toBe(expected);
  });

  it.each([undefined, null, '', 'mailto:someone@example.com', 'https://'])(
    'rejects %j',
    (input) => {
      expect(normalizeOrigin(input)).toBeNull();
    }
  );
});
