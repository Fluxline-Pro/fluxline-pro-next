/**
 * Build Your Plan: types for answers, the plan, and its estimate.
 *
 * Answers follow the Build Your Plan question tree. The plan is
 * a list of items drawn from the offerings catalog (src/lib/offerings).
 */

import type { CommitmentTerm, OfferingId, Persona, Region } from '../offerings';

export type YesNoUnsure = 'yes' | 'no' | 'not-sure';

/** Team/Org size bands (D-002). */
export type TeamSize = '2-10' | '11-50' | '51-250' | '250+';

/** The five question areas (D-011). */
export type AreaId = 'brand-web' | 'tech' | 'strategy' | 'identity' | 'body';

export type DesignNeed =
  | 'logo'
  | 'style-guide'
  | 'pitch-deck'
  | 'custom-artwork'
  | 'website-design'
  | 'app-design'
  | 'social'
  | 'print';

export type SiteFeature =
  | 'blog'
  | 'booking'
  | 'payments'
  | 'client-login'
  | 'forms'
  | 'connect-tools';

export type TechSituation =
  | 'setup'
  | 'move'
  | 'monthly'
  | 'security'
  | 'one-time';

export type Stage =
  | 'idea'
  | 'launching'
  | 'growing'
  | 'established'
  | 'reinventing';

export type Friction = 'offers' | 'processes' | 'tools' | 'team' | 'growth';

/** Area A: Brand & Web (question tree A.0–A.9). */
export interface BrandWebAnswers {
  need: 'brand' | 'website' | 'both' | 'neither';
  hasLogo?: 'no' | 'refresh' | 'happy';
  hasGuidelines?: 'yes' | 'partly' | 'no';
  designNeeds?: readonly DesignNeed[];
  timing?: 'asap' | 'soon' | 'no-rush';
  hasWebsite?: 'no' | 'improve' | 'replace';
  siteType?: 'simple' | 'full' | 'web-app' | 'store' | 'not-sure';
  features?: readonly SiteFeature[];
  updates?: 'me' | 'you' | 'not-sure';
  hasDomain?: YesNoUnsure;
}

/** Area B: Tech & IT (B.0–B.5). */
export interface TechAnswers {
  need: YesNoUnsure;
  situation?: readonly TechSituation[];
  platform?:
    | 'microsoft-365'
    | 'google-workspace'
    | 'web-host'
    | 'nothing'
    | 'not-sure';
  users?: number;
  devices?: number;
  azure?: 'yes' | 'planning' | 'no' | 'not-sure';
  compliance?: readonly ('healthcare' | 'cyber-insurance' | 'other' | 'none')[];
}

/** Area C: Strategy & Systems (C.0–C.3). */
export interface StrategyAnswers {
  need: YesNoUnsure;
  friction?: readonly Friction[];
  stage?: Stage;
  carryOut?: 'plan-only' | 'plan-and-help' | 'not-sure';
}

/** Area D: Identity & Growth (D.0–D.4). */
export interface IdentityAnswers {
  stuck: YesNoUnsure;
  clarity?: YesNoUnsure;
  healthFocus?: 'yes' | 'partly' | 'no';
  style?: 'own' | 'guided' | 'coach' | 'mentoring';
  formats?: readonly ('read' | 'listen' | 'write')[];
  community?: boolean;
}

/** Area E: Body (E.0–E.4). */
export interface BodyAnswers {
  need: YesNoUnsure;
  goal?: 'stronger' | 'muscle' | 'pain' | 'weight' | 'health';
  mode?: 'in-person' | 'online' | 'both' | 'not-sure';
  commitment?: 'single' | 'monthly';
  nutrition?: 'yes' | 'basic' | 'no';
}

export interface PlanAnswers {
  persona: Persona;
  region: Region;
  /** Team/Org only. */
  teamSize?: TeamSize;
  brandWeb?: BrandWebAnswers;
  tech?: TechAnswers;
  strategy?: StrategyAnswers;
  identity?: IdentityAnswers;
  body?: BodyAnswers;
  /** Team/Org: "Interested in a wellness program for your team?" */
  teamWellness?: boolean;
}

/** An add-on chosen for a plan item, with a quantity for per-unit prices. */
export interface PlanAddOn {
  id: string;
  quantity?: number;
}

/** One thing in the plan: an offering's tier (or only its add-ons), with choices. */
export interface PlanItem {
  offeringId: OfferingId;
  /** Omit for add-on-only items, like the IT Assessment on its own. */
  tierId?: string;
  /** Commitment for recurring prices. Defaults to month-to-month. */
  term?: CommitmentTerm;
  /** Units for per-unit tier prices (sessions). Defaults to 1. */
  quantity?: number;
  /** People covered by an IT plan (D-025). */
  users?: number;
  /** Computers, for per-computer add-ons. */
  devices?: number;
  addOns?: PlanAddOn[];
  /** How it got into the plan. */
  source: 'recommended' | 'suggested' | 'visitor';
}

