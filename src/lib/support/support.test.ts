// The Sanity client is ESM-only and these tests never reach the network.
jest.mock('@sanity/client', () => ({ createClient: jest.fn() }));

import { formatDate, headingsOf, plainText, readMinutes, WORDS_PER_MINUTE } from './content';
import { buildSupportData, isPublicArticle, withExportFallback, EXPORT_PLACEHOLDER } from './data';
import { FIXTURE_ARTICLES, FIXTURE_CATEGORIES, INTERNAL_MARKERS } from './fixtures';
import { orderPopular } from './popular';
import { supportArticlesQuery, supportCategoriesQuery } from './queries';
import { buildSearchIndex, searchEntries, tokenize } from './search';
import type { PortableBlock, SupportArticleSummary } from './types';

const span = (text: string) => ({ _type: 'span', text, marks: [] });
const block = (style: string, text: string, key?: string): PortableBlock => ({
  _type: 'block',
  _key: key,
  style,
  children: [span(text)],
});

const summary = (o: Partial<SupportArticleSummary> & { id: string }): SupportArticleSummary => ({
  title: o.id,
  slug: o.id,
  summary: '',
  categorySlug: 'c',
  categoryName: 'C',
  updatedAt: '2026-01-01',
  featuredOrder: null,
  popularity: null,
  href: `/support/c/${o.id}/`,
  ...o,
});

describe('orderPopular', () => {
  it('puts featured first by featuredOrder, then popularity high to low, then newest', () => {
    const list = [
      summary({ id: 'rest-old', updatedAt: '2026-01-01' }),
      summary({ id: 'pop-low', popularity: 5 }),
      summary({ id: 'feat-2', featuredOrder: 2 }),
      summary({ id: 'rest-new', updatedAt: '2026-06-01' }),
      summary({ id: 'pop-high', popularity: 50 }),
      summary({ id: 'feat-1', featuredOrder: 1 }),
    ];
    expect(orderPopular(list).map((a) => a.id)).toEqual([
      'feat-1',
      'feat-2',
      'pop-high',
      'pop-low',
      'rest-new',
      'rest-old',
    ]);
  });

  it('treats a missing popularity as none, not zero', () => {
    const list = [
      summary({ id: 'zero', popularity: 0 }),
      summary({ id: 'none', popularity: null, updatedAt: '2030-01-01' }),
    ];
    // A popularity of 0 is still a tier-2 article and outranks "none".
    expect(orderPopular(list).map((a) => a.id)).toEqual(['zero', 'none']);
  });

  it('is empty-safe and honours the limit of 7', () => {
    expect(orderPopular([])).toEqual([]);
    const many = Array.from({ length: 10 }, (_, i) => summary({ id: `a${i}` }));
    expect(orderPopular(many)).toHaveLength(7);
  });
});

describe('read time, headings and dates', () => {
  it('is never less than one minute', () => {
    expect(readMinutes([])).toBe(1);
    expect(readMinutes(null)).toBe(1);
  });

  it('rounds up at 200 words per minute', () => {
    const words = (n: number) => block('normal', Array(n).fill('word').join(' '));
    expect(readMinutes([words(WORDS_PER_MINUTE)])).toBe(1);
    expect(readMinutes([words(WORDS_PER_MINUTE + 1)])).toBe(2);
  });

  it('counts callout text and ignores images without captions', () => {
    const blocks: PortableBlock[] = [
      { _type: 'supportCallout', body: [block('normal', 'Be careful here')] },
      { _type: 'image', url: 'x' },
    ];
    expect(plainText(blocks)).toBe('Be careful here');
  });

  it('gives each h2 a unique, URL-safe id, even for duplicates and accents', () => {
    const headings = headingsOf([
      block('h2', 'Set it up', 'a'),
      block('normal', 'text', 'b'),
      block('h2', 'Set it up', 'c'),
      block('h2', 'Café & Crème!', 'd'),
      block('h3', 'Not included', 'e'),
    ]);
    expect(headings.map((h) => h.id)).toEqual(['set-it-up', 'set-it-up-2', 'cafe-creme']);
    expect(headings[1].key).toBe('c');
  });

  it('formats a date independent of the time zone and leaves bad input alone', () => {
    expect(formatDate('2026-10-09')).toBe('Oct 9, 2026');
    expect(formatDate('not a date')).toBe('not a date');
  });
});

describe('search', () => {
  const articles = buildSupportData(FIXTURE_CATEGORIES, FIXTURE_ARTICLES).articles;
  const entries = buildSearchIndex(articles);

  it('tokenizes to lower-case words', () => {
    expect(tokenize('Reset  My-Password!')).toEqual(['reset', 'my', 'password']);
  });

  it('requires every term and ranks title matches above body matches', () => {
    const hits = searchEntries(entries, 'password');
    expect(hits[0].title).toBe('[Sample] Reset A Forgotten Password');
    expect(searchEntries(entries, 'password zzzz')).toEqual([]);
  });

  it('returns nothing for an empty query', () => {
    expect(searchEntries(entries, '   ')).toEqual([]);
  });
});

