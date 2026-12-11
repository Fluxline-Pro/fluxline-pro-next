import cmsFixture from './fixtures/cms.dev.json';
import fluxlineFixture from './fixtures/fluxline.test.json';
import storeFixture from './fixtures/store.dev.json';
import terencewatersFixture from './fixtures/terencewaters.dev.json';
import triFixture from './fixtures/tri.dev.json';
import {
  SEARCH_BODY_MAX,
  SEARCH_EXCERPT_MAX,
  type SearchDocument,
  type SearchIndexFile,
} from './types';
import {
  assertValidSearchIndexFile,
  formatSearchContractErrors,
  isContractDate,
  isContractPath,
  validateSearchIndexFile,
} from './validate';

const FIXTURES = {
  fluxline: fluxlineFixture,
  store: storeFixture,
  cms: cmsFixture,
  terencewaters: terencewatersFixture,
  tri: triFixture,
};

const HASH = 'a'.repeat(64);

function doc(overrides: Partial<SearchDocument> = {}): SearchDocument {
  return {
    id: 'fluxline:blog-post:hello-world',
    site: 'fluxline',
    type: 'blog-post',
    title: 'Hello World',
    path: '/blog/hello-world/',
    excerpt: 'An excerpt.',
    headings: ['Intro'],
    body: 'Body text.',
    tags: ['Tag'],
    audience: 'public',
    source: {
      system: 'markdown',
      ref: 'public/blog/posts/hello-world/markdown/post.md',
    },
    contentHash: HASH,
    ...overrides,
  };
}

function file(
  documents: unknown[] = [doc()],
  overrides: Partial<Record<keyof SearchIndexFile, unknown>> = {}
) {
  return {
    contractVersion: 2,
    site: 'fluxline',
    environment: 'test',
    generatedAt: '2026-12-10T12:00:00Z',
    documents,
    ...overrides,
  };
}

/** Error paths of a validation run, for compact assertions. */
function errorPaths(
  input: unknown,
  targetEnvironment: 'dev' | 'test' | 'prod' = 'test'
) {
  return validateSearchIndexFile(input, { targetEnvironment }).errors.map(
    (e) => e.path
  );
}

