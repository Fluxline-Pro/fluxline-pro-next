/**
 * Offerings catalog: public entry point.
 */

export * from './types';
export * from './price';
export * from './display';
export * from './availability';
export * from './validate';
export * from './catalog';

import { OFFERINGS } from './catalog';
import type { Offering, OfferingId, Tier } from './types';

export function getOffering(id: OfferingId): Offering {
  const offering = OFFERINGS.find((o) => o.id === id);
  if (!offering) throw new Error(`Unknown offering "${id}"`);
  return offering;
}

export function getTier(offeringId: OfferingId, tierId: string): Tier {
  const tier = getOffering(offeringId).tiers.find((t) => t.id === tierId);
  if (!tier) throw new Error(`Unknown tier "${offeringId}/${tierId}"`);
  return tier;
}
