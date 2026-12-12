import {
  SEARCH_INDEX_URL,
  loadSearchIndex,
  resetSearchIndexCache,
} from './indexClient';

const documents = [{ id: 'fluxline:page:home' }];

const ok = (body: unknown) =>
  jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: () => Promise.resolve(body),
  });

describe('loadSearchIndex', () => {
  beforeEach(() => resetSearchIndexCache());

  it('fetches /search/ecosystem-index.json and returns its documents', async () => {
    const fetcher = ok({ contractVersion: 2, documents });
    await expect(loadSearchIndex(fetcher)).resolves.toEqual(documents);
    expect(fetcher).toHaveBeenCalledWith(SEARCH_INDEX_URL);
  });

  it('fetches only once per session', async () => {
    const fetcher = ok({ contractVersion: 2, documents });
    await loadSearchIndex(fetcher);
    await loadSearchIndex(fetcher);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('rejects on an HTTP error and retries on the next call', async () => {
    const failing = jest.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(loadSearchIndex(failing)).rejects.toThrow('503');

    const fetcher = ok({ contractVersion: 2, documents });
    await expect(loadSearchIndex(fetcher)).resolves.toEqual(documents);
  });

  it('rejects an index with an unexpected shape', async () => {
    await expect(
      loadSearchIndex(ok({ contractVersion: 1, documents }))
    ).rejects.toThrow('shape');
    await expect(loadSearchIndex(ok({ contractVersion: 2 }))).rejects.toThrow(
      'shape'
    );
    await expect(loadSearchIndex(ok(null))).rejects.toThrow('shape');
  });
});
