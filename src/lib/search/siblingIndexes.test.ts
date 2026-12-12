import type { SearchDocument, SearchIndexFile } from './contract/types';
import { fetchSiblingIndex, loadSiblingIndexes } from './siblingIndexes';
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
    });
    expect(result).toEqual({ reason: expect.stringContaining('20 ms') });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('leaves the site out on HTTP 404 and on network errors', async () => {
    const notFound = jest.fn().mockResolvedValue({ ok: false, status: 404 });
    expect(
      await fetchSiblingIndex('cms', 'test', { fetchImpl: notFound, warn })
    ).toEqual({ reason: 'HTTP 404' });
    const down = jest.fn().mockRejectedValue(new Error('ENOTFOUND'));
    expect(
      await fetchSiblingIndex('cms', 'test', { fetchImpl: down, warn })
    ).toEqual({ reason: expect.stringContaining('ENOTFOUND') });
    expect(warn).toHaveBeenCalledTimes(2);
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
