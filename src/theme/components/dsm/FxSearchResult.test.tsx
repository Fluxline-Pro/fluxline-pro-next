import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import FxSearchResult, {
  HighlightedText,
  type FxSearchResultProps,
} from './FxSearchResult';

const linkProps = jest.fn();
jest.mock('next/link', () => {
  const actual = jest.requireActual('next/link');
  const Link = actual.default;
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) => {
      linkProps(props);
      return React.createElement(Link, props);
    },
  };
});

const BASE: FxSearchResultProps = {
  title: 'The DRIVE Model',
  href: '/resonance-core-framework/#drive-system',
  displayUrl: 'fluxline.pro/resonance-core-framework/#drive-system',
  siteLabel: 'Fluxline.pro',
  typeLabel: 'Page',
  snippet: 'How identity-rooted goals become self-sustaining.',
};

describe('FxSearchResult', () => {
  it('renders the title as a heading link with site, type, snippet and location', () => {
    render(<FxSearchResult {...BASE} />);
    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'The DRIVE Model',
    });
    expect(heading).toContainElement(
      screen.getByRole('link', { name: 'The DRIVE Model' })
    );
    expect(screen.getByText('Fluxline.pro')).toBeInTheDocument();
    expect(screen.getByText('Page')).toBeInTheDocument();
    expect(screen.getByText(BASE.snippet!)).toBeInTheDocument();
    expect(screen.getByText(BASE.displayUrl)).toBeInTheDocument();
  });

  it('opens Fluxline.pro results in the same tab', () => {
    // next/link in Jest doesn't know `trailingSlash: true` and drops the
    // slash; the exported HTML keeps it (verified against out/).
    render(<FxSearchResult {...BASE} href='/blog/drive-model-assessment/' />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toMatch(
      /^\/blog\/drive-model-assessment\/?$/
    );
    expect(link).not.toHaveAttribute('target');
  });

  it('does not prefetch result routes, which change on every keystroke', () => {
    linkProps.mockClear();
    render(<FxSearchResult {...BASE} />);
    expect(linkProps).toHaveBeenCalledWith(
      expect.objectContaining({ prefetch: false })
    );
  });

  it('opens other sites in a new tab with a safe rel and a screen-reader note', () => {
    render(
      <FxSearchResult
        {...BASE}
        href='https://store.fluxline.pro/book/'
        external
        newTabNote='(opens in a new tab)'
      />
    );
    const link = screen.getByRole('link', {
      name: 'The DRIVE Model (opens in a new tab)',
    });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('highlights matched words in the title and snippet with <mark>', () => {
    const { container } = render(
      <FxSearchResult
        {...BASE}
        titleHighlights={[[4, 9]]}
        snippetHighlights={[
          [4, 12],
          [20, 25],
        ]}
      />
    );
    const marks = Array.from(container.querySelectorAll('mark')).map(
      (m) => m.textContent
    );
    expect(marks).toEqual(['DRIVE', 'identity', 'goals']);
  });

  it('omits the snippet paragraph when there is no snippet', () => {
    const { container } = render(<FxSearchResult {...BASE} snippet='' />);
    expect(container.querySelectorAll('p')).toHaveLength(1); // the location line only
  });

  it('shows a members badge for gated content, and none otherwise', () => {
    const { rerender } = render(<FxSearchResult {...BASE} />);
    expect(screen.queryByText('Members')).not.toBeInTheDocument();
    rerender(<FxSearchResult {...BASE} accessLabel='Members' />);
    expect(screen.getByText('Members')).toBeInTheDocument();
  });

  it('supports an h3 title for nested outlines', () => {
    render(<FxSearchResult {...BASE} headingLevel='h3' />);
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });
});

describe('HighlightedText', () => {
  it('renders plain text when there are no ranges', () => {
    const { container } = render(<HighlightedText text='plain' />);
    expect(container.innerHTML).toBe('plain');
  });

  it('skips overlapping, empty and out-of-bounds ranges instead of breaking the text', () => {
    const { container } = render(
      <HighlightedText
        text='alpha beta gamma'
        ranges={[
          [0, 5],
          [3, 8], // overlaps the previous range
          [6, 6], // empty
          [11, 99], // past the end
        ]}
      />
    );
    expect(container.textContent).toBe('alpha beta gamma');
    expect(
      Array.from(container.querySelectorAll('mark')).map((m) => m.textContent)
    ).toEqual(['alpha']);
  });
});
