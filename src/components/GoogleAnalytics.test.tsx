/**
 * GoogleAnalytics — search queries never reach Google.
 */
import React from 'react';
import { render } from '@testing-library/react';
import { usePathname, useSearchParams } from 'next/navigation';
import GoogleAnalytics, {
  redactSearchParams,
  redactUrl,
} from './GoogleAnalytics';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
  useSearchParams: jest.fn(),
}));
jest.mock('next/script', () => ({ __esModule: true, default: () => null }));
jest.mock('@/store', () => ({
  useConsentStore: (select: (state: unknown) => unknown) =>
    select({
      consent: {
        analytics: true,
        adStorage: false,
        adUserData: false,
        adPersonalization: false,
      },
    }),
}));

const mockPathname = usePathname as jest.Mock;
const mockSearchParams = useSearchParams as jest.Mock;

function renderAt(pathname: string, search: string) {
  mockPathname.mockReturnValue(pathname);
  mockSearchParams.mockReturnValue(new URLSearchParams(search));
  window.history.replaceState(
    null,
    '',
    `${pathname}${search ? `?${search}` : ''}`
  );
  return render(<GoogleAnalytics measurementId='G-TEST' />);
}

/** The params of every `gtag('config', …)` page-view call. */
const configCalls = (gtag: jest.Mock) =>
  gtag.mock.calls
    .filter(([command]) => command === 'config')
    .map(([, , params]) => params);

describe('redactSearchParams / redactUrl', () => {
  it('removes q and keeps every other parameter', () => {
    expect(redactSearchParams('q=private+words&site=cms&type=lesson')).toBe(
      'site=cms&type=lesson'
    );
    expect(redactSearchParams('q=only')).toBe('');
    expect(redactSearchParams('')).toBe('');
  });

  it('removes q from absolute URLs and leaves others untouched', () => {
    expect(
      redactUrl('https://www.fluxline.pro/search/?q=secret&site=cms')
    ).toBe('https://www.fluxline.pro/search/?site=cms');
    expect(redactUrl('https://www.fluxline.pro/search/?q=secret')).toBe(
      'https://www.fluxline.pro/search/'
    );
    expect(redactUrl('https://www.fluxline.pro/blog/x/')).toBe(
      'https://www.fluxline.pro/blog/x/'
    );
    expect(redactUrl('')).toBe('');
    expect(redactUrl('not a url')).toBe('not a url');
  });
});

describe('GoogleAnalytics page views', () => {
  let gtag: jest.Mock;
  const optOut = () =>
    (window as unknown as Record<string, unknown>)['ga-disable-G-TEST'];

  beforeEach(() => {
    gtag = jest.fn();
    window.gtag = gtag;
    Object.defineProperty(document, 'referrer', {
      configurable: true,
      value: 'http://localhost/search/?q=earlier+secret&site=fluxline',
    });
  });

  it('does not run on /search (excluded): no scripts, no page view, opt-out on', () => {
    const { container } = renderAt('/search/', 'q=my+secret+question&site=cms');
    expect(configCalls(gtag)).toHaveLength(0);
    expect(container).toBeEmptyDOMElement();
    expect(optOut()).toBe(true);
  });

  it('sends nothing however the search query changes while on /search', () => {
    const { rerender } = renderAt('/search/', 'q=dri');
    mockSearchParams.mockReturnValue(
      new URLSearchParams('q=drive&type=blog-post')
    );
    rerender(<GoogleAnalytics measurementId='G-TEST' />);
    expect(configCalls(gtag)).toHaveLength(0);
  });

  it('turns the opt-out off again and counts the page when the visitor leaves /search', () => {
    const { rerender } = renderAt('/search/', 'q=drive');
    expect(optOut()).toBe(true);

    mockPathname.mockReturnValue('/blog/drive-model-assessment/');
    mockSearchParams.mockReturnValue(new URLSearchParams(''));
    window.history.replaceState(null, '', '/blog/drive-model-assessment/');
    rerender(<GoogleAnalytics measurementId='G-TEST' />);

    expect(optOut()).toBe(false);
    expect(configCalls(gtag)).toEqual([
      {
        page_path: '/blog/drive-model-assessment/',
        page_location: 'http://localhost/blog/drive-model-assessment/',
        // The referrer still carries the search; it is redacted.
        page_referrer: 'http://localhost/search/?site=fluxline',
      },
    ]);
    expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/secret|drive&/);
  });

  it('switches GA off synchronously on Back/Forward into /search, before React re-renders', () => {
    renderAt('/blog/drive-model-assessment/', '');
    expect(optOut()).toBe(false);
    window.history.replaceState(null, '', '/search/?q=secret');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(optOut()).toBe(true);

    window.history.replaceState(null, '', '/blog/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(optOut()).toBe(false);
  });

  it('redacts a stray q parameter on any other page', () => {
    renderAt('/blog/', 'q=oops&category=design');
    const [params] = configCalls(gtag);
    expect(params).toEqual({
      page_path: '/blog/?category=design',
      page_location: 'http://localhost/blog/?category=design',
      page_referrer: 'http://localhost/search/?site=fluxline',
    });
  });

  it('leaves other pages unchanged', () => {
    renderAt('/blog/', 'category=design');
    expect(optOut()).toBe(false);
    const [params] = configCalls(gtag);
    expect(params).toMatchObject({
      page_path: '/blog/?category=design',
      page_location: 'http://localhost/blog/?category=design',
    });
  });
});