describe('validateSearchIndexFile', () => {
  it.each(Object.entries(FIXTURES))(
    'accepts the %s fixture',
    (_site, fixture) => {
      expect(
        validateSearchIndexFile(fixture, { targetEnvironment: 'test' })
      ).toEqual({
        valid: true,
        errors: [],
      });
    }
  );

  it('accepts a minimal valid file', () => {
    expect(
      validateSearchIndexFile(file(), { targetEnvironment: 'test' }).valid
    ).toBe(true);
  });

  it('accepts a prod file with no mocks for a PROD build', () => {
    expect(errorPaths(file([doc()], { environment: 'prod' }), 'prod')).toEqual(
      []
    );
  });

  describe('mock documents', () => {
    it('rejects a mock document when the consuming build is PROD', () => {
      const input = file([doc({ mock: true })], { environment: 'dev' });
      expect(errorPaths(input, 'prod')).toEqual(['documents[0].mock']);
    });

    it('rejects a mock document in a file whose own environment is prod', () => {
      const input = file([doc({ mock: true })], { environment: 'prod' });
      expect(errorPaths(input)).toEqual(['documents[0].mock']);
    });

    it('accepts a mock document in dev and test', () => {
      expect(errorPaths(file([doc({ mock: true })]), 'test')).toEqual([]);
      expect(
        errorPaths(file([doc({ mock: true })], { environment: 'dev' }), 'dev')
      ).toEqual([]);
    });

    it('rejects mock: false', () => {
      const input = file([{ ...doc(), mock: false }]);
      expect(errorPaths(input)).toEqual(['documents[0].mock']);
    });

    it('rejects the sibling fixtures for a PROD build', () => {
      expect(
        validateSearchIndexFile(storeFixture, { targetEnvironment: 'prod' })
          .valid
      ).toBe(false);
    });
  });

  describe('members records', () => {
    it('rejects a non-empty body on a members record', () => {
      const input = file([
        doc({ audience: 'members', body: 'Leaked lesson text' }),
      ]);
      expect(errorPaths(input)).toEqual(['documents[0].body']);
    });

    it('accepts a members record with an empty body', () => {
      expect(
        errorPaths(file([doc({ audience: 'members', body: '' })]))
      ).toEqual([]);
    });

    it('rejects an unknown audience', () => {
      const input = file([{ ...doc(), audience: 'gated' }]);
      expect(errorPaths(input)).toEqual(['documents[0].audience']);
    });
  });

  describe('contentHash', () => {
    it('rejects a missing contentHash', () => {
      const missing: Partial<SearchDocument> = doc();
      delete missing.contentHash;
      expect(errorPaths(file([missing]))).toEqual(['documents[0].contentHash']);
    });

    it.each([
      ['too short', 'abc123'],
      ['uppercase hex', 'A'.repeat(64)],
      ['prefixed', `sha256:${HASH}`],
      ['not a string', 42],
    ])('rejects a malformed contentHash (%s)', (_label, value) => {
      const input = file([{ ...doc(), contentHash: value }]);
      expect(errorPaths(input)).toEqual(['documents[0].contentHash']);
    });
  });

  describe('site and id', () => {
    it('rejects an unknown site on a document', () => {
      const input = file([
        { ...doc(), site: 'example', id: 'example:blog-post:hello-world' },
      ]);
      expect(errorPaths(input)).toContain('documents[0].site');
    });

    it('rejects an unknown site on the file', () => {
      expect(errorPaths(file([], { site: 'example' }))).toEqual(['site']);
    });

    it("rejects a document whose site differs from the file's", () => {
      const input = file([
        doc({ site: 'tri', id: 'tri:blog-post:hello-world', path: '/x/' }),
      ]);
      expect(errorPaths(input)).toEqual(['documents[0].site']);
    });

    it.each([
      ['two parts', 'fluxline:hello-world'],
      ['four parts', 'fluxline:blog-post:hello:world'],
      ['uppercase slug', 'fluxline:blog-post:Hello-World'],
      ['underscore slug', 'fluxline:blog-post:hello_world'],
      ['double hyphen', 'fluxline:blog-post:hello--world'],
      ['empty slug', 'fluxline:blog-post:'],
      ['not a string', 7],
    ])('rejects a malformed id (%s)', (_label, id) => {
      expect(errorPaths(file([{ ...doc(), id }]))).toEqual(['documents[0].id']);
    });

    it("rejects an id whose prefix does not match the record's site:type", () => {
      expect(
        errorPaths(file([doc({ id: 'fluxline:page:hello-world' })]))
      ).toEqual(['documents[0].id']);
      expect(
        errorPaths(file([doc({ id: 'store:blog-post:hello-world' })]))
      ).toEqual(['documents[0].id']);
    });

    it('rejects duplicate ids', () => {
      expect(errorPaths(file([doc(), doc()]))).toEqual(['documents[1].id']);
    });

    it('rejects a type that is not lowercase-hyphenated', () => {
      const input = file([
        doc({ type: 'Blog_Post', id: 'fluxline:Blog_Post:hello-world' }),
      ]);
      expect(errorPaths(input)).toContain('documents[0].type');
    });
  });

  describe('path', () => {
    it('requires a trailing slash on fluxline and cms', () => {
      expect(errorPaths(file([doc({ path: '/blog/hello-world' })]))).toEqual([
        'documents[0].path',
      ]);
      const cms = file(
        [
          doc({
            site: 'cms',
            id: 'cms:blog-post:hello-world',
            path: '/courses/x',
          }),
        ],
        { site: 'cms' }
      );
      expect(errorPaths(cms)).toEqual(['documents[0].path']);
    });

    it('requires a trailing slash on terencewaters and tri', () => {
      for (const site of ['terencewaters', 'tri'] as const) {
        const input = file(
          [doc({ site, id: `${site}:blog-post:hello-world`, path: '/blog/x' })],
          {
            site,
          }
        );
        expect(errorPaths(input)).toEqual(['documents[0].path']);
      }
    });

    it('forbids a trailing slash on store, except the root path', () => {
      const store = (path: string) =>
        file(
          [
            doc({
              site: 'store',
              id: 'store:product:book',
              type: 'product',
              path,
            }),
          ],
          {
            site: 'store',
          }
        );
      expect(errorPaths(store('/products/book'))).toEqual([]);
      expect(errorPaths(store('/'))).toEqual([]);
      expect(errorPaths(store('/products/book#details'))).toEqual([]);
      expect(errorPaths(store('/products/book/'))).toEqual([
        'documents[0].path',
      ]);
    });

    it.each([
      '/\\evil.example/',
      '/a\\b/',
      '/a\u0000b/',
      '/%2e%2e/x/',
      '/x/%2E/',
      '/x/./',
      '/x/../',
    ])('rejects an unsafe path (%s)', (path) => {
      expect(errorPaths(file([doc({ path })]))).toEqual(['documents[0].path']);
    });

    it('accepts an anchor after the trailing slash', () => {
      expect(
        errorPaths(
          file([doc({ path: '/resonance-core-framework/#drive-system' })])
        )
      ).toEqual([]);
    });
  });

  describe('lengths and shapes', () => {
    it('rejects an excerpt over the cap', () => {
      const input = file([
        doc({ excerpt: 'x'.repeat(SEARCH_EXCERPT_MAX + 1) }),
      ]);
      expect(errorPaths(input)).toEqual(['documents[0].excerpt']);
    });

    it('rejects a body over the cap', () => {
      const input = file([doc({ body: 'x'.repeat(SEARCH_BODY_MAX + 1) })]);
      expect(errorPaths(input)).toEqual(['documents[0].body']);
    });

    it('counts the caps in code points, not UTF-16 units', () => {
      const input = file([doc({ excerpt: '😀'.repeat(SEARCH_EXCERPT_MAX) })]);
      expect(errorPaths(input)).toEqual([]);
    });

    it('accepts text at exactly the caps', () => {
      const input = file([
        doc({
          excerpt: 'x'.repeat(SEARCH_EXCERPT_MAX),
          body: 'x'.repeat(SEARCH_BODY_MAX),
        }),
      ]);
      expect(errorPaths(input)).toEqual([]);
    });

    it('rejects an empty title, non-string tags and headings', () => {
      const input = file([
        { ...doc(), title: '  ', tags: [1], headings: 'Intro' },
      ]);
      expect(errorPaths(input)).toEqual([
        'documents[0].title',
        'documents[0].headings',
        'documents[0].tags',
      ]);
    });

    it('rejects unknown fields on documents, sources and files', () => {
      const input = file([
        {
          ...doc(),
          image: '/x.png',
          source: { system: 'markdown', ref: 'x', extra: 1 },
        },
      ]);
      expect(errorPaths({ ...input, version: 1 })).toEqual([
        'version',
        'documents[0].image',
        'documents[0].source.extra',
      ]);
    });

    it('rejects an unknown source system and an empty ref', () => {
      const input = file([
        doc({ source: { system: 'wiki' as 'feed', ref: '' } }),
      ]);
      expect(errorPaths(input)).toEqual([
        'documents[0].source.system',
        'documents[0].source.ref',
      ]);
    });

    it('rejects impossible dates', () => {
      const input = file([
        doc({ publishedAt: '2026-02-30', updatedAt: '2026-13-01' }),
      ]);
      expect(errorPaths(input)).toEqual([
        'documents[0].publishedAt',
        'documents[0].updatedAt',
      ]);
    });

    it('reports every missing required field', () => {
      expect(errorPaths(file([{}]))).toHaveLength(12);
    });
  });

  describe('file level', () => {
    it('rejects a non-object', () => {
      expect(
        validateSearchIndexFile(null, { targetEnvironment: 'test' }).valid
      ).toBe(false);
      expect(
        validateSearchIndexFile([], { targetEnvironment: 'test' }).valid
      ).toBe(false);
    });

    it('rejects the v1 contract version and a missing field', () => {
      const input: Partial<ReturnType<typeof file>> = file([], {
        contractVersion: 1,
      });
      delete input.documents;
      expect(errorPaths(input)).toEqual(['documents', 'contractVersion']);
    });

    it('rejects a date-only generatedAt and an unknown environment', () => {
      expect(
        errorPaths(
          file([], { generatedAt: '2026-12-10', environment: 'staging' })
        )
      ).toEqual(['environment', 'generatedAt']);
    });
  });
});

