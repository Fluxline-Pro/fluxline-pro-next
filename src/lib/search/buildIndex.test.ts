/**
 * Search index builder: fluxline.pro content, Support articles, the
 * contract v2 file and the merged index.
 *
 * Runs against the REAL repo content so regressions in loaders, content, or
 * the page registry surface here. The page registry imports page `metadata`,
 * which pulls client components into Jest; their ESM-only Markdown
 * dependencies are stubbed the same way UnifiedContentDetail.test.tsx does.
 */
import fs from 'fs';
import path from 'path';

import { SERVICE_CATEGORIES } from '@/app/services/constants';
import { getAllScrolls } from '@/app/services/scrolls/scrollsData';
import { RCF_CONCEPTS } from '@/lib/resonanceCore';

import { resetSupportDataCache } from '@/lib/support/data';

import {
  buildFluxlineDocuments,
  buildFluxlineIndex,
  buildMergedIndex,
  getSupportDocuments,
  toSearchDocument,
  type RawDocument,
} from './buildIndex';
import { SEARCH_BODY_MAX, SEARCH_EXCERPT_MAX } from './contract/types';
import { validateSearchIndexFile } from './contract/validate';
import { CMS_MOCK_INDEX } from './mocks/cms';
import { STORE_MOCK_INDEX } from './mocks/store';
import { TRI_MOCK_INDEX } from './mocks/tri';
import { metaTitle } from './pageRegistry';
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

const PUBLIC = path.join(process.cwd(), 'public');

/** Independent of the loaders: every `<section>/posts/<slug>/markdown/<file>.md`. */
function markdownSlugsOnDisk(section: string, file: string): string[] {
  const postsDir = path.join(PUBLIC, section, 'posts');
  return fs
    .readdirSync(postsDir)
    .filter((slug) =>
      fs.existsSync(path.join(postsDir, slug, 'markdown', file))
    );
}

const MARKDOWN_SOURCES = [
  { section: 'blog', file: 'post.md', type: 'blog-post', route: 'blog' },
  {
    section: 'portfolio',
    file: 'post.md',
    type: 'portfolio',
    route: 'portfolio',
  },
  {
    section: 'case-studies',
    file: 'post.md',
    type: 'case-study',
    route: 'case-studies',
  },
  {
    section: 'press-release',
    file: 'release.md',
    type: 'press-release',
    route: 'press-release',
  },
  { section: 'books', file: 'book.md', type: 'book', route: 'books' },
] as const;

let documents: SearchDocument[];
const byId = (id: string) => documents.find((d) => d.id === id);

beforeAll(async () => {
  documents = await buildFluxlineDocuments();
});

