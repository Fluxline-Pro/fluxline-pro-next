/**
 * /search/ results page: states, URL sync, filters, link behaviour.
 */
import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import SearchPageClient, { SEARCH_DEBOUNCE_MS } from './SearchPageClient';
import { resetSearchIndexCache } from '@/lib/search/indexClient';
import type { SearchDocument } from '@/lib/search/types';

// Next.js re-renders useSearchParams() consumers on native history.replaceState;
// reproduce that with an external store over window.location.
const mockListeners = new Set<() => void>();
jest.mock('next/navigation', () => {
  const { useSyncExternalStore } = jest.requireActual('react');
  const subscribe = (listener: () => void) => {
    mockListeners.add(listener);
    return () => mockListeners.delete(listener);
  };
  return {
    useSearchParams: () =>
      new URLSearchParams(
        useSyncExternalStore(subscribe, () => window.location.search)
      ),
  };
});

const originalReplaceState = window.history.replaceState.bind(window.history);
beforeAll(() => {
  jest.spyOn(window.history, 'replaceState').mockImplementation((...args) => {
    originalReplaceState(...args);
    mockListeners.forEach((listener) => listener());
  });
});

function doc(overrides: Partial<SearchDocument>): SearchDocument {
  return {
    id: 'fluxline:page:x',
    site: 'fluxline',
    type: 'page',
    title: 'Untitled',
    path: '/x/',
    excerpt: '',
    headings: [],
    body: '',
    tags: [],
    audience: 'public',
    source: { system: 'markdown', ref: 'test' },
    contentHash: 'a'.repeat(64),
    ...overrides,
  };
}

const DOCUMENTS: SearchDocument[] = [
  doc({
    id: 'fluxline:blog-post:drive-model-assessment',
    type: 'blog-post',
    title: 'Crossing the Threshold: the DRIVE Model in action',
    path: '/blog/drive-model-assessment/',
    body: 'The DRIVE Model tracks somatic and emotional signals.',
  }),
  doc({
    id: 'fluxline:page:drive-system',
    title: 'The DRIVE Model',
    path: '/resonance-core-framework/#drive-system',
    body: 'How identity-rooted goals become self-sustaining.',
  }),
  doc({
    id: 'store:product:book',
    site: 'store',
    type: 'product',
    title: 'The Resonance Core Framework book (DRIVE edition)',
    path: '/book',
    body: 'Pre-order the DRIVE book.',
  }),
];

let fetchMock: jest.Mock;

function mockIndex(documents: SearchDocument[] = DOCUMENTS) {
  fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: () => Promise.resolve({ contractVersion: 2, documents }),
  });
  global.fetch = fetchMock;
}

function visit(search = '') {
  originalReplaceState(null, '', `/search/${search}`);
  return render(<SearchPageClient />);
}

const resultTitles = () =>
  within(screen.getByRole('list'))
    .getAllByRole('heading', { level: 2 })
    .map((h) => h.textContent);

beforeEach(() => {
  resetSearchIndexCache();
  mockIndex();
});

