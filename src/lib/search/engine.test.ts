/**
 * Search engine: ranking, filters, snippets and speed.
 *
 * Fixture documents isolate each ranking rule; the last block runs against
 * the real fluxline.pro index (see buildIndex.test.ts for why the Markdown
 * renderer modules are stubbed).
 */
import { buildFluxlineDocuments } from './buildIndex';
import {
  DEFAULT_LIMIT,
  SNIPPET_LENGTH,
  search as engineSearch,
  type SearchOptions,
  type SearchHit,
} from './engine';
import { foldText, stem } from './normalize';
import type { SearchDocument } from './types';

jest.mock('@sanity/client', () => ({
  createClient: jest.fn(() => ({ fetch: jest.fn().mockResolvedValue([]) })),
}));
jest.mock('react-markdown', () => ({ __esModule: true, default: () => null }));
jest.mock('remark-gfm', () => ({ __esModule: true, default: () => null }));
jest.mock('react-syntax-highlighter', () => ({ Prism: () => null }));
jest.mock('react-syntax-highlighter/dist/esm/styles/prism', () => ({
  vscDarkPlus: {},
  vs: {},
}));

/** Most rules here are about type-ahead behaviour, so prefix matching is on by default. */
const search = (
  documents: SearchDocument[],
  query: string,
  options: SearchOptions = {}
) => engineSearch(documents, query, { prefix: true, ...options });

let counter = 0;

/** A minimal valid document; override what the test is about. */
function doc(overrides: Partial<SearchDocument> = {}): SearchDocument {
  counter += 1;
  return {
    id: `fluxline:page:doc-${counter}`,
    site: 'fluxline',
    type: 'page',
    title: `Untitled ${counter}`,
    path: `/doc-${counter}/`,
    excerpt: '',
    headings: [],
    body: '',
    tags: [],
    audience: 'public',
    source: { system: 'markdown', ref: `doc-${counter}.md` },
    contentHash: 'a'.repeat(64),
    ...overrides,
  };
}

const ids = (hits: SearchHit[]) => hits.map((h) => h.doc.id);
const highlighted = (text: string, ranges: Array<[number, number]>) =>
  ranges.map(([start, end]) => text.slice(start, end));

describe('queries that match nothing', () => {
  const docs = [doc({ title: 'Brand design', body: 'Logos and identity.' })];

  it.each(['', '   ', 'the and of', 'zzzz'])('%j returns no hits', (query) => {
    expect(search(docs, query)).toEqual({
      hits: [],
      total: 0,
      facets: { site: {}, type: {} },
    });
  });

  it('returns no hits from an empty document list', () => {
    expect(search([], 'anything').total).toBe(0);
  });
});

