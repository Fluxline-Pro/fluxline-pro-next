/**
 * Build Your Plan: the estimate. Turns a plan into priced lines, adjustments
 * (savings, credits, rush), and totals, using only the offerings catalog for
 * prices and availability. Prices resolve on `ctx.at` (default: now), so a
 * dated price change takes effect without a rebuild.
 *
 * Store products never carry a figure: their lines point to the Fluxline
 * Store, and the totals cover invoiced services only.
 */

import {
  addOnApplies,
  amountForTerm,
  formatPrice,
  getOffering,
  offeringStatus,
  resolvePrice,
  tierStatus,
  type AddOn,
  type Offering,
  type Price,
  type Tier,
} from '../offerings';
import { computeAdjustments } from './savings';
import { buildTimeline } from './timeline';
import { add, exact, formatMoney, range, sum, times, ZERO } from './money';
import type {
  Cadence,
  Estimate,
  LineItem,
  LineStatus,
  Money,
  PlanContext,
  PlanItem,
  PlanSelection,
} from './types';

/** The note added when a plan has store items (the plan UI shows its own callout). */
export const STORE_NOTE =
  'Store items are bought on the Fluxline Store, separately from services.';

export { ESTIMATE_DISCLAIMER } from './disclaimer';

export const ESTIMATE_VALID_DAYS = 30;

/** Development includes custom website design, so this add-on would overlap. */
const OVERLAPPING_DESIGN_ADD_ONS = ['website-design'];

const TERM_DETAIL: Record<string, string> = {
  '3-month': '3-month commitment',
  '6-month': '6-month commitment',
  '12-month': '12-month commitment',
};

type Priced = {
  cadence: Cadence;
  amount?: Money;
  status?: LineStatus;
  priceText: string;
};

/** Prices a catalog price for a quantity and commitment term. */
function priceLine(
  price: Price | undefined,
  opts: { quantity?: number; term?: PlanItem['term'] } = {}
): Priced {
  const qty = opts.quantity ?? 1;
  // An invoiced item with no price on the date (store items never get here).
  if (!price)
    return { cadence: 'one-time', status: 'quote', priceText: 'Custom quote' };
  switch (price.kind) {
    case 'fixed': {
      const amount = exact(price.amount * qty);
      return { cadence: 'one-time', amount, priceText: formatMoney(amount) };
    }
    case 'range': {
      const amount = range(price.min * qty, price.max * qty);
      return { cadence: 'one-time', amount, priceText: formatMoney(amount) };
    }
    case 'from': {
      const amount = range(price.amount * qty, price.amount * qty, true);
      return { cadence: 'one-time', amount, priceText: formatMoney(amount) };
    }
    case 'recurring': {
      const monthly =
        amountForTerm(price, opts.term) *
        (price.interval === 'year' ? 1 / 12 : 1);
      const amount = range(monthly * qty, monthly * qty, Boolean(price.from));
      return {
        cadence: 'monthly',
        amount,
        priceText: formatMoney(amount, 'monthly'),
      };
    }
    case 'per-unit': {
      const amount = exact(price.amount * qty);
      const cadence: Cadence = price.interval ? 'monthly' : 'one-time';
      return { cadence, amount, priceText: formatMoney(amount, cadence) };
    }
    case 'quote':
    case 'coming-soon':
    case 'pay-what-you-can':
    case 'see-store':
      return {
        cadence: 'one-time',
        status: price.kind,
        priceText: formatPrice(price),
      };
  }
}

/** Quantity for a per-unit add-on: users for "per user", computers for "per computer". */
function addOnQuantity(
  addOn: AddOn,
  item: PlanItem,
  requested?: number
): number {
  const price = Array.isArray(addOn.price) ? undefined : (addOn.price as Price);
  if (price?.kind === 'per-unit') {
    if (price.unit === 'user') return requested ?? item.users ?? 1;
    if (price.unit === 'computer') return requested ?? item.devices ?? 1;
  }
  return requested ?? 1;
}

/** A store line: no amount, just a pointer to the product on the Fluxline Store. */
function storeLine(
  storePath: string | undefined
): Priced & { storePath?: string } {
  return {
    cadence: 'one-time',
    status: 'see-store',
    priceText: formatPrice({ kind: 'see-store' }),
    ...(storePath ? { storePath } : {}),
  };
}

