import React from 'react';
import { render, screen } from '@testing-library/react';
import { RelatedServices } from './related-services';

const titles = () =>
  screen.getAllByRole('link').map((link) => link.getAttribute('href'));

describe('RelatedServices', () => {
  it('points IT Support at Web Development, Consulting, and Design', () => {
    render(<RelatedServices currentServiceId='it-support' />);
    expect(titles()).toEqual([
      '/services/development',
      '/services/consulting',
      '/services/design',
    ]);
  });

  it('keeps the default (first three other services) everywhere else', () => {
    render(<RelatedServices currentServiceId='design' />);
    expect(titles()).toEqual([
      '/services/development',
      '/services/personal-training',
      '/services/resonance-core',
    ]);
  });
});