describe('ranking', () => {
  it('weights the title above the body', () => {
    const inTitle = doc({
      id: 'fluxline:page:in-title',
      title: 'Azure architecture',
    });
    const inBody = doc({
      id: 'fluxline:page:in-body',
      body: 'We also use azure for hosting.',
    });
    expect(ids(search([inBody, inTitle], 'azure ').hits)).toEqual([
      'fluxline:page:in-title',
      'fluxline:page:in-body',
    ]);
  });

  it('ranks documents matching more of the query higher (coverage)', () => {
    const both = doc({
      id: 'fluxline:page:both',
      body: 'Brand identity and brand design.',
    });
    const one = doc({
      id: 'fluxline:page:one',
      body: 'Brand brand brand brand brand.',
    });
    expect(ids(search([one, both], 'brand design ').hits)[0]).toBe(
      'fluxline:page:both'
    );
  });

  it('boosts an exact phrase over the same words scattered', () => {
    const phrase = doc({
      id: 'fluxline:page:phrase',
      body: 'Keep the window of choice wide. Other words pad this sentence out.',
    });
    const scattered = doc({
      id: 'fluxline:page:scattered',
      body: 'Keep the choice wide. Other words pad this window sentence out.',
    });
    expect(ids(search([scattered, phrase], 'window of choice').hits)[0]).toBe(
      'fluxline:page:phrase'
    );
  });

  it('matches the word being typed as a prefix, below an exact word', () => {
    const exact = doc({
      id: 'fluxline:page:exact',
      body: 'Accessib is a made-up word here.',
    });
    const prefix = doc({
      id: 'fluxline:page:prefix',
      body: 'Accessibility for every reader.',
    });
    const results = search([prefix, exact], 'accessib');
    expect(ids(results.hits)).toEqual([
      'fluxline:page:exact',
      'fluxline:page:prefix',
    ]);
  });

  it('never expands a prefix unless the caller says the user is typing', () => {
    const docs = [doc({ body: 'Artificial intelligence articles.' })];
    expect(engineSearch(docs, 'art').total).toBe(0);
    expect(engineSearch(docs, 'art', { prefix: false }).total).toBe(0);
    expect(engineSearch(docs, 'art', { prefix: true }).total).toBe(1);
  });

  it('searches the category with the tags', () => {
    const docs = [doc({ id: 'fluxline:page:cat', category: 'Wellness' })];
    expect(ids(search(docs, 'wellness ').hits)).toEqual(['fluxline:page:cat']);
  });

  it('stops prefix matching once the word is finished (trailing space)', () => {
    const docs = [doc({ body: 'Accessibility for every reader.' })];
    expect(search(docs, 'accessib').total).toBe(1);
    expect(search(docs, 'accessib ').total).toBe(0);
  });

  it('matches a fully typed word through its stem and through prefixes', () => {
    const docs = [
      doc({ id: 'fluxline:page:models', body: 'Three models.' }),
      doc({ id: 'fluxline:page:modeling', body: 'Modeling work.' }),
    ];
    expect(ids(search(docs, 'model').hits).sort()).toEqual([
      'fluxline:page:modeling',
      'fluxline:page:models',
    ]);
  });

  it('ignores diacritics', () => {
    const docs = [doc({ body: 'Resonance is alignment.' })];
    expect(search(docs, 'résonance').total).toBe(1);
  });

  it('breaks score ties by newest first, then by title', () => {
    const body = 'Identical text about gravity.';
    const older = doc({
      id: 'fluxline:page:older',
      title: 'A',
      body,
      publishedAt: '2024-01-01',
    });
    const newer = doc({
      id: 'fluxline:page:newer',
      title: 'A',
      body,
      publishedAt: '2026-01-01',
    });
    const undated = doc({ id: 'fluxline:page:undated', title: 'A', body });
    const invalid = doc({
      id: 'fluxline:page:invalid',
      title: 'A',
      body,
      publishedAt: 'nope',
    });
    const titleB = doc({
      id: 'fluxline:page:b',
      title: 'B',
      body,
      publishedAt: '2024-01-01',
    });
    expect(
      ids(search([undated, titleB, older, invalid, newer], 'gravity ').hits)
    ).toEqual([
      'fluxline:page:newer',
      'fluxline:page:older',
      'fluxline:page:b',
      'fluxline:page:undated',
      'fluxline:page:invalid',
    ]);
  });

  it('searches tags and headings too', () => {
    const docs = [
      doc({ id: 'fluxline:page:tagged', tags: ['Somatic Discipline'] }),
      doc({ id: 'fluxline:page:headed', headings: ['Somatic Cues'] }),
    ];
    expect(ids(search(docs, 'somatic ').hits).sort()).toEqual([
      'fluxline:page:headed',
      'fluxline:page:tagged',
    ]);
  });
});

