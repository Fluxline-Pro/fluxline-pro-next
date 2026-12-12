'use client';

import React from 'react';
import { WEBSITE_CARE } from '@/lib/offerings';
import { OfferingTierCards } from './offering-tier-cards';

/**
 * Website Care Plans on the Development page (Slice 1, D-040): monthly care
 * after launch. Prices from the offerings catalog.
 */
export function WebsiteCarePlans() {
  return (
    <section
      aria-labelledby='website-care-plans'
      style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
    >
      <h2
        id='website-care-plans'
        style={{
          color: 'var(--fx-accent)',
          fontSize: 'var(--fx-h2-size)',
          fontWeight: 700,
          margin: 0,
        }}
      >
        {WEBSITE_CARE.name}
      </h2>
      <p
        style={{
          color: 'var(--fx-text-body)',
          fontSize: 'var(--fx-body-size)',
          lineHeight: 1.7,
          margin: 0,
        }}
      >
        {WEBSITE_CARE.summary} {WEBSITE_CARE.paymentTerms}
      </p>
      <OfferingTierCards offering={WEBSITE_CARE} />
      {[
        ...(WEBSITE_CARE.notes ?? []),
        'Available for businesses in the United States.',
      ].map((note) => (
        <p
          key={note}
          style={{
            color: 'var(--fx-text-muted)',
            fontSize: 'var(--fx-body-sm-size)',
            margin: 0,
          }}
        >
          {note}
        </p>
      ))}
    </section>
  );
}
