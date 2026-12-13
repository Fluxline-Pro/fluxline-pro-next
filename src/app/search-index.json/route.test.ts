/**
 * /search-index.json and /search/ecosystem-index.json: the build-time
 * search index routes.
 *
 * jsdom (the repo-wide Jest environment) has no `Response` global, so the
 * static `Response.json` is stubbed here. The real file is verified against
 * `out/search-index.json` after `yarn build`.
 */
import {
  GET as getEcosystemIndex,
  dynamic as ecosystemDynamic,
} from '../search/ecosystem-index.json/route';
import { GET, dynamic } from './route';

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

describe('search index routes', () => {
  const env = process.env;
  const originalResponse = (globalThis as { Response?: unknown }).Response;
  const json = jest.fn((body: unknown) => ({ body }));

  beforeAll(() => {
    (globalThis as { Response?: unknown }).Response = { json };
  });

  afterAll(() => {
    (globalThis as { Response?: unknown }).Response = originalResponse;
  });

  afterEach(() => {
    process.env = env;
    json.mockClear();
  });

  type Body = {
    contractVersion: number;
    site?: string;
    sites?: string[];
    documents: unknown[];
  };
  const body = () => (json.mock.calls[0] as [Body])[0];

  it('are force-static so `next build` writes them to out/', () => {
    expect(dynamic).toBe('force-static');
    expect(ecosystemDynamic).toBe('force-static');
  });

  it('/search-index.json serves the fluxline contract v2 file in a test build', async () => {
    process.env = { ...env, NEXT_PUBLIC_ENVIRONMENT: 'test' };
    await GET();
    expect(body()).toMatchObject({
      contractVersion: 2,
      site: 'fluxline',
      environment: 'test',
    });
    expect(body().documents.length).toBeGreaterThan(0);
  });

  it('/search/ecosystem-index.json serves all five sites in a dev build', async () => {
    process.env = { ...env, NEXT_PUBLIC_ENVIRONMENT: 'dev' };
    await getEcosystemIndex();
    expect(body().sites).toHaveLength(5);
  });

  it('/search/ecosystem-index.json falls back to fluxline.pro alone in a test build when no sibling answers', async () => {
    process.env = { ...env, NEXT_PUBLIC_ENVIRONMENT: 'test' };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const original = globalThis.fetch;
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline'));
    try {
      await getEcosystemIndex();
      expect(body().sites).toEqual(['fluxline']);
    } finally {
      globalThis.fetch = original;
      warn.mockRestore();
    }
  });

  it('/search-index.json serves real fluxline documents in a PROD build', async () => {
    process.env = { ...env, NEXT_PUBLIC_ENVIRONMENT: 'prod' };
    await GET();
    expect(body()).toMatchObject({
      contractVersion: 2,
      site: 'fluxline',
      environment: 'prod',
    });
    expect(body().documents.length).toBeGreaterThan(0);
  });

  it('/search/ecosystem-index.json falls back to fluxline.pro alone in a PROD build when no sibling answers, with no fixtures', async () => {
    process.env = { ...env, NEXT_PUBLIC_ENVIRONMENT: 'prod' };
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const original = globalThis.fetch;
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline'));
    try {
      await getEcosystemIndex();
      expect(body().sites).toEqual(['fluxline']);
      expect(body().documents.length).toBeGreaterThan(0);
    } finally {
      globalThis.fetch = original;
      warn.mockRestore();
    }
  });
});