describe('filters, facets and limits', () => {
  const docs = [
    doc({ id: 'fluxline:blog-post:a', type: 'blog-post', body: 'resonance' }),
    doc({ id: 'fluxline:page:b', type: 'page', body: 'resonance' }),
    doc({
      id: 'store:product:c',
      site: 'store',
      type: 'product',
      body: 'resonance',
    }),
    doc({ id: 'cms:lesson:d', site: 'cms', type: 'lesson', body: 'resonance' }),
    doc({ id: 'cms:course:e', site: 'cms', type: 'course', body: 'unrelated' }),
  ];

  it('filters by site and by type', () => {
    expect(ids(search(docs, 'resonance', { site: 'cms' }).hits)).toEqual([
      'cms:lesson:d',
    ]);
    expect(ids(search(docs, 'resonance', { type: 'blog-post' }).hits)).toEqual([
      'fluxline:blog-post:a',
    ]);
    expect(
      search(docs, 'resonance', { site: 'store', type: 'blog-post' }).total
    ).toBe(0);
  });

  it('counts site facets under the type filter, and type facets under the site filter', () => {
    expect(search(docs, 'resonance').facets).toEqual({
      site: { fluxline: 2, store: 1, cms: 1 },
      type: { 'blog-post': 1, page: 1, product: 1, lesson: 1 },
    });
    expect(
      search(docs, 'resonance', { site: 'fluxline', type: 'blog-post' }).facets
    ).toEqual({
      site: { fluxline: 1 },
      type: { 'blog-post': 1, page: 1 },
    });
  });

  it('limits hits but reports the full total', () => {
    const results = search(docs, 'resonance', { limit: 2 });
    expect(results.hits).toHaveLength(2);
    expect(results.total).toBe(4);
  });

  it(`returns at most ${DEFAULT_LIMIT} hits by default`, () => {
    const many = Array.from({ length: DEFAULT_LIMIT + 5 }, () =>
      doc({ body: 'gravity' })
    );
    const results = search(many, 'gravity');
    expect(results.hits).toHaveLength(DEFAULT_LIMIT);
    expect(results.total).toBe(DEFAULT_LIMIT + 5);
  });
});

describe('snippets and highlights', () => {
  const filler = (n: number) =>
    Array.from({ length: n }, (_, i) => `filler${i}`).join(' ');

  it('returns a short body whole, with highlight ranges on the matched words', () => {
    const d = doc({
      title: 'The DRIVE Model',
      body: 'The DRIVE Model has six stages.',
    });
    const [hit] = search([d], 'drive model').hits;
    expect(hit.snippet.text).toBe('The DRIVE Model has six stages.');
    expect(highlighted(hit.snippet.text, hit.snippet.highlights)).toEqual([
      'DRIVE',
      'Model',
    ]);
    expect(highlighted(d.title, hit.titleHighlights)).toEqual([
      'DRIVE',
      'Model',
    ]);
  });

  it('cuts a window around the matches in a long body, marking cuts with …', () => {
    const body = `${filler(60)} the Window of Choice widens with presence ${filler(60)}`;
    const [hit] = search([doc({ body })], 'window choice').hits;
    const { text, highlights } = hit.snippet;

    expect(text.startsWith('…')).toBe(true);
    expect(text.endsWith('…')).toBe(true);
    expect(text.length).toBeLessThanOrEqual(SNIPPET_LENGTH + 2);
    expect(highlighted(text, highlights)).toEqual(['Window', 'Choice']);
  });

  it('has no leading … when the match is at the start, and no trailing … at the end', () => {
    const start = search(
      [doc({ body: `Gravity first. ${filler(60)}` })],
      'gravity'
    ).hits[0];
    expect(start.snippet.text.startsWith('Gravity')).toBe(true);
    expect(start.snippet.text.endsWith('…')).toBe(true);

    const end = search(
      [doc({ body: `${filler(60)} ends with gravity` })],
      'gravity'
    ).hits[0];
    expect(end.snippet.text.startsWith('…')).toBe(true);
    expect(end.snippet.text.endsWith('gravity')).toBe(true);
  });

  it('prefers the window covering the most distinct query words', () => {
    const body = `alpha ${filler(40)} alpha beta together ${filler(40)}`;
    const [hit] = search([doc({ body })], 'alpha beta').hits;
    expect(highlighted(hit.snippet.text, hit.snippet.highlights)).toEqual([
      'alpha',
      'beta',
    ]);
  });

  it('highlights words matched as a prefix', () => {
    const [hit] = search(
      [doc({ body: 'Accessibility matters.' })],
      'access'
    ).hits;
    expect(highlighted(hit.snippet.text, hit.snippet.highlights)).toEqual([
      'Accessibility',
    ]);
  });

  it('falls back to the excerpt when only the excerpt matches', () => {
    const d = doc({
      excerpt: 'A note on gravity.',
      body: 'Nothing relevant here.',
    });
    const [hit] = search([d], 'gravity').hits;
    expect(hit.snippet.text).toBe('A note on gravity.');
    expect(highlighted(hit.snippet.text, hit.snippet.highlights)).toEqual([
      'gravity',
    ]);
  });

  it('uses the start of the excerpt (or body) when only tags or the title match', () => {
    const short = doc({ tags: ['gravity'], excerpt: 'Short excerpt.' });
    expect(search([short], 'gravity').hits[0].snippet).toEqual({
      text: 'Short excerpt.',
      highlights: [],
    });

    const long = doc({ title: 'Gravity', body: filler(80) });
    const { snippet } = search([long], 'gravity').hits[0];
    expect(snippet.highlights).toEqual([]);
    expect(snippet.text.endsWith('…')).toBe(true);
    expect(snippet.text.length).toBeLessThanOrEqual(SNIPPET_LENGTH);
  });

  it('hard-cuts a lead snippet that has no usable word boundary', () => {
    const [hit] = search(
      [doc({ title: 'Gravity', body: 'x'.repeat(400) })],
      'gravity'
    ).hits;
    expect(hit.snippet.text).toBe(`${'x'.repeat(SNIPPET_LENGTH - 1)}…`);
  });
});