/** Tiers removed from the catalog, so saved plans that hold them read well. */
const RETIRED_TIER_NAMES: Record<string, string> = {
  'resonance-core-products/everything-bundle': 'Everything Bundle',
};

function tierLine(
  offering: Offering,
  tier: Tier,
  item: PlanItem,
  at: Date
): LineItem {
  if (offering.channel === 'store')
    return {
      key: `${offering.id}/${tier.id}`,
      offeringId: offering.id,
      tierId: tier.id,
      label: tier.name,
      channel: offering.channel,
      ...storeLine(tier.storePath),
    };
  const price = resolvePrice(tier.price, at);
  const base: Omit<LineItem, 'cadence' | 'priceText'> = {
    key: `${offering.id}/${tier.id}`,
    offeringId: offering.id,
    tierId: tier.id,
    label: tier.name,
    channel: offering.channel,
  };

  // IT plans: flat price for the included users, + each extra user (D-025).
  if (tier.users && price?.kind === 'recurring') {
    const users = Math.max(1, item.users ?? tier.users.included);
    if (users > tier.users.max) {
      return {
        ...base,
        cadence: 'monthly',
        status: 'quote',
        priceText: 'Custom quote',
        detail: `Teams of more than ${tier.users.max} people receive a custom quote.`,
      };
    }
    const extra = Math.max(0, users - tier.users.included);
    const planAmount = amountForTerm(price, item.term);
    const amount = exact(planAmount + extra * tier.users.extraUserMonthly);
    const termNote = item.term === '12-month' ? ' (12-month agreement)' : '';
    return {
      ...base,
      cadence: 'monthly',
      amount,
      priceText: formatMoney(amount, 'monthly'),
      detail:
        extra > 0
          ? `Up to ${tier.users.included} users + ${extra} more × ${formatMoney(exact(tier.users.extraUserMonthly))}${termNote}`
          : `Up to ${tier.users.included} users${termNote}`,
    };
  }

  const priced = priceLine(price, { quantity: item.quantity, term: item.term });
  const detail =
    priced.cadence === 'monthly' && item.term && item.term !== 'month-to-month'
      ? TERM_DETAIL[item.term]
      : (item.quantity ?? 1) > 1 && price
        ? `${item.quantity} × ${formatPrice(price)}`
        : undefined;
  return { ...base, ...priced, ...(detail ? { detail } : {}) };
}

function addOnLine(
  offering: Offering,
  addOn: AddOn,
  item: PlanItem,
  quantity: number | undefined,
  at: Date
): LineItem {
  if (offering.channel === 'store')
    return {
      key: `${offering.id}/+${addOn.id}`,
      offeringId: offering.id,
      tierId: item.tierId,
      addOnId: addOn.id,
      label: addOn.name,
      channel: offering.channel,
      // Add-ons are bought with their product, so they share its store page.
      ...storeLine(offering.tiers.find((t) => t.id === item.tierId)?.storePath),
    };
  const price = resolvePrice(addOn.price, at);
  const qty = addOnQuantity(addOn, item, quantity);
  const priced = priceLine(price, { quantity: qty });
  return {
    key: `${offering.id}/+${addOn.id}`,
    offeringId: offering.id,
    tierId: item.tierId,
    addOnId: addOn.id,
    label: addOn.name,
    channel: offering.channel,
    ...priced,
    ...(qty > 1 && price ? { detail: `${qty} × ${formatPrice(price)}` } : {}),
  };
}

/** Why a tier can't be offered here: its region limit, or it's retired. */
function tierReason(tier: Tier, ctx: PlanContext): string {
  if (tier.regions && !tier.regions.includes(ctx.region)) {
    if (tier.regions.length === 1 && tier.regions[0] === 'wasatch-front') {
      return `${tier.name} is only offered along the Wasatch Front.`;
    }
    if (ctx.region === 'international') {
      return `${tier.name} isn\u2019t offered outside the United States.`;
    }
    return `${tier.name} isn\u2019t offered in your area.`;
  }
  return `${tier.name} is no longer offered.`;
}