describe('contract', () => {
  it('every document satisfies contract v2', () => {
    expect(documents.length).toBeGreaterThan(0);
    const file = {
      contractVersion: 2,
      site: 'fluxline',
      environment: 'prod',
      generatedAt: '2026-12-10T12:00:00Z',
      documents,
    };
    expect(
      validateSearchIndexFile(file, { targetEnvironment: 'prod' }).errors
    ).toEqual([]);
    for (const doc of documents) {
      expect(doc.audience).toBe('public');
      expect(doc.mock).toBeUndefined();
    }
  });

  it('text fields contain no Markdown or HTML syntax', () => {
    for (const doc of documents) {
      for (const text of [doc.body, doc.excerpt, doc.title, ...doc.headings]) {
        expect(text).not.toMatch(/<\/?[a-zA-Z][^>\s]*>/); // HTML tags
        expect(text).not.toMatch(/\]\(/); // Markdown links
        expect(text).not.toMatch(/(^|\s)#{1,6}\s/); // heading markers
        expect(text).not.toMatch(/\*\*|`/); // bold / code markers
      }
    }
  });
});

describe('Markdown content', () => {
  it.each(MARKDOWN_SOURCES)(
    'indexes every $section document on disk at /$route/<slug>/',
    ({ section, file, type, route }) => {
      const slugs = markdownSlugsOnDisk(section, file);
      expect(slugs.length).toBeGreaterThan(0);
      for (const slug of slugs) {
        const doc = byId(`fluxline:${type}:${slug}`);
        expect(doc).toBeDefined();
        expect(doc?.path).toBe(`/${route}/${slug}/`);
        expect(doc?.body.length).toBeGreaterThan(0);
        expect(doc?.source).toEqual({
          system: 'markdown',
          ref: `public/${section}/posts/${slug}/markdown/${file}`,
        });
      }
      expect(documents.filter((d) => d.type === type)).toHaveLength(
        slugs.length
      );
    }
  );

  it('excludes legacy content/portfolio/*.mdx files', () => {
    const legacyDir = path.join(process.cwd(), 'content', 'portfolio');
    const legacy = fs.existsSync(legacyDir)
      ? fs.readdirSync(legacyDir).map((f) => f.replace(/\.mdx?$/, ''))
      : [];
    for (const slug of legacy) {
      expect(byId(`fluxline:portfolio:${slug}`)).toBeUndefined();
    }
  });

  it('never indexes stray Markdown such as images/PLACEHOLDER.md', () => {
    expect(documents.some((d) => /placeholder/i.test(d.id))).toBe(false);
    expect(documents.some((d) => d.path.includes('/images/'))).toBe(false);
  });
});

describe('site pages', () => {
  it.each([
    '/',
    '/contact/',
    '/content/',
    '/services/',
    '/services/scrolls/',
    '/resonance-core-framework/',
    '/cue-cards/',
    '/books/',
    '/legal/',
    '/legal/terms/',
    '/legal/privacy-policy/',
    '/legal/preorder-terms/',
    '/legal/responsible-ai-usage/',
    '/legal/stewardship-charter/',
    '/legal/personal-training-waiver/',
    '/legal/articles-of-conversion/',
    '/legal/glossary/',
    '/resonance-core-framework/glossary/',
    '/legal/glossary/technical-terms/',
  ])('indexes %s', (pagePath) => {
    const doc = documents.find((d) => d.type === 'page' && d.path === pagePath);
    expect(doc).toBeDefined();
    expect(doc?.title).not.toBe('');
  });

  it('indexes every service detail page with its FAQs', () => {
    for (const service of SERVICE_CATEGORIES) {
      const doc = documents.find((d) => d.path === `${service.path}/`);
      expect(doc).toBeDefined();
      expect(doc?.title).toBe(service.title);
      for (const faq of service.faqs ?? []) {
        expect(doc?.headings).toContain(faq.question);
      }
    }
  });

  it('indexes every scroll detail page', () => {
    for (const scroll of getAllScrolls()) {
      expect(
        documents.some((d) => d.path === `/services/scrolls/${scroll.id}/`)
      ).toBe(true);
    }
  });

  it('indexes each Resonance Core Framework concept at its page anchor', () => {
    for (const concept of RCF_CONCEPTS) {
      const doc = documents.find(
        (d) => d.path === `/resonance-core-framework/#${concept.id}`
      );
      expect(doc?.title).toBe(concept.name);
      expect(doc?.excerpt).toBe(concept.summary);
    }
  });

  it('indexes Markdown-backed legal pages with their headings and body', () => {
    const privacy = documents.find((d) => d.path === '/legal/privacy-policy/');
    expect(privacy?.headings.length).toBeGreaterThan(0);
    expect(privacy?.body.length).toBeGreaterThan(0);
  });

  it('excludes the legal archive, /unsubscribe and /_testimonials', () => {
    for (const doc of documents) {
      expect(doc.path).not.toMatch(/archive|unsubscribe|testimonials/);
    }
  });

  it('strips the brand suffix from page titles', () => {
    for (const doc of documents.filter((d) => d.type === 'page')) {
      expect(doc.title).not.toMatch(/\|\s*Fluxline/);
    }
  });
});

describe('body cap', () => {
  it('caps long bodies at the limit on a word boundary', () => {
    const long = documents.filter((d) => d.body.length > SEARCH_BODY_MAX * 0.9);
    expect(long.length).toBeGreaterThan(0);
    for (const doc of long) {
      expect(doc.body.length).toBeLessThanOrEqual(SEARCH_BODY_MAX);
      expect(doc.body).not.toMatch(/\s$/);
    }
  });
});

describe('buildFluxlineIndex', () => {
  const now = new Date('2026-12-01T12:00:00.000Z');

  it('wraps the documents as a contract v2 file for dev and test', async () => {
    const index = await buildFluxlineIndex({ now, environment: 'test' });
    expect(index).toMatchObject({
      contractVersion: 2,
      site: 'fluxline',
      environment: 'test',
      generatedAt: '2026-12-01T12:00:00.000Z',
    });
    expect(index.documents).toHaveLength(documents.length);
  });

  it('has the real documents in PROD, where the search flag is on', async () => {
    const index = await buildFluxlineIndex({ now, environment: 'prod' });
    expect(index).toMatchObject({ site: 'fluxline', environment: 'prod' });
    expect(index.documents).toHaveLength(documents.length);
    expect(index.documents.some((doc) => doc.mock)).toBe(false);
  });
});

describe('buildMergedIndex', () => {
  const now = new Date('2026-12-01T12:00:00.000Z');

  const warn = jest.fn();
  beforeEach(() => warn.mockClear());

  it('merges the sample fixtures in a dev build', async () => {
    const merged = await buildMergedIndex({ now, environment: 'dev', warn });
    expect(merged.sites).toEqual([
      'fluxline',
      'store',
      'cms',
      'terencewaters',
      'tri',
    ]);
    const siblings = merged.documents.filter((doc) => doc.site !== 'fluxline');
    expect(siblings.length).toBeGreaterThan(0);
    expect(siblings.every((doc) => doc.mock)).toBe(true);
    expect(
      merged.documents.filter((doc) => doc.site === 'fluxline')
    ).toHaveLength(documents.length);
    const ids = merged.documents.map((doc) => doc.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a test build with no sibling files has fluxline.pro documents only, and never uses fixtures', async () => {
    const merged = await buildMergedIndex({
      now,
      environment: 'test',
      siblingIndexes: [],
      warn,
    });
    expect(merged.sites).toEqual(['fluxline']);
    expect(
      merged.documents.some((doc) => doc.mock && doc.site !== 'fluxline')
    ).toBe(false);
  });

  it('merges valid sibling files and leaves out a duplicate-id file with a warning', async () => {
    const store = { ...STORE_MOCK_INDEX, environment: 'test' as const };
    const dupe = {
      ...CMS_MOCK_INDEX,
      environment: 'test' as const,
      documents: [
        { ...CMS_MOCK_INDEX.documents[0], id: store.documents[0].id },
      ],
    };
    const merged = await buildMergedIndex({
      now,
      environment: 'test',
      siblingIndexes: [store, dupe],
      warn,
    });
    expect(merged.sites).toEqual(['fluxline', 'store']);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('cms'));
  });

  it('leaves out an invalid sibling file', async () => {
    const merged = await buildMergedIndex({
      now,
      environment: 'test',
      siblingIndexes: [
        {
          ...TRI_MOCK_INDEX,
          environment: 'test' as const,
          contractVersion: 9,
        } as never,
      ],
      warn,
    });
    expect(merged.sites).toEqual(['fluxline']);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('a PROD build with no sibling files has fluxline.pro documents only, and never uses fixtures', async () => {
    const merged = await buildMergedIndex({
      now,
      environment: 'prod',
      siblingIndexes: [],
      warn,
    });
    expect(merged.environment).toBe('prod');
    expect(merged.sites).toEqual(['fluxline']);
    expect(merged.documents).toHaveLength(documents.length);
    expect(merged.documents.some((doc) => doc.mock)).toBe(false);
  });

  it('a PROD build leaves out a sibling file that carries mock documents', async () => {
    const merged = await buildMergedIndex({
      now,
      environment: 'prod',
      siblingIndexes: [{ ...STORE_MOCK_INDEX, environment: 'prod' as const }],
      warn,
    });
    expect(merged.sites).toEqual(['fluxline']);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('store'));
  });
});

describe('Support articles', () => {
  const env = process.env;

  afterEach(() => {
    process.env = env;
    resetSupportDataCache();
  });

  it('indexes the published articles as support-article records, flagged as mock when they are fixtures', async () => {
    process.env = {
      ...env,
      SUPPORT_USE_FIXTURES: '1',
      NEXT_PUBLIC_ENVIRONMENT: 'test',
    };
    resetSupportDataCache();
    const support = await getSupportDocuments();
    expect(support.length).toBeGreaterThan(0);
    for (const doc of support) {
      expect(doc.type).toBe('support-article');
      expect(doc.path).toMatch(/^\/support\/[a-z0-9-]+\/[a-z0-9-]+\/$/);
      expect(doc.source.system).toBe('sanity');
      expect(doc.mock).toBe(true);
    }
    // Internal-only articles never reach the index.
    expect(support.some((doc) => /internal/i.test(doc.title))).toBe(false);
    const reset = support.find(
      (doc) => doc.id === 'fluxline:support-article:reset-password'
    );
    expect(reset?.category).toBe('Account and Sign-In');
    expect(reset?.body.length).toBeGreaterThan(0);
  });

  it('is empty when Sanity is not configured and fixtures are off', async () => {
    process.env = { ...env, SUPPORT_USE_FIXTURES: '', SANITY_PROJECT_ID: '' };
    resetSupportDataCache();
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await getSupportDocuments()).toEqual([]);
    warn.mockRestore();
  });
});

describe('toSearchDocument', () => {
  const base: RawDocument = {
    type: 'blog-post',
    slug: 'sample-post',
    path: '/blog/sample-post/',
    title: '  Sample\n Post ',
    excerpt: 'An **important** excerpt.',
    body: '## Heading\n\nBody with a [link](/x/).',
    source: {
      system: 'markdown',
      ref: 'public/blog/posts/sample-post/markdown/post.md',
    },
  };

  it('normalizes text fields and builds the id', () => {
    const doc = toSearchDocument(base);
    expect(doc).toMatchObject({
      id: 'fluxline:blog-post:sample-post',
      site: 'fluxline',
      title: 'Sample Post',
      excerpt: 'An important excerpt.',
      body: 'Heading Body with a link.',
      audience: 'public',
    });
    expect(doc.contentHash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('hashes the full source, so text past the body cap still changes the hash', () => {
    const long = 'word '.repeat(SEARCH_BODY_MAX);
    const a = toSearchDocument({ ...base, body: `${long} ending one` });
    const b = toSearchDocument({ ...base, body: `${long} ending two` });
    expect(a.body).toBe(b.body);
    expect(a.contentHash).not.toBe(b.contentHash);
  });

  it('de-duplicates tags and headings case-insensitively', () => {
    const doc = toSearchDocument({
      ...base,
      tags: ['React', 'react', ' ', 'Azure'],
      headings: ['One', 'one', 'Two'],
    });
    expect(doc.tags).toEqual(['React', 'Azure']);
    expect(doc.headings).toEqual(['One', 'Two']);
  });

  it('formats dates as YYYY-MM-DD and drops invalid ones', () => {
    expect(
      toSearchDocument({ ...base, publishedAt: new Date('2026-01-07') })
        .publishedAt
    ).toBe('2026-01-07');
    expect(
      toSearchDocument({ ...base, updatedAt: '2025-12-16' }).updatedAt
    ).toBe('2025-12-16');
    expect(
      toSearchDocument({ ...base, publishedAt: new Date('not a date') })
        .publishedAt
    ).toBeUndefined();
  });

  it('omits empty optional fields', () => {
    const doc = toSearchDocument(base);
    expect(doc).not.toHaveProperty('category');
    expect(doc).not.toHaveProperty('publishedAt');
    expect(doc).not.toHaveProperty('updatedAt');
    expect(doc).not.toHaveProperty('mock');
  });

  it('caps the excerpt', () => {
    const doc = toSearchDocument({
      ...base,
      excerpt: 'x '.repeat(SEARCH_EXCERPT_MAX),
    });
    expect(doc.excerpt.length).toBeLessThanOrEqual(SEARCH_EXCERPT_MAX);
  });
});

describe('metaTitle', () => {
  it('reads plain, absolute and default titles, stripping the brand suffix', () => {
    expect(metaTitle({ title: 'Content' })).toBe('Content');
    expect(
      metaTitle({ title: { absolute: 'Services | Fluxline Resonance Group' } })
    ).toBe('Services');
    expect(metaTitle({ title: { default: 'Home', template: '%s' } })).toBe(
      'Home'
    );
    expect(metaTitle({})).toBe('');
  });

  it('leaves titles that merely mention Fluxline alone', () => {
    expect(
      metaTitle({ title: 'Fluxline Pro - Modern Business Platform' })
    ).toBe('Fluxline Pro - Modern Business Platform');
  });
});