describe('memoization', () => {
  it('reuses the prepared index for the same array and rebuilds for a new one', () => {
    const d = doc({ body: 'original words' });
    const docs = [d];
    expect(search(docs, 'original').total).toBe(1);

    // Same array: the prepared index is cached, so the edit is not seen.
    d.body = 'replaced words';
    expect(search(docs, 'original').total).toBe(1);

    // New array: prepared afresh.
    expect(search([d], 'original').total).toBe(0);
    expect(search([d], 'replaced').total).toBe(1);
  });
});

describe('the real Fluxline.pro index', () => {
  let docs: SearchDocument[];

  beforeAll(async () => {
    docs = await buildFluxlineDocuments();
  });

  it('ranks the DRIVE model assessment in the top 3 for "DRIVE model"', () => {
    expect(ids(search(docs, 'DRIVE model', { limit: 3 }).hits)).toContain(
      'fluxline:blog-post:drive-model-assessment'
    );
  });

  it('finds the accessibility guide from the prefix "accessib"', () => {
    expect(ids(search(docs, 'accessib', { limit: 3 }).hits)).toContain(
      'fluxline:blog-post:building-accessible-web-applications'
    );
  });

  it('ranks the Window of Choice concept first for its name', () => {
    expect(search(docs, 'window of choice').hits[0].doc.path).toBe(
      '/resonance-core-framework/#window-of-choice'
    );
  });

  it('treats "résonance" exactly like "resonance"', () => {
    expect(ids(search(docs, 'résonance').hits)).toEqual(
      ids(search(docs, 'resonance').hits)
    );
  });

  it('only highlights words that match the query, inside the returned text', () => {
    for (const query of [
      'design system',
      'azure',
      'coaching',
      'identity coh',
    ]) {
      for (const hit of search(docs, query).hits) {
        for (const [text, ranges] of [
          [hit.snippet.text, hit.snippet.highlights],
          [hit.doc.title, hit.titleHighlights],
        ] as const) {
          for (const [start, end] of ranges) {
            expect(start).toBeGreaterThanOrEqual(0);
            expect(end).toBeLessThanOrEqual(text.length);
            // Compare stems: "identities" is a correct match for "identity".
            const word = stem(foldText(text.slice(start, end)));
            expect(
              ['design', 'system', 'azure', 'coach', 'identity', 'coh'].some(
                (q) => word.startsWith(q)
              )
            ).toBe(true);
          }
        }
      }
    }
  });

  it('answers a query in under 10 ms once prepared', () => {
    const queries = [
      'drive',
      'design sys',
      'privacy policy',
      'résonance',
      'r',
      'window of choice',
    ];
    search(docs, 'warm up');
    const times: number[] = [];
    for (let i = 0; i < 60; i += 1) {
      const start = performance.now();
      search(docs, queries[i % queries.length]);
      times.push(performance.now() - start);
    }
    times.sort((a, b) => a - b);
    expect(times[Math.floor(times.length / 2)]).toBeLessThan(10);
  });
});