const reasonFor = (ctx: PlanContext, offering: Offering): string => {
  if (!offering.availability.regions.includes(ctx.region)) {
    return ctx.region === 'international'
      ? `${offering.name} isn\u2019t offered outside the United States.`
      : `${offering.name} isn\u2019t offered in your area.`;
  }
  return `${offering.name} isn\u2019t offered for this kind of plan.`;
};

/** Builds the estimate for a plan. Pure: same input, same output. */
export function estimate(selection: PlanSelection, ctx: PlanContext): Estimate {
  const at = ctx.at ?? new Date();
  const validUntil = new Date(at.getTime() + ESTIMATE_VALID_DAYS * 86_400_000)
    .toISOString()
    .slice(0, 10);

  const lines: LineItem[] = [];
  const removed: Estimate['removed'] = [];
  const kept: PlanItem[] = [];
  // Each line and removal records which plan item it came from (its index).
  const indexOf = new WeakMap<PlanItem, number>(
    selection.items.map((item, index) => [item, index])
  );

  // 250+ people: a conversation, not an estimate (D-002).
  if (ctx.persona === 'organization' && ctx.teamSize === '250+') {
    for (const item of selection.items) {
      const offering = getOffering(item.offeringId);
      const tier = offering.tiers.find((t) => t.id === item.tierId);
      const base = {
        itemIndex: indexOf.get(item),
        key: `${offering.id}/${tier?.id ?? 'lets-talk'}`,
        offeringId: offering.id,
        tierId: tier?.id,
        label: tier?.name ?? offering.name,
        channel: offering.channel,
      };
      lines.push(
        offering.channel === 'store'
          ? { ...base, ...storeLine(tier?.storePath) }
          : {
              ...base,
              cadence: 'one-time',
              status: 'lets-talk',
              priceText: 'Let\u2019s talk',
            }
      );
    }
    return {
      lines,
      adjustments: [],
      totals: { oneTime: ZERO, monthly: ZERO, firstYear: ZERO },
      hasUnpricedLines: lines.some((l) => l.channel === 'invoice'),
      notes: [],
      removed,
      letsTalk: 'large-organization',
      timeline: [],
      validUntil,
    };
  }

  // Pass 1: availability (persona, region, date).
  for (const item of selection.items) {
    const offering = getOffering(item.offeringId);
    const status = offeringStatus(offering, ctx.persona, ctx.region);
    if (status === 'hidden') {
      removed.push({
        itemIndex: indexOf.get(item),
        offeringId: offering.id,
        tierId: item.tierId,
        reason: reasonFor(ctx, offering),
      });
      continue;
    }
    if (item.tierId) {
      const tier = offering.tiers.find((t) => t.id === item.tierId);
      if (!tier) {
        const retired = RETIRED_TIER_NAMES[`${offering.id}/${item.tierId}`];
        removed.push({
          itemIndex: indexOf.get(item),
          offeringId: offering.id,
          tierId: item.tierId,
          reason: retired
            ? `${retired} is no longer offered.`
            : `Unknown option "${item.tierId}".`,
        });
        continue;
      }
      if (
        tierStatus(offering, tier, ctx.persona, ctx.region, at) === 'hidden'
      ) {
        removed.push({
          itemIndex: indexOf.get(item),
          offeringId: offering.id,
          tierId: tier.id,
          reason: tierReason(tier, ctx),
        });
        continue;
      }
    }
    kept.push(item);
  }

  // Pass 2: requirements (Azure Management needs an IT Support plan).
  const present = new Set(
    kept.filter((i) => i.tierId).map((i) => i.offeringId)
  );
  const items = kept.filter((item) => {
    const offering = getOffering(item.offeringId);
    const missing = (offering.requires ?? []).find((req) => !present.has(req));
    if (missing) {
      removed.push({
        itemIndex: indexOf.get(item),
        offeringId: offering.id,
        tierId: item.tierId,
        reason: `${offering.name} is an add-on to an ${getOffering(missing).name} plan.`,
      });
      return false;
    }
    return true;
  });

  const hasDevelopment = items.some(
    (i) => i.offeringId === 'development' && i.tierId
  );

  // Pass 3: price every item and add-on.
  for (const item of items) {
    const offering = getOffering(item.offeringId);
    const status = offeringStatus(offering, ctx.persona, ctx.region);
    const tier = item.tierId
      ? offering.tiers.find((t) => t.id === item.tierId)
      : undefined;

    if (status === 'lets-talk' || status === 'coming-soon') {
      lines.push({
        itemIndex: indexOf.get(item),
        key: `${offering.id}/${tier?.id ?? status}`,
        offeringId: offering.id,
        tierId: tier?.id,
        label: tier?.name ?? offering.name,
        channel: offering.channel,
        cadence: 'one-time',
        status,
        priceText: status === 'lets-talk' ? 'Let\u2019s talk' : 'Coming soon',
      });
      continue;
    }

    if (tier)
      lines.push({
        ...tierLine(offering, tier, item, at),
        itemIndex: indexOf.get(item),
      });

    for (const chosen of item.addOns ?? []) {
      const addOn = offering.addOns?.find((a) => a.id === chosen.id);
      if (!addOn) {
        removed.push({
          itemIndex: indexOf.get(item),
          offeringId: offering.id,
          tierId: item.tierId,
          reason: `Unknown add-on "${chosen.id}".`,
        });
        continue;
      }
      if (
        offering.id === 'design' &&
        hasDevelopment &&
        OVERLAPPING_DESIGN_ADD_ONS.includes(addOn.id)
      ) {
        removed.push({
          itemIndex: indexOf.get(item),
          offeringId: offering.id,
          tierId: item.tierId,
          reason: `${addOn.name} is already part of your website project.`,
        });
        continue;
      }
      const fitsTier = tier
        ? addOnApplies(addOn, tier.id, ctx.region, at)
        : addOn.tierIds === undefined &&
          addOnApplies(addOn, '', ctx.region, at);
      if (!fitsTier) {
        removed.push({
          itemIndex: indexOf.get(item),
          offeringId: offering.id,
          tierId: item.tierId,
          reason: `${addOn.name} isn\u2019t available with this option.`,
        });
        continue;
      }
      lines.push({
        ...addOnLine(offering, addOn, item, chosen.quantity, at),
        itemIndex: indexOf.get(item),
      });
    }
  }

  const { adjustments, notes: adjustmentNotes } = computeAdjustments(
    lines,
    { ...selection, items },
    ctx
  );

  const invoice = lines.filter((l) => l.channel === 'invoice' && l.amount);
  const byCadence = (c: Cadence) =>
    sum(invoice.filter((l) => l.cadence === c).map((l) => l.amount!));
  const adjust = (to: 'one-time' | 'monthly' | 'first-year') =>
    sum(adjustments.filter((a) => a.appliesTo === to).map((a) => a.amount));

  const oneTime = add(byCadence('one-time'), adjust('one-time'));
  const monthly = add(byCadence('monthly'), adjust('monthly'));
  const firstYear = add(add(oneTime, times(monthly, 12)), adjust('first-year'));

  return {
    lines,
    adjustments,
    totals: { oneTime, monthly, firstYear },
    hasUnpricedLines: lines.some(
      (l) => l.channel === 'invoice' && l.status !== undefined
    ),
    notes: [...planNotes(lines, ctx), ...adjustmentNotes],
    removed,
    timeline: buildTimeline(items, ctx),
    validUntil,
  };
}

/** Visitor-facing notes that depend on what's in the plan. */
function planNotes(lines: LineItem[], ctx: PlanContext): string[] {
  const has = (id: string) => lines.some((l) => l.offeringId === id);
  const notes: string[] = [];
  if (has('it-support')) {
    notes.push(
      'Microsoft 365 licenses are purchased directly from Microsoft and are not included.'
    );
  }
  if (has('azure-management'))
    notes.push('Azure usage is billed by Microsoft directly to you.');
  if (has('personal-training'))
    notes.push('Personal Training requires the Personal Training Waiver.');
  if (lines.some((l) => l.channel === 'store')) {
    notes.push(STORE_NOTE);
  }
  // PLACEHOLDER (F-013): this note's wording awaits the owner's confirmation.
  if (
    ctx.answers?.tech?.compliance?.includes('healthcare') &&
    has('it-support')
  ) {
    notes.push(
      'If your work involves patient records, let\u2019s talk first: formal healthcare privacy agreements aren\u2019t offered yet.'
    );
  }
  return notes;
}
