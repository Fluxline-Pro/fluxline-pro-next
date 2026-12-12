import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { ItSupportDetails } from './it-support-details';
import { WebsiteCarePlans } from './website-care-plans';

// jsdom has no IntersectionObserver; render reveals as plain wrappers.
jest.mock('@/theme/components/dsm/FxReveal', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid='reveal'>{children}</div>
  ),
}));

describe('ItSupportDetails (Slice 1)', () => {
  beforeEach(() => {
    render(<ItSupportDetails />);
  });

  it('has one heading per section, in order', () => {
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    ).toEqual([
      'How It Starts',
      'What Your Plan Covers',
      'Azure Management',
      'Plan Add-ons',
      'Hourly Rates & Prepaid Hours',
      'Support Hours & Response Times',
      'Commitment & Cancellation',
      'What We Don’t Do',
    ]);
  });

  it('reveals each section on its own, so tall pages still appear on phones', () => {
    // FxReveal waits for 12% of its element to be on screen. One wrapper around
    // the whole page (about 9,000px tall on a phone) would never reveal.
    const reveals = screen.getAllByTestId('reveal');
    expect(reveals).toHaveLength(8);
    for (const reveal of reveals) {
      expect(within(reveal).getAllByRole('heading', { level: 2 })).toHaveLength(
        1
      );
    }
  });

  it('shows the assessment and the setup package with their prices (D-019, D-036)', () => {
    const start = screen.getByRole('region', { name: 'How It Starts' });
    expect(within(start).getByText('IT Assessment')).toBeInTheDocument();
    expect(within(start).getByText('$299')).toBeInTheDocument();
    expect(
      within(start).getByText('Business Email & Microsoft 365 Setup')
    ).toBeInTheDocument();
    expect(within(start).getByText('$349')).toBeInTheDocument();
  });

  it('shows Azure Management at $99 and $199 a month (D-026)', () => {
    const azure = screen.getByRole('region', { name: 'Azure Management' });
    expect(within(azure).getByText('$99/month')).toBeInTheDocument();
    expect(within(azure).getByText('$199/month')).toBeInTheDocument();
    expect(within(azure).getByText('Custom quote')).toBeInTheDocument();
    expect(
      within(azure).getByText(
        'Azure usage is billed by Microsoft directly to you.'
      )
    ).toBeInTheDocument();
  });

  it('shows the hourly rates and prepaid blocks (D-021, D-027, D-028)', () => {
    const rates = screen.getByRole('region', {
      name: 'Hourly Rates & Prepaid Hours',
    });
    for (const price of [
      '$149/hour',
      '$125/hour',
      '$199/hour',
      '$95/visit',
      '$695',
      '$1,290',
      '$2,380',
    ]) {
      expect(within(rates).getByText(price)).toBeInTheDocument();
    }
  });

  it('publishes response-time targets as an accessible table (D-034)', () => {
    const table = screen.getByRole('table', {
      name: /Response-time targets during business hours/,
    });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((c) => c.textContent)
    ).toEqual(['Priority', 'Starter', 'Signature', 'Premium']);
    const urgent = within(table).getByRole('row', { name: /Urgent/ });
    expect(
      within(urgent)
        .getAllByRole('cell')
        .map((c) => c.textContent)
    ).toEqual(['4 business hours', '2 business hours', '1 business hour']);
  });

  it('promises account ownership and states what is not offered (D-029, D-033)', () => {
    expect(
      screen.getByText('You always own your accounts')
    ).toBeInTheDocument();
    const notOffered = screen.getByRole('region', { name: 'What We Don’t Do' });
    expect(within(notOffered).getByText('Hardware repair')).toBeInTheDocument();
  });

  it('uses no acronyms anywhere on the page (D-012)', () => {
    expect(document.body.textContent).not.toMatch(
      /\b(M365|O365|MSP|SLA|SMB|MFA|US|vCIO)\b/
    );
  });
});

describe('WebsiteCarePlans (Slice 1)', () => {
  it('shows the three Care Plans with monthly and 12-month prices (D-040)', () => {
    render(<WebsiteCarePlans />);
    const region = screen.getByRole('region', { name: 'Website Care Plans' });
    expect(
      within(region)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent)
    ).toEqual(['Care Essentials', 'Care Plus', 'Care Pro']);
    for (const text of [
      '$59/month',
      '$129/month',
      '$249/month',
      '$53/month with a 12-month agreement',
      '$116/month with a 12-month agreement',
      '$224/month with a 12-month agreement',
      'First month free when added to a website project.',
      'Available for businesses in the United States.',
    ]) {
      expect(within(region).getByText(text)).toBeInTheDocument();
    }
  });
});