export interface PlanSelection {
  items: PlanItem[];
  /** White-paper promo code. */
  promoCode?: string;
  /** Rush delivery for Design and Development (+25%). */
  rush?: boolean;
}

/** Everything the engine needs to know besides the selection. */
export interface PlanContext {
  persona: Persona;
  region: Region;
  teamSize?: TeamSize;
  answers?: PlanAnswers;
  /** Date for dated prices and the estimate's validity. Defaults to now. */
  at?: Date;
}

/**
 * An amount that may be a range. `open` means "or more" (a "from" price).
 * Equal min and max means an exact amount.
 */
export interface Money {
  min: number;
  max: number;
  open?: boolean;
}

export type Cadence = 'one-time' | 'monthly';

/** Why a line has no dollar amount. */
export type LineStatus =
  | 'quote'
  | 'lets-talk'
  | 'coming-soon'
  | 'see-store'
  | 'pay-what-you-can';

export interface LineItem {
  /** Stable key, e.g. "it-support/signature" or "it-support/+assessment". */
  key: string;
  /** Index of the plan item this line came from. */
  itemIndex?: number;
  offeringId: OfferingId;
  tierId?: string;
  addOnId?: string;
  /** Visitor-facing name. */
  label: string;
  /** Visitor-facing detail, e.g. "Up to 5 users + 7 more × $25". */
  detail?: string;
  channel: 'invoice' | 'store';
  cadence: Cadence;
  /**
   * Undefined when the line has no dollar amount (see `status`). Store lines
   * never carry an amount: their price lives on the Fluxline Store.
   */
  amount?: Money;
  status?: LineStatus;
  /** Visitor-facing price, e.g. "$424/month", "Custom quote". */
  priceText: string;
  /** Store lines only: the product's path on the Fluxline Store. */
  storePath?: string;
}

/**
 * A savings, credit, surcharge, or promo. Negative amounts are savings.
 * - `one-time` and `monthly` change those totals.
 * - `first-year` changes only the first-year total (e.g. the assessment credit,
 *   or a free first month), not what's paid up front or every month.
 */
export interface Adjustment {
  key: string;
  ruleId: string;
  label: string;
  appliesTo: 'one-time' | 'monthly' | 'first-year';
  amount: Money;
}

export interface TimelinePhase {
  key: string;
  label: string;
  /** Weeks, or undefined for ongoing (monthly services). */
  weeks?: { min: number; max: number };
  /** Phases with the same order run side by side. */
  order: number;
}

export interface Estimate {
  lines: LineItem[];
  adjustments: Adjustment[];
  totals: {
    /** Invoiced by Fluxline, paid once (after one-time adjustments). */
    oneTime: Money;
    /** Invoiced by Fluxline, every month (after monthly adjustments). */
    monthly: Money;
    /** oneTime + 12 × monthly + first-year adjustments. */
    firstYear: Money;
  };
  /**
   * Some invoiced lines are custom quotes, coming soon, or let's talk. Store
   * lines never count: they always point to the Fluxline Store.
   */
  hasUnpricedLines: boolean;
  /** Visitor-facing notes, e.g. Microsoft 365 licenses (D-022). */
  notes: string[];
  /** Items removed because they can't be offered here. */
  removed: {
    offeringId: OfferingId;
    tierId?: string;
    reason: string;
    itemIndex?: number;
  }[];
  /** 250+ teams: no estimate, a conversation instead (D-002). */
  letsTalk?: 'large-organization';
  timeline: TimelinePhase[];
  /** ISO date the estimate is valid until (30 days). */
  validUntil: string;
}

/** What a suggestion does when accepted. */
export type SuggestionAction =
  /** Add an item; `replaces` names an item it takes the place of (down-sells). */
  | {
      type: 'add';
      item: PlanItem;
      /** Items it takes the place of (down-sells, bundles). */
      replaces?: ItemRef | ItemRef[];
    }
  | {
      type: 'swap-tier';
      offeringId: OfferingId;
      fromTierId: string;
      toTierId: string;
    }
  | {
      type: 'add-on';
      offeringId: OfferingId;
      addOn: PlanAddOn;
      /** The item (by tier) that takes the add-on; defaults to the offering's first item. */
      targetTierId?: string;
      /** Items the add-on takes the place of (e.g. a standalone Companion). */
      replaces?: ItemRef[];
    }
  | { type: 'resources'; resources: FreeResource[] };

/** Points at a plan item by offering (and tier). */
export interface ItemRef {
  offeringId: OfferingId;
  tierId?: string;
}

export type FreeResource =
  | 'conversation'
  | 'preview-pdf'
  | 'podcast'
  | 'newsletter';

export interface Suggestion {
  /** Rule number from the accepted table (1–17). */
  ruleId: number;
  title: string;
  /** Visitor-facing "why". */
  because: string;
  action: SuggestionAction;
  /** Visitor-facing price of what's suggested, when it has one. */
  priceText?: string;
}
