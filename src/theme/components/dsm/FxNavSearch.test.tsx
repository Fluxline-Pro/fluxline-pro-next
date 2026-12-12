import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import FxNavSearch from './FxNavSearch';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockDisableAnalytics = jest.fn();
jest.mock('@/lib/analyticsExclusions', () => ({
  disableAnalyticsBeforeNavigating: (href: string) =>
    mockDisableAnalytics(href),
}));

/** FxNav controls `open`; this harness does the same. */
function Harness() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <p>Outside</p>
      <button type='button'>Elsewhere</button>
      <FxNavSearch open={open} onOpenChange={setOpen} />
    </>
  );
}

beforeEach(() => {
  mockPush.mockClear();
  mockDisableAnalytics.mockClear();
});

describe('FxNavSearch', () => {
  it('starts as a closed icon button labelled "Search"', () => {
    render(<Harness />);
    const button = screen.getByRole('button', { name: 'Search' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('opens an inline search box with focus in it (no landing step)', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    const box = screen.getByRole('searchbox', {
      name: 'Search the Fluxline ecosystem',
    });
    expect(box).toHaveFocus();
    const button = screen.getAllByRole('button', { name: 'Search' })[0];
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const panel = document.getElementById(
      button.getAttribute('aria-controls') ?? ''
    );
    expect(panel).toContainElement(box);
  });

  it('goes straight to the results on Enter and closes', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(
      screen.getByRole('searchbox'),
      '  drive model {Enter}'
    );

    expect(mockPush).toHaveBeenCalledWith('/search/?q=drive+model');
    // Analytics is switched off before the address bar changes.
    expect(mockDisableAnalytics).toHaveBeenCalledWith('/search/?q=drive+model');
    expect(mockDisableAnalytics.mock.invocationCallOrder[0]).toBeLessThan(
      mockPush.mock.invocationCallOrder[0]
    );
    await waitFor(() =>
      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    );
  });

  it('does nothing for an empty query', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(screen.getByRole('searchbox'), '   {Enter}');

    expect(mockPush).not.toHaveBeenCalled();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('closes on Escape and returns focus to the icon', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: 'Search' })).toHaveFocus();
  });

  it('closes on Escape without stealing focus that is outside the panel', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    // Focus leaves for nowhere in the page (relatedTarget null), so the
    // panel stays open with focus outside it.
    (document.activeElement as HTMLElement).blur();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() =>
      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: 'Search' })).not.toHaveFocus();
  });

  it('ignores an Escape that a dialog already handled', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    event.preventDefault();
    document.dispatchEvent(event);
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('closes when focus tabs out of the panel', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    fireEvent.blur(screen.getByRole('searchbox'), {
      relatedTarget: screen.getByRole('button', { name: 'Elsewhere' }),
    });
    await waitFor(() =>
      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    );
  });

  it('closes when the icon is pressed again', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.click(screen.getAllByRole('button', { name: 'Search' })[0]);

    await waitFor(() =>
      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('closes on a click or tap outside, but not inside', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    fireEvent.pointerDown(screen.getByRole('searchbox'));
    expect(screen.getByRole('searchbox')).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByText('Outside'));
    await waitFor(() =>
      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    );
  });

  it('never loads the search index', async () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy;
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(screen.getByRole('searchbox'), 'drive');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
