/**
 * White-paper promo codes (D-040). Each white paper offers "up to" a
 * percentage off when mentioned at booking. In the plan, a code applies that
 * percentage to the first project (one-time prices) or the first month
 * (monthly prices) of the offerings its white paper covers.
 *
 * PLACEHOLDER codes (F-024): the owner hasn't chosen codes yet. Change them
 * here; nothing else depends on the strings.
 */

import type { OfferingId } from '../offerings';

export interface Promo {
  code: string;
  /** Visitor-facing name of the offer. */
  label: string;
  percentOff: number;
  offeringIds: OfferingId[];
}

export const PROMOS: readonly Promo[] = [
  {
    code: 'WEBSCROLL25',
    label: 'Web Development white paper offer',
    percentOff: 25,
    offeringIds: ['development'],
  },
  {
    code: 'DESIGNSCROLL25',
    label: 'Brand & Experience Design white paper offer',
    percentOff: 25,
    offeringIds: ['design'],
  },
  {
    code: 'STRATEGYSCROLL25',
    label: 'Business Strategy white paper offer',
    percentOff: 25,
    offeringIds: ['consulting'],
  },
  {
    code: 'RESONANCESCROLL20',
    label: 'Resonance Core Framework™ white paper offer',
    percentOff: 20,
    offeringIds: ['resonance-core-coaching'],
  },
  {
    code: 'MENTORSCROLL20',
    label: 'Mentoring & Education white paper offer',
    percentOff: 20,
    offeringIds: ['mentoring'],
  },
  {
    code: 'TRAININGSCROLL15',
    label: 'Personal Training white paper offer',
    percentOff: 15,
    offeringIds: ['personal-training'],
  },
];

/** Finds a promo by code, ignoring case and surrounding spaces. */
export function findPromo(code: string | undefined): Promo | undefined {
  if (!code) return undefined;
  const normalized = code.trim().toUpperCase();
  return PROMOS.find((p) => p.code === normalized);
}