describe('queries select public articles only', () => {
  it('filters the article query on audience == "external"', () => {
    expect(supportArticlesQuery).toContain('audience == "external"');
    expect(supportArticlesQuery).not.toContain('"internal"');
  });

  it('never selects articles from the category query', () => {
    expect(supportCategoriesQuery).not.toContain('supportArticle');
  });
});

describe('buildSupportData', () => {
  const data = buildSupportData(FIXTURE_CATEGORIES, FIXTURE_ARTICLES);

  it('treats only audience "external" as public', () => {
    expect(isPublicArticle({ audience: 'external' })).toBe(true);
    for (const audience of ['internal', undefined, null, '', 'External', 'public']) {
      expect(isPublicArticle({ audience })).toBe(false);
    }
  });

  it('drops internal articles, even when the query returned them', () => {
    expect(data.articles.some((a) => a.id === 'a-internal')).toBe(false);
  });

  it('keeps no trace of an internal article in anything that ships to the site', () => {
    const shipped = JSON.stringify([data, buildSearchIndex(data.articles)]);
    for (const marker of INTERNAL_MARKERS) expect(shipped).not.toContain(marker);
  });

  it('does not let an internal article feature, rank or count', () => {
    expect(orderPopular(data.articles).some((a) => a.id === 'a-internal')).toBe(false);
    const account = data.categories.find((c) => c.slug === 'account');
    expect(account?.articleCount).toBe(2); // reset + change-email, not the internal one
  });

  it('drops categories that have no public articles', () => {
    const noPublic = buildSupportData(
      [{ id: 'c1', name: 'Empty', slug: 'empty', icon: 'user', order: 1 }],
      []
    );
    expect(noPublic.categories).toEqual([]);
    expect(noPublic.articles).toEqual([]);
  });

  it('orders categories by order and links articles under their category', () => {
    expect(data.categories.map((c) => c.slug)).toEqual([
      'getting-started',
      'account',
      'billing',
      'refunds',
      'products',
      'troubleshooting',
    ]);
    expect(data.articles.find((a) => a.slug === 'reset-password')?.href).toBe(
      '/support/account/reset-password/'
    );
  });

  it('resolves related articles from references, then fills from the same category, never itself', () => {
    const reset = data.articles.find((a) => a.slug === 'reset-password');
    const ids = reset?.related.map((r) => r.id) ?? [];
    expect(ids).toContain('a-email'); // referenced, in another category
    expect(ids).toContain('a-change'); // same-category fill
    expect(ids).not.toContain('a-reset');
    expect(ids).not.toContain('a-internal');
    expect(ids.length).toBeLessThanOrEqual(3);
  });

  it('ignores a related reference that points at an internal article', () => {
    const rows = [
      {
        id: 'p', audience: 'external', title: 'Public', slug: 'p', categorySlug: 'c', categoryName: 'C',
        updatedAt: '2026-01-01', related: [{ id: 'i', audience: 'internal' }],
      },
      {
        id: 'i', audience: 'internal', title: 'Internal', slug: 'i', categorySlug: 'c', categoryName: 'C',
        updatedAt: '2026-01-01',
      },
    ];
    const result = buildSupportData([{ id: 'c', name: 'C', slug: 'c', icon: 'user', order: 1 }], rows);
    expect(result.articles).toHaveLength(1);
    expect(result.articles[0].related).toEqual([]);
  });

  it('computes readMinutes from the body', () => {
    expect(data.articles.every((a) => a.readMinutes >= 1)).toBe(true);
  });
});

describe('withExportFallback', () => {
  it('keeps real params and substitutes one placeholder when there are none', () => {
    expect(withExportFallback([{ a: '1' }], { a: EXPORT_PLACEHOLDER })).toEqual([{ a: '1' }]);
    expect(withExportFallback([], { a: EXPORT_PLACEHOLDER })).toEqual([{ a: EXPORT_PLACEHOLDER }]);
  });
});

describe('related links only point at built pages', () => {
  it('skips an article whose category has no name, so no card links to a missing page', () => {
    const base = { updatedAt: '2026-01-01', audience: 'external' };
    const result = buildSupportData(
      [
        { id: 'c1', name: 'Good', slug: 'good', icon: 'user', order: 1 },
        { id: 'c2', slug: 'nameless', icon: 'user', order: 2 },
      ],
      [
        { ...base, id: 'a', title: 'A', slug: 'a', categorySlug: 'good', categoryName: 'Good', related: [{ id: 'b', audience: 'external' }] },
        { ...base, id: 'b', title: 'B', slug: 'b', categorySlug: 'nameless', categoryName: '' },
      ]
    );
    expect(result.articles.map((a) => a.id)).toEqual(['a']);
    expect(result.articles[0].related).toEqual([]);
  });
});
