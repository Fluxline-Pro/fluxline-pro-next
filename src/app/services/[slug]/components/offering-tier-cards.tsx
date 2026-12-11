'use client';

import React from 'react';
import FxCard from '@/theme/components/dsm/FxCard';
import { describeItemPrice, type Offering } from '@/lib/offerings';
import { getStorefrontUrl } from '@/lib/integrations/config';

/**
 * A grid of cards, one per tier of an offering: name, price (with the
 * 12-month price or a note underneath), who it's for, and what's included.
 * Prices come from the offerings catalog (src/lib/offerings); store items
 * link to the Fluxline Store instead of showing a figure.
 */
export function OfferingTierCards({
  offering,
  at,
}: {
  offering: Offering;
  /** Date for dated prices. Defaults to now. */
  at?: Date;
}) {
  return (
    <ul
      aria-label={`${offering.name} options`}
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 16,
      }}
    >
      {offering.tiers.map((tier) => {
        const { price, note, href } = describeItemPrice(
          offering,
          tier,
          getStorefrontUrl(),
          at
        );
        return (
          <li key={tier.id} style={{ display: 'flex' }}>
            <FxCard
              variant='standard'
              style={{
                padding: '20px 22px',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: 'var(--fx-body-size)',
                  fontWeight: 700,
                  color: 'var(--fx-text-heading)',
                }}
              >
                {tier.name}
              </h3>
              <p
                style={{
                  margin: 0,
                  color: 'var(--fx-accent)',
                  fontWeight: 700,
                  fontSize: 'var(--fx-body-size)',
                }}
              >
                {href ? (
                  <a
                    href={href}
                    target='_blank'
                    rel='noopener noreferrer'
                    style={{ color: 'inherit' }}
                  >
                    {price}
                  </a>
                ) : (
                  price
                )}
              </p>
              {note && (
                <p
                  style={{
                    margin: 0,
                    color: 'var(--fx-text-faint)',
                    fontSize: 'var(--fx-meta-size)',
                    fontStyle: 'italic',
                  }}
                >
                  {note}
                </p>
              )}
              <p
                style={{
                  margin: 0,
                  color: 'var(--fx-text-muted)',
                  fontSize: 'var(--fx-body-sm-size)',
                  lineHeight: 'var(--fx-body-sm-leading)',
                }}
              >
                {tier.idealFor}
              </p>
              {tier.includes && tier.includes.length > 0 && (
                <ul
                  style={{
                    margin: '4px 0 0',
                    paddingLeft: 18,
                    listStyle: 'disc',
                    color: 'var(--fx-text-body)',
                    fontSize: 'var(--fx-body-sm-size)',
                    lineHeight: 'var(--fx-body-sm-leading)',
                  }}
                >
                  {tier.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </FxCard>
          </li>
        );
      })}
    </ul>
  );
}
