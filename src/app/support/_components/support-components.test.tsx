import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import ArticleBody, { safeHref } from './ArticleBody';
import HelpfulWidget from './HelpfulWidget';
import SupportSearch from './SupportSearch';
import StillNeedHelp from './StillNeedHelp';
import type { PortableBlock, SearchEntry } from '@/lib/support/types';

const push = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const span = (text: string, marks: string[] = []) => ({ _type: 'span', text, marks });
const para = (text: string, extra: Record<string, unknown> = {}): PortableBlock => ({
  _type: 'block', _key: `k-${text}`, style: 'normal', markDefs: [], children: [span(text)], ...extra,
});
const step = (text: string) => para(text, { listItem: 'number', level: 1 });
const bullet = (text: string) => para(text, { listItem: 'bullet', level: 1 });

describe('ArticleBody', () => {
  it('groups consecutive flat list blocks into one numbered list', () => {
    const { container } = render(
      <ArticleBody blocks={[para('Intro'), step('One'), step('Two'), step('Three'), para('Outro')]} />
    );
    const lists = container.querySelectorAll('ol');
    expect(lists).toHaveLength(1);
    expect(lists[0].querySelectorAll('li')).toHaveLength(3);
  });

  it('starts a new list after a paragraph, and keeps bullets separate from steps', () => {
    const { container } = render(
      <ArticleBody blocks={[step('A'), step('B'), para('Break'), step('C'), bullet('x'), bullet('y')]} />
    );
    expect(container.querySelectorAll('ol')).toHaveLength(2);
    expect(container.querySelectorAll('ul')).toHaveLength(1);
    expect(container.querySelectorAll('ul li')).toHaveLength(2);
  });

  it('gives h2 headings the ids the table of contents links to', () => {
    render(
      <ArticleBody
        blocks={[
          { _type: 'block', _key: 'h1', style: 'h2', markDefs: [], children: [span('Set it up')] },
          { _type: 'block', _key: 'h2', style: 'h2', markDefs: [], children: [span('Set it up')] },
        ]}
      />
    );
    const headings = screen.getAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.id)).toEqual(['set-it-up', 'set-it-up-2']);
  });

  it('maps callout kinds to titles and renders their text', () => {
    render(
      <ArticleBody
        blocks={[
          { _type: 'supportCallout', _key: 'c1', kind: 'important', body: [para('Mind the gap')] },
          { _type: 'supportCallout', _key: 'c2', kind: 'unknown-kind', body: [para('Fallback')] },
        ]}
      />
    );
    expect(screen.getByText('Important')).toBeInTheDocument();
    expect(screen.getByText('Mind the gap')).toBeInTheDocument();
    expect(screen.getByText('Tip')).toBeInTheDocument(); // an unknown kind falls back to tip
  });

  it('renders inline code and refuses unsafe link targets', () => {
    const block: PortableBlock = {
      _type: 'block', _key: 'p', style: 'normal',
      markDefs: [{ _key: 'l1', _type: 'link', href: 'javascript:alert(1)' }],
      children: [span('Open '), span('Settings', ['code']), span(' now', ['l1'])],
    };
    const { container } = render(<ArticleBody blocks={[block]} />);
    expect(container.querySelector('code')).toHaveTextContent('Settings');
    expect(container.querySelector('a')).toHaveAttribute('href', '#');
  });

  it('renders an image with alt text and a caption, and skips one with no url', () => {
    render(
      <ArticleBody
        blocks={[
          { _type: 'image', _key: 'i1', url: 'https://cdn.example/a.png', alt: 'The settings page', caption: 'Settings' },
          { _type: 'image', _key: 'i2', alt: 'no source' },
        ]}
      />
    );
    expect(screen.getByAltText('The settings page')).toHaveAttribute('src', 'https://cdn.example/a.png');
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.queryByAltText('no source')).not.toBeInTheDocument();
  });
});