describe('SearchPageClient', () => {
  it('opened directly, shows only the heading, a focused search bar and a prompt', async () => {
    visit();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Search' })
    ).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(
      screen.getByText('Type a word or phrase to search.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith('/search/ecosystem-index.json')
    );
  });

  it('shows a loading state, then ranked results for ?q=', async () => {
    visit('?q=drive');
    expect(
      screen.getByRole('status', { name: 'Loading search…' })
    ).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('drive');

    expect(
      await screen.findByText('3 results for “drive”')
    ).toBeInTheDocument();
    expect(resultTitles()).toHaveLength(3);
  });

  it('opens Fluxline.pro results in the same tab and other sites in a new tab', async () => {
    visit('?q=drive');
    await screen.findByText('3 results for “drive”');

    const internal = screen.getByRole('link', { name: 'The DRIVE Model' });
    expect(internal).not.toHaveAttribute('target');

    const external = screen.getByRole('link', {
      name: /DRIVE edition.*\(opens in a new tab\)/,
    });
    expect(external).toHaveAttribute('href', 'https://store.fluxline.pro/book');
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('updates the URL and results as you type, without adding history entries', async () => {
    visit('?q=drive');
    await screen.findByText('3 results for “drive”');
    const historyLength = window.history.length;

    const box = screen.getByRole('searchbox');
    await userEvent.clear(box);
    await userEvent.type(box, 'somatic');

    await waitFor(() => expect(window.location.search).toBe('?q=somatic'));
    expect(
      await screen.findByText('1 result for “somatic”')
    ).toBeInTheDocument();
    expect(box).toHaveValue('somatic');
    expect(window.history.length).toBe(historyLength);
  });

  it('commits immediately on submit', async () => {
    visit('?q=drive');
    await screen.findByText('3 results for “drive”');
    await userEvent.clear(screen.getByRole('searchbox'));
    await userEvent.type(screen.getByRole('searchbox'), 'goals{Enter}');
    expect(window.location.search).toBe('?q=goals');
  });

  it('filters by site and by type, keeping the query in the URL', async () => {
    visit('?q=drive');
    await screen.findByText('3 results for “drive”');

    const siteGroup = screen.getByRole('group', { name: 'Site' });
    await userEvent.click(
      within(siteGroup).getByRole('button', { name: 'store.fluxline.pro' })
    );
    expect(window.location.search).toBe('?q=drive&site=store');
    expect(await screen.findByText('1 result for “drive”')).toBeInTheDocument();

    await userEvent.click(
      within(siteGroup).getByRole('button', { name: 'All' })
    );
    const typeGroup = screen.getByRole('group', { name: 'Type' });
    await userEvent.click(
      within(typeGroup).getByRole('button', { name: 'Blog' })
    );
    expect(window.location.search).toBe('?q=drive&type=blog-post');
    expect(resultTitles()).toEqual([
      'Crossing the Threshold: the DRIVE Model in action',
    ]);
  });

  it('restores filters from the URL and ignores unknown filter values', async () => {
    visit('?q=drive&site=fluxline&type=Not_A_Type!');
    expect(
      await screen.findByText('2 results for “drive”')
    ).toBeInTheDocument();
  });

  it('hides a filter row when fewer than two options have results', async () => {
    mockIndex(DOCUMENTS.filter((d) => d.site === 'fluxline'));
    visit('?q=drive');
    await screen.findByText('2 results for “drive”');
    expect(
      screen.queryByRole('group', { name: 'Site' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Type' })).toBeInTheDocument();
  });

  it('marks members-only results with a Members badge', async () => {
    mockIndex([
      ...DOCUMENTS,
      doc({
        id: 'cms:lesson:dii-protocol',
        site: 'cms',
        type: 'lesson',
        title: 'The Decision Integrity Index (The DRIVE check)',
        path: '/lessons/dii-protocol/',
        audience: 'members',
      }),
    ]);
    visit('?q=drive&site=cms');
    expect(await screen.findByText('1 result for “drive”')).toBeInTheDocument();
    expect(screen.getByText('Members')).toBeInTheDocument();
    expect(
      screen.getByText('cms.fluxline.pro/lessons/dii-protocol/')
    ).toBeInTheDocument();
  });

  it('shows an empty state when nothing matches', async () => {
    visit('?q=zzzz');
    expect(
      await screen.findByRole('heading', { name: 'No results for “zzzz”.' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Try fewer or different words.')
    ).toBeInTheDocument();
  });

  it('shows a warning when the index cannot be loaded', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('offline'));
    visit('?q=drive');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Search is unavailable right now. Please try again later.'
    );
  });

  it('follows the URL when it changes from outside (back/forward, header search)', async () => {
    visit('?q=drive');
    await screen.findByText('3 results for “drive”');

    act(() => window.history.replaceState(null, '', '/search/?q=goals'));
    expect(screen.getByRole('searchbox')).toHaveValue('goals');
    expect(await screen.findByText('1 result for “goals”')).toBeInTheDocument();
  });
});

describe('SearchPageClient: prefix matching and debounce', () => {
  it('matches the last word as a prefix only while typing', async () => {
    // Opened from a link, "somat" is a finished word: no match.
    visit('?q=somat');
    expect(
      await screen.findByRole('heading', { name: 'No results for “somat”.' })
    ).toBeInTheDocument();

    // Typed here, the same text matches "somatic".
    const box = screen.getByRole('searchbox');
    await userEvent.clear(box);
    await userEvent.type(box, 'somat');
    expect(await screen.findByText('1 result for “somat”')).toBeInTheDocument();

    // Submitting finishes the word again.
    await userEvent.type(box, '{Enter}');
    expect(
      await screen.findByRole('heading', { name: 'No results for “somat”.' })
    ).toBeInTheDocument();
  });

  it('keeps a filter clicked while a keystroke is still pending', async () => {
    visit('?q=drive');
    await screen.findByText('3 results for “drive”');
    jest.useFakeTimers();
    try {
      const box = screen.getByRole('searchbox');
      fireEvent.change(box, { target: { value: 'drive book' } });
      act(() => {
        jest.advanceTimersByTime(50);
      });
      fireEvent.click(
        within(screen.getByRole('group', { name: 'Site' })).getByRole(
          'button',
          { name: 'store.fluxline.pro' }
        )
      );
      act(() => {
        jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
      });
      expect(window.location.search).toBe('?q=drive+book&site=store');
      expect(box).toHaveValue('drive book');
    } finally {
      jest.useRealTimers();
    }
  });
});
