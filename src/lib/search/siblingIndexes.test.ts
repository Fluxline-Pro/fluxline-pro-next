import type { SearchDocument, SearchIndexFile } from './contract/types';
import {
  fetchSiblingIndex,
  loadSiblingIndexes,
  platformFetch,
} from './siblingIndexes';
import { STORE_MOCK_INDEX } from './mocks/store';

const storeTest: SearchIndexFile = {
  ...STORE_MOCK_INDEX,
  environment: 'test',
  // A site's real file carries no mock flags.
  documents: STORE_MOCK_INDEX.documents.map((doc) => {
    const real: SearchDocument = { ...doc };
    delete real.mock;
    return real;
  }),
};

const ok = (body: unknown): typeof fetch =>
  jest
    .fn()
    .mockResolvedValue({ ok: true, status: 200, json: async () => body });

describe('fetchSiblingIndex', () => {
  const warn = jest.fn();
  beforeEach(() => warn.mockClear());

  it('returns a valid file from the expected origin', async () => {
    const fetchImpl = ok(storeTest);
    const result = await fetchSiblingIndex('store', 'test', {
      fetchImpl,
      warn,
    });
    expect(result).toEqual({ file: storeTest });
    expect((fetchImpl as jest.Mock).mock.calls[0][0]).toBe(
      'https://test-store.fluxline.pro/search-index.json'
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it('leaves the site out when the request times out', async () => {
    const fetchImpl = jest.fn(
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) =>
          init?.signal?.addEventListener('abort', () =>
            reject(init.signal?.reason)
          )
        )
    ) as unknown as typeof fetch;
    const result = await fetchSiblingIndex('store', 'test', {
      fetchImpl,
      warn,
      timeoutMs: 20,
      retryDelayMs: 0,
    });
    expect(result).toEqual({ reason: expect.stringContaining('20 ms') });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('leaves the site out on HTTP 404 and on network errors', async () => {
    const notFound = jest.fn().mockResolvedValue({ ok: false, status: 404 });
    expect(
      await fetchSiblingIndex('cms', 'test', { fetchImpl: notFound, warn })
    ).toEqual({ reason: 'HTTP 404' });
    const down = jest.fn().mockRejectedValue(new Error('ENOTFOUND'));
    expect(
      await fetchSiblingIndex('cms', 'test', {
        fetchImpl: down,
        warn,
        retryDelayMs: 0,
      })
    ).toEqual({ reason: expect.stringContaining('ENOTFOUND') });
    expect(down).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('retries after a cold-start timeout and then succeeds', async () => {
    const fetchImpl = jest
      .fn()
      .mockImplementationOnce(
        (_url: string, init?: RequestInit) =>
          new Promise((_resolve, reject) =>
            init?.signal?.addEventListener('abort', () =>
              reject(init.signal?.reason)
            )
          )
      )
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => storeTest,
      });
    const result = await fetchSiblingIndex('store', 'test', {
      fetchImpl,
      warn,
      timeoutMs: 20,
      retryDelayMs: 0,
    });
    expect(result).toEqual({ file: storeTest });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(warn).not.toHaveBeenCalled();
  });

  it('retries a 5xx once, then gives up after the configured attempts', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: false, status: 503 });
    const result = await fetchSiblingIndex('store', 'test', {
      fetchImpl,
      warn,
      retryDelayMs: 0,
    });
    expect(result).toEqual({ reason: 'HTTP 503' });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('does not retry a 4xx or a body that is not JSON', async () => {
    const notFound = jest.fn().mockResolvedValue({ ok: false, status: 404 });
    const notFoundResult = await fetchSiblingIndex('cms', 'test', {
      fetchImpl: notFound,
      warn,
      retryDelayMs: 0,
    });
    expect(notFound).toHaveBeenCalledTimes(1);
    expect(notFoundResult).toEqual({ reason: 'HTTP 404' });
    const html = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token <');
      },
    });
    const htmlResult = await fetchSiblingIndex('cms', 'test', {
      fetchImpl: html,
      warn,
      retryDelayMs: 0,
    });
    expect(html).toHaveBeenCalledTimes(1);
    expect(htmlResult).toEqual({
      reason: expect.stringContaining('not JSON'),
    });
  });

  it('leaves the site out when the file is invalid', async () => {
    const result = await fetchSiblingIndex('store', 'test', {
      fetchImpl: ok({ ...storeTest, contractVersion: 1 }),
      warn,
    });
    expect(result).toEqual({ reason: expect.stringContaining('Invalid file') });
  });

  it('leaves the site out when it publishes mock documents', async () => {
    const result = await fetchSiblingIndex('store', 'test', {
      fetchImpl: ok({
        ...storeTest,
        documents: storeTest.documents.map((doc) => ({ ...doc, mock: true })),
      }),
      warn,
    });
    expect(result).toEqual({ reason: 'File contains mock documents' });
  });

  it('leaves the site out on an environment or site mismatch', async () => {
    const wrongEnv = await fetchSiblingIndex('store', 'test', {
      fetchImpl: ok({ ...STORE_MOCK_INDEX, environment: 'prod' }),
      warn,
    });
    expect(wrongEnv).toHaveProperty('reason');
    const wrongSite = await fetchSiblingIndex('cms', 'test', {
      fetchImpl: ok(storeTest),
      warn,
    });
    expect(wrongSite).toEqual({
      reason: expect.stringContaining('Expected site "cms"'),
    });
  });
});

describe('request options', () => {
  it('does not opt out of static rendering or into Next’s fetch cache, and follows redirects', async () => {
    const fetchImpl = ok(storeTest);
    await fetchSiblingIndex('store', 'test', { fetchImpl, warn: jest.fn() });
    const init = (fetchImpl as jest.Mock).mock.calls[0][1];
    // `cache: 'no-store'` / `revalidate: 0` makes a force-static route fail.
    expect(init).not.toHaveProperty('cache');
    expect(init).not.toHaveProperty('next');
    expect(init.redirect).toBeUndefined();
  });

  it('falls back to the global fetch when Next’s original is absent', () => {
    const plain = jest.fn();
    const saved = globalThis.fetch;
    globalThis.fetch = plain as unknown as typeof fetch;
    try {
      expect(platformFetch()).toBe(plain);
    } finally {
      globalThis.fetch = saved;
    }
  });

  it('prefers the platform fetch over Next’s patched one', () => {
    const original = jest.fn();
    const patched = Object.assign(jest.fn(), { _nextOriginalFetch: original });
    const saved = globalThis.fetch;
    globalThis.fetch = patched as unknown as typeof fetch;
    try {
      expect(platformFetch()).toBe(original);
    } finally {
      globalThis.fetch = saved;
    }
  });
});

describe('loadSiblingIndexes', () => {
  it('keeps the sites that answer and reports the rest', async () => {
    const fetchImpl = jest.fn(async (url: string) =>
      url.startsWith('https://test-store.')
        ? { ok: true, status: 200, json: async () => storeTest }
        : { ok: false, status: 404 }
    ) as unknown as typeof fetch;
    const result = await loadSiblingIndexes('test', {
      fetchImpl,
      warn: jest.fn(),
    });
    expect(result.files).toEqual([storeTest]);
    expect(result.skipped.map((s) => s.site)).toEqual([
      'cms',
      'terencewaters',
      'tri',
    ]);
  });
});