describe('safeHref', () => {
  it.each([
    ['https://fluxline.pro', 'https://fluxline.pro'],
    ['mailto:support@fluxline.pro', 'mailto:support@fluxline.pro'],
    ['/contact', '/contact'],
    ['#top', '#top'],
    ['//evil.example', '#'],
    [String.raw`/\evil.example`, '#'],
    ['tel:+15555550100', 'tel:+15555550100'],
    ['javascript:alert(1)', '#'],
    ['data:text/html,x', '#'],
    [undefined, '#'],
  ])('%s -> %s', (input, expected) => {
    expect(safeHref(input)).toBe(expected);
  });
});

describe('HelpfulWidget', () => {
  it('asks, thanks, and lets the reader change the answer, without sending anything', () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as never;
    render(<HelpfulWidget />);
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    expect(screen.getByText(/glad this helped/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Change my answer' }));
    fireEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(screen.getByText(/didn.t solve it/)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('StillNeedHelp', () => {
  it('offers email and the contact page, and nothing else', () => {
    render(<StillNeedHelp />);
    expect(screen.getByRole('link', { name: /Email support@fluxline.pro/ })).toHaveAttribute(
      'href',
      'mailto:support@fluxline.pro'
    );
    expect(screen.getByRole('link', { name: /Contact Page/ })).toHaveAttribute('href', '/contact');
    expect(screen.queryByText(/chat|phone|call us|within \d|hours/i)).not.toBeInTheDocument();
  });
});

describe('SupportSearch', () => {
  const entries: SearchEntry[] = [
    { id: '1', title: 'Reset A Password', summary: 'Get back in.', categoryName: 'Account', href: '/support/account/reset/', text: 'password email link' },
    { id: '2', title: 'Update Your Payment Method', summary: 'Change the card.', categoryName: 'Billing', href: '/support/billing/payment/', text: 'card' },
  ];

  beforeEach(() => {
    push.mockClear();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => entries }) as never;
  });

  const setup = () => render(<SupportSearch indexUrl='/support/search-index.json' suggestions={['Reset A Password']} />);

  it('does not fetch the index until the field is used', async () => {
    setup();
    expect(global.fetch).not.toHaveBeenCalled();
    fireEvent.focus(screen.getByRole('combobox'));
    expect(global.fetch).toHaveBeenCalledWith('/support/search-index.json');
    await waitFor(() => expect((global.fetch as jest.Mock).mock.results[0].value).resolves.toBeTruthy());
    await act(async () => {});
  });

  it('shows results with listbox semantics and announces the count', async () => {
    setup();
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'password' } });
    const list = await screen.findByRole('listbox', { name: 'Search results' });
    expect(within(list).getAllByRole('option')).toHaveLength(1);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('1 article found');
  });

  it('moves with the arrow keys, opens with Enter and clears with Escape', async () => {
    setup();
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'a' } });
    await screen.findByRole('listbox');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', options[0].id);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(options[1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(push).toHaveBeenCalledWith(entries[0].href);
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveValue('');
  });

  it('shows a no-results message', async () => {
    setup();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'zzzzzz' } });
    expect(await screen.findByText('No Articles Found')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No articles found');
  });

  it('fills the box from a suggestion', async () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Reset A Password' }));
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveValue('Reset A Password'));
  });

  it('says so, and keeps the page usable, when the index cannot be loaded', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as never;
    setup();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'x' } });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('not available'));
  });
});

describe('review regressions', () => {
  it('moves focus to the thank-you message after an answer and keeps the heading', async () => {
    render(<HelpfulWidget />);
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveFocus());
    expect(screen.getByRole('heading', { name: 'Was This Helpful?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Change my answer' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Yes' })).toHaveFocus());
  });

  it('clears the unavailable message once a retry succeeds', async () => {
    const entries: SearchEntry[] = [
      { id: '1', title: 'Reset A Password', summary: 's', categoryName: 'Account', href: '/support/a/b/', text: 'password' },
    ];
    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ ok: true, json: async () => entries }) as never;
    render(<SupportSearch indexUrl='/x.json' suggestions={[]} />);
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'pass' } });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('not available'));
    fireEvent.change(input, { target: { value: 'password' } });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1 article found'));
  });
});
