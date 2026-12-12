/**
 * Adapter: offerings catalog tiers → the ProgramTier rows the existing tier
 * table and comparison modal render.
 *
 * Uses each tier's legacy display strings when present, so published pages
 * render exactly as before; otherwise formats the structured price.
 */

import { formatPrice, resolvePrice } from '@/lib/offerings';
import type { Offering } from '@/lib/offerings';
import type { ProgramTier } from './types';

/** A feature name as its key in a comparison map ("What's Included"). */
export const featureToKey = (featureName: string): string =>
  featureName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/**
 * Tier rows for an invoiced offering. Store items never show a figure on this
 * site (see `describeItemPrice`), so they have no tier table.
 */
export function toProgramTiers(
  offering: Offering,
  at: Date = new Date()
): ProgramTier[] {
  if (offering.channel === 'store') {
    throw new Error(
      `${offering.id} is sold on the Fluxline Store and has no tier table`
    );
  }
  return offering.tiers.map((tier) => {
    const price = resolvePrice(tier.price, at);
    const row: ProgramTier = {
      id: tier.id,
      name: tier.name,
      idealFor: tier.idealFor,
      priceLabel: tier.display?.price ?? (price ? formatPrice(price) : ''),
    };
    if (tier.display?.note) row.rateNote = tier.display.note;
    return row;
  });
}
