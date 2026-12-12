/**
 * Offerings catalog types: the single source of truth for what Fluxline sells,
 * who can buy it, where it can be delivered, and what it costs.
 *
 * Read by the service pages (tier tables), the Build Your Plan estimator, and
 * structured data. D-ids in comments and `decisions` are the owner's pricing
 * and availability decisions; F-ids are open owner follow-ups, and every
 * placeholder they cover is marked PLACEHOLDER in code.
 *
 * Copy rule (D-012): every visitor-facing string here is written without
 * acronyms ("Microsoft 365", never "M365"). Ids are internal and exempt.
 */

/** "Who are you?" (D-001). */
export type Persona = 'individual' | 'solopreneur' | 'organization';

export const PERSONAS: readonly Persona[] = [
  'individual',
  'solopreneur',
  'organization',
];

/** "Where are you?" (D-009). */
export type Region = 'wasatch-front' | 'united-states' | 'international';

export const REGIONS: readonly Region[] = [
  'wasatch-front',
  'united-states',
  'international',
];

/** Every region inside the United States. */
export const US_REGIONS: readonly Region[] = ['wasatch-front', 'united-states'];

/**
 * How an offering shows up for a persona.
 * - featured: recommended first
 * - available: offered, not pushed
 * - on-request: never recommended; only if the visitor asks (D-006)
 * - lets-talk: shown, but priced in a conversation (D-005, D-008)
 * - coming-soon: shown as not yet available (D-016)
 * - hidden: never shown
 */
export type AvailabilityStatus =
  | 'featured'
  | 'available'
  | 'on-request'
  | 'lets-talk'
  | 'coming-soon'
  | 'hidden';

export interface Availability {
  personas: Record<Persona, AvailabilityStatus>;
  /** Regions the offering can be delivered to. */
  regions: readonly Region[];
}

export type BillingInterval = 'month' | 'year';

export type CommitmentTerm =
  | 'month-to-month'
  | '3-month'
  | '6-month'
  | '12-month';

export type PriceUnit =
  | 'session'
  | 'hour'
  | 'page'
  | 'user'
  | 'computer'
  | 'piece'
  | 'visit'
  | 'set';

/** A monthly price for a longer commitment (Personal Training, IT Support). */
export interface TermPrice {
  term: Exclude<CommitmentTerm, 'month-to-month'>;
  amount: number;
}

/**
 * A structured price. One-time prices (fixed, range, from) are paid once;
 * recurring and per-unit-with-interval prices repeat.
 */
export type Price =
  /** One-time, exact. */
  | { kind: 'fixed'; amount: number }
  /** One-time estimate range (scope varies). */
  | { kind: 'range'; min: number; max: number }
  /** One-time, open-ended ("From $2,000"). */
  | { kind: 'from'; amount: number }
  /**
   * Repeats every interval. `amount` is the month-to-month price; `terms` are
   * cheaper prices for longer commitments. `from` marks an open-ended price
   * ("From $1,000/month").
   */
  | {
      kind: 'recurring';
      amount: number;
      interval: BillingInterval;
      terms?: readonly TermPrice[];
      from?: boolean;
    }
  /** Per unit: "$100/session", "$25/user/month". */
  | {
      kind: 'per-unit';
      amount: number;
      unit: PriceUnit;
      interval?: BillingInterval;
    }
  /** Priced in a conversation: custom quote. */
  | { kind: 'quote' }
  | { kind: 'coming-soon' }
  | { kind: 'pay-what-you-can' }
  /** Sold on the Fluxline Store at a price this site doesn't know yet. */
  | { kind: 'see-store' };

export type PriceKind = Price['kind'];

/**
 * One price in a dated schedule. `from` is inclusive, `until` exclusive, both
 * ISO dates (YYYY-MM-DD, interpreted as midnight UTC).
 */
export interface DatedPrice {
  price: Price;
  from?: string;
  until?: string;
  /** Visitor-facing label for this window, e.g. "Pre-order price". */
  label?: string;
}

/** A price that never changes, or a dated schedule of prices. */
export type PriceSchedule = Price | readonly DatedPrice[];

/** Legacy display strings kept so existing pages render exactly as before. */
export interface DisplayOverride {
  /** Replaces the formatted price, e.g. "Starting at $225/month". */
  price?: string;
  /** Shown under the price, e.g. "(Varies by term length)". */
  note?: string;
}

export interface Tier {
  id: string;
  name: string;
  idealFor: string;
  price: PriceSchedule;
  display?: DisplayOverride;
  /** Short visitor-facing list of what's included. */
  includes?: readonly string[];
  timelineWeeks?: { min: number; max: number };
  revisionRounds?: number;
  /** Users covered by a flat plan and the monthly price of each extra user (D-025). */
  users?: { included: number; max: number; extraUserMonthly: number };
  /** Support or edit hours included each month. */
  includedHoursPerMonth?: number;
  /** Narrows the offering's availability for this tier only. */
  regions?: readonly Region[];
  personas?: Partial<Record<Persona, AvailabilityStatus>>;
  /** Last day (exclusive, ISO date) this tier is sold. */
  availableUntil?: string;
  /** Visitor-facing group for long option lists (e.g. "Digital editions"). */
  group?: string;
  /** Store items: the path on the Fluxline Store (e.g. "/book"). */
  storePath?: string;
  /** Visitor-facing notes about this tier only. */
  notes?: readonly string[];
  /** Permanent badges such as "MOST POPULAR" (never time-limited). */
  badges?: readonly string[];
}

export interface AddOn {
  id: string;
  name: string;
  description?: string;
  price: PriceSchedule;
  /** Tiers this add-on applies to. Omit for all tiers. */
  tierIds?: readonly string[];
  regions?: readonly Region[];
  /** Starts a monthly plan (the IT Assessment, the setup package). */
  startsPlan?: boolean;
  /** Its cost is credited toward the monthly plan (D-024). */
  creditedTowardPlan?: boolean;
  availableUntil?: string;
}

/** Informational rates (hourly, after-hours, transportation). Not selectable. */
export interface Rate {
  id: string;
  name: string;
  price: Price;
  note?: string;
  regions?: readonly Region[];
}

/** How the visitor pays: invoiced by Fluxline, or checkout on the Fluxline Store. */
export type Channel = 'invoice' | 'store';

export type OfferingId =
  | 'design'
  | 'development'
  | 'website-care'
  | 'personal-training'
  | 'corporate-wellness'
  | 'resonance-core-coaching'
  | 'identity-in-motion'
  | 'mentoring'
  | 'consulting'
  | 'workshops-speaking'
  | 'resonance-core-cohorts'
  | 'it-support'
  | 'azure-management'
  | 'it-hours'
  | 'resonance-core-products'
  | 'resonance-core-teams';

export interface Offering {
  id: OfferingId;
  name: string;
  /** One visitor-facing sentence. */
  summary: string;
  channel: Channel;
  /** The `SERVICE_CATEGORIES` id whose page presents this offering, if any. */
  serviceId?: string;
  availability: Availability;
  tiers: readonly Tier[];
  addOns?: readonly AddOn[];
  rates?: readonly Rate[];
  /** Offerings that must be in the plan for this one to be added. */
  requires?: readonly OfferingId[];
  /** Visitor-facing payment terms, e.g. "50% deposit, 50% on delivery." */
  paymentTerms?: string;
  /** Visitor-facing notes shown with the offering in a plan. */
  notes?: readonly string[];
  /** Decision ids this entry implements, for traceability. */
  decisions: readonly string[];
}
