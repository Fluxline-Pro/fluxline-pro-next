const fetchMock = jest.fn();
jest.mock('@sanity/client', () => ({
  createClient: jest.fn(() => ({ fetch: fetchMock })),
}));

import { createClient } from '@sanity/client';
import { loadSupportData, resetSupportDataCache } from './data';
import { readSanityConfig } from './sanity';

const ENV_KEYS = ['SANITY_PROJECT_ID', 'SANITY_DATASET', 'SANITY_API_VERSION', 'SANITY_READ_TOKEN', 'SUPPORT_USE_FIXTURES', 'NEXT_PUBLIC_ENVIRONMENT'];
const saved: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const k of ENV_KEYS) {
    saved[k] = process.env[k];
    delete process.env[k];
  }
  fetchMock.mockReset();
  (createClient as jest.Mock).mockClear();
  resetSupportDataCache();
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  jest.restoreAllMocks();
});

describe('readSanityConfig', () => {
  it('is null without a project id', () => {
    expect(readSanityConfig({} as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(readSanityConfig({ SANITY_PROJECT_ID: '  ' } as unknown as NodeJS.ProcessEnv)).toBeNull();
  });

  it('defaults the dataset and api version and passes the token through', () => {
    expect(
      readSanityConfig({ SANITY_PROJECT_ID: 'abc', SANITY_READ_TOKEN: 't' } as unknown as NodeJS.ProcessEnv)
    ).toEqual({ projectId: 'abc', dataset: 'production', apiVersion: '2024-01-01', token: 't' });
  });

  it('treats blank settings (an unset CI secret arrives as an empty string) as unset', () => {
    expect(
      readSanityConfig({ SANITY_PROJECT_ID: 'abc', SANITY_DATASET: '', SANITY_API_VERSION: ' ', SANITY_READ_TOKEN: '' } as unknown as NodeJS.ProcessEnv)
    ).toEqual({ projectId: 'abc', dataset: 'production', apiVersion: '2024-01-01', token: undefined });
  });

  it('never reads a NEXT_PUBLIC variable, so the token cannot ship to the browser', () => {
    expect(
      readSanityConfig({ NEXT_PUBLIC_SANITY_PROJECT_ID: 'abc' } as unknown as NodeJS.ProcessEnv)
    ).toBeNull();
  });
});

describe('loadSupportData', () => {
  it('builds with no articles, and does not call Sanity, when it is not configured', async () => {
    await expect(loadSupportData()).resolves.toEqual({ categories: [], articles: [] });
    expect(createClient).not.toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalled();
  });

  it('fails the build when Sanity is configured but the fetch fails, instead of publishing an empty help center', async () => {
    process.env.SANITY_PROJECT_ID = 'abc';
    fetchMock.mockRejectedValue(new Error('network down'));
    await expect(loadSupportData()).rejects.toThrow(/Could not load support articles.*network down/);
  });

  it('loads once per build and only returns public articles', async () => {
    process.env.SANITY_PROJECT_ID = 'abc';
    fetchMock
      .mockResolvedValueOnce([{ id: 'c', name: 'C', slug: 'c', icon: 'user', order: 1 }])
      .mockResolvedValueOnce([
        { id: 'a', audience: 'external', title: 'A', slug: 'a', categorySlug: 'c', categoryName: 'C', updatedAt: '2026-01-01', body: [] },
        { id: 'b', audience: 'internal', title: 'B', slug: 'b', categorySlug: 'c', categoryName: 'C', updatedAt: '2026-01-01', body: [] },
      ]);
    const first = await loadSupportData();
    const second = await loadSupportData();
    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(first.articles.map((a) => a.id)).toEqual(['a']);
  });

  it('ignores the fixtures flag in a production environment', async () => {
    process.env.SUPPORT_USE_FIXTURES = '1';
    process.env.NEXT_PUBLIC_ENVIRONMENT = 'prod';
    await expect(loadSupportData()).resolves.toEqual({ categories: [], articles: [] });
  });

  it('serves public fixtures, never the internal one, when the flag is set outside prod', async () => {
    process.env.SUPPORT_USE_FIXTURES = '1';
    process.env.NEXT_PUBLIC_ENVIRONMENT = 'dev';
    const data = await loadSupportData();
    expect(data.articles.length).toBeGreaterThan(0);
    expect(JSON.stringify(data)).not.toContain('INTERNAL-ONLY-MARKER');
  });
});
