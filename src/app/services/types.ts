/**
 * Service Pricing Types
 * Type definitions for service pricing tables and program comparisons
 */

export interface ProgramTier {
  id: string;
  name: string;
  idealFor: string;
  /**
   * The price as displayed, e.g. "$800", "$1,750+", "Starting at $225/month".
   * Not always monthly: Design and Development tiers are one-time fees. The
   * structured price lives in the offerings catalog (src/lib/offerings).
   */
  priceLabel: string;
  rateNote?: string;
}

export interface ProgramFeature {
  name: string;
  description?: string;
}

/**
 * One feature's value per tier:
 * - true / false: included / not included
 * - a string: partly included, explained by the string (or "available as
 *   add-on…", shown as an add-on)
 * - { included: true, note }: fully included, with a detail such as "2 hours"
 */
export type ComparisonValue =
  | boolean
  | string
  | { included: true; note: string };

export interface ProgramComparison {
  [tierKey: string]: ComparisonValue;
}

export interface ServicePricingData {
  tiers: ProgramTier[];
  features: ProgramFeature[];
  comparison: {
    [featureKey: string]: ProgramComparison;
  };
}

export interface ServicePricing {
  [serviceId: string]: ServicePricingData;
}