describe('isContractDate', () => {
  it.each([
    '2026-12-10',
    '2026-12-10T12:00:00Z',
    '2024-02-29T08:15:30.123+05:30',
  ])('accepts %s', (value) => expect(isContractDate(value)).toBe(true));

  it.each([
    '2026-12-32',
    '2025-02-29',
    '12/10/2026',
    '2026-12-10T25:00:00Z',
    '2026-12-10T12:00:00',
    '2026-12-10T12:00Z',
  ])('rejects %s', (value) => expect(isContractDate(value)).toBe(false));

  it('rejects a date-only value when a date-time is required', () => {
    expect(isContractDate('2026-12-10', true)).toBe(false);
  });
});

describe('isContractPath', () => {
  it.each([
    'https://www.fluxline.pro/blog/',
    '//evil.example/',
    'blog/',
    '/blog/?q=x',
    '/a b/',
    '/a/../b/',
    '/blog/#bad anchor',
  ])('rejects %s', (path) => expect(isContractPath(path, 'store')).toBe(false));
});

describe('assertValidSearchIndexFile', () => {
  it('passes a valid file', () => {
    expect(() =>
      assertValidSearchIndexFile(fluxlineFixture, { targetEnvironment: 'test' })
    ).not.toThrow();
  });

  it('throws with the error list for an invalid file', () => {
    expect(() =>
      assertValidSearchIndexFile(file([doc({ contentHash: 'x' })]), {
        targetEnvironment: 'test',
      })
    ).toThrow(/documents\[0\]\.contentHash: must be a sha256 digest/);
  });
});

describe('formatSearchContractErrors', () => {
  it('caps the list and says how many were left out', () => {
    const errors = Array.from({ length: 5 }, (_, i) => ({
      path: `p${i}`,
      message: 'm',
    }));
    expect(formatSearchContractErrors(errors, 2)).toBe(
      'p0: m\np1: m\n…and 3 more'
    );
  });
});
