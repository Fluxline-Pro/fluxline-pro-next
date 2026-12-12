import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProgramTiersTable } from './ProgramTiersTable';
import { ProgramComparisonModal } from './ProgramComparisonModal';
import { SERVICE_PRICING } from '@/app/services/pricing-data';

jest.mock('@/components/Modal', () => ({
  Modal: ({
    children,
    isOpen,
  }: {
    children: React.ReactNode;
    isOpen: boolean;
  }) => (isOpen ? <div role='dialog'>{children}</div> : null),
}));

describe('ProgramTiersTable', () => {
  it('labels the price column "Price", not "Monthly Rate" (D-045)', () => {
    render(<ProgramTiersTable tiers={SERVICE_PRICING.design.tiers} />);
    expect(
      screen.getByRole('columnheader', { name: 'Price' })
    ).toBeInTheDocument();
    expect(screen.queryByText('Monthly Rate')).toBeNull();
  });
});

describe('ProgramComparisonModal', () => {
  it('shows an included-with-note value as included, with its note', () => {
    render(
      <ProgramComparisonModal
        isOpen
        onClose={() => {}}
        pricingData={SERVICE_PRICING['it-support']}
      />
    );
    // Desktop table and phone list both render (CSS picks one).
    expect(screen.getAllByText('2 hours').length).toBeGreaterThan(0);
    const hoursCells = screen
      .getAllByText('4 hours')
      .map((note) => note.parentElement?.textContent ?? '');
    expect(hoursCells.some((text) => text.includes('Included'))).toBe(true);
  });
});
