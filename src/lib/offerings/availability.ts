/**
 * Who can see what, and where it can be delivered (D-003, D-005 … D-010,
 * D-014 … D-016).
 */

import { isRetired } from './price';
import type {
  AddOn,
  AvailabilityStatus,
  Offering,
  Persona,
  Region,
  Tier,
} from './types';

/** Statuses that put an offering on screen (everything but hidden). */
export function isShown(status: AvailabilityStatus): boolean {
  return status !== 'hidden';
}

/** Statuses the plan may recommend on its own (D-006: never on-request). */
export function isRecommendable(status: AvailabilityStatus): boolean {
  return status === 'featured' || status === 'available';
}

/** Statuses a visitor can add to a plan with a price (not let's-talk or coming soon). */
export function isSelectable(status: AvailabilityStatus): boolean {
  return (
    status === 'featured' || status === 'available' || status === 'on-request'
  );
}

/** The offering's status for a persona, or hidden if it can't be delivered to the region. */
export function offeringStatus(
  offering: Offering,
  persona: Persona,
  region?: Region
): AvailabilityStatus {
  if (region && !offering.availability.regions.includes(region)) {
    return 'hidden';
  }
  return offering.availability.personas[persona];
}

/**
 * The tier's status: the offering's status, narrowed by the tier's own
 * persona/region limits and its "sold until" date.
 */
export function tierStatus(
  offering: Offering,
  tier: Tier,
  persona: Persona,
  region?: Region,
  at: Date = new Date()
): AvailabilityStatus {
  if (isRetired(tier.availableUntil, at)) return 'hidden';
  if (region && tier.regions && !tier.regions.includes(region)) return 'hidden';
  const offeringLevel = offeringStatus(offering, persona, region);
  if (offeringLevel === 'hidden') return 'hidden';
  return tier.personas?.[persona] ?? offeringLevel;
}

/** True when an add-on can be offered with this tier, in this region, on this date. */
export function addOnApplies(
  addOn: AddOn,
  tierId: string,
  region?: Region,
  at: Date = new Date()
): boolean {
  if (isRetired(addOn.availableUntil, at)) return false;
  if (addOn.tierIds && !addOn.tierIds.includes(tierId)) return false;
  if (region && addOn.regions && !addOn.regions.includes(region)) return false;
  return true;
}

/** Offerings shown to a persona in a region, in catalog order. */
export function visibleOfferings(
  offerings: readonly Offering[],
  persona: Persona,
  region?: Region
): Offering[] {
  return offerings.filter((o) => isShown(offeringStatus(o, persona, region)));
}
