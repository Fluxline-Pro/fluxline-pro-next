import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import PreorderBar from './PreorderBar';
import { RCF_STORE_BOOK_URL } from '@/lib/resonanceCore';

describe('PreorderBar', () => {
  it('announces that the book is out now', () => {
    render(<PreorderBar />);

    const bar = screen.getByRole('complementary', { name: 'Book out now' });
    expect(
      within(bar).getByText('The RCF book is out now')
    ).toBeInTheDocument();
    expect(
      within(bar).getByText('Volume 1 is available on the Fluxline Store')
    ).toBeInTheDocument();
  });

  it("links to the book's page on the store", () => {
    render(<PreorderBar />);

    const link = screen.getByRole('link', { name: /Go to Store/ });
    expect(link).toHaveAttribute('href', RCF_STORE_BOOK_URL);
    expect(RCF_STORE_BOOK_URL).toMatch(/\/book$/);
  });
});
