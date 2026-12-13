/**
 * Savings, credits, promos, and the rush surcharge (D-024,
 * D-032). Negative amounts are savings.
 *
 * - Brand + Website: any Design tier + any Development tier → 10% off the
 *   combined project (the two tiers and their add-ons).
 * - Launch Kit (Solopreneurs): Design Starter + Development Starter + the
 *   Business Email & Microsoft 365 Setup for $2,599 (save $300).
 *   It overlaps Brand + Website, so only the larger of the two applies.
 * - Build + Care: a Development project + a Care Plan → first month of Care free.
 * - Premium IT plan members get Azure Management 10% off (a plan benefit,
 *   not a bundle).
 * - The IT Assessment is credited toward the plan's first invoices.
 * - Promo codes don't stack with bundle savings: the larger saving wins.
 * - Rush: +25% on Design and Development (before any savings).
 */

import { discountedMonthly, getOffering, resolvePrice } from '../offerings';
import { findPromo } from './promos';
import { absolute, exact, formatMoney, negate, percentOf, sum } from './money';
import type {
  Adjustment,
  LineItem,
  Money,
  PlanContext,
  PlanSelection,
} from './types';

export const RUSH_PERCENT = 25;
export const BRAND_WEBSITE_PERCENT = 10;
export const LAUNCH_KIT_PRICE = 2599;
export const AZURE_PREMIUM_PERCENT = 10;

const isTier = (l: LineItem, offeringId: string, tierId?: string) =>
  l.offeringId === offeringId &&
  !l.addOnId &&
  (tierId ? l.tierId === tierId : true);

const priced = (lines: LineItem[]) => lines.filter((l) => l.amount);

/** Design and Development project lines: tiers and their add-ons. */
const projectLines = (lines: LineItem[]) =>
  priced(lines).filter(
    (l) =>
      (l.offeringId === 'design' || l.offeringId === 'development') &&
      l.cadence === 'one-time' &&
      l.channel === 'invoice'
  );

/** The size of a saving, for comparing two savings (bigger is better). */
const size = (m: Money) => Math.abs(m.min);

function brandWebsite(lines: LineItem[]): Adjustment | undefined {
  const hasDesign = lines.some((l) => isTier(l, 'design') && l.amount);
  const hasDev = lines.some((l) => isTier(l, 'development') && l.amount);
  if (!hasDesign || !hasDev) return undefined;
  const base = sum(projectLines(lines).map((l) => l.amount!));
  return {
    key: 'savings/brand-website',
    ruleId: 'brand-website',
    label: `Brand + Website: ${BRAND_WEBSITE_PERCENT}% off your design and website project`,
    appliesTo: 'one-time',
    amount: negate(percentOf(base, BRAND_WEBSITE_PERCENT)),
  };
}

function launchKit(
  lines: LineItem[],
  ctx: PlanContext
): Adjustment | undefined {
  if (ctx.persona !== 'solopreneur') return undefined;
  const design = lines.find((l) => isTier(l, 'design', 'starter') && l.amount);
  const dev = lines.find(
    (l) => isTier(l, 'development', 'starter') && l.amount
  );
  const setup = lines.find(
    (l) =>
      l.offeringId === 'it-support' && l.addOnId === 'email-setup' && l.amount
  );
  if (!design || !dev || !setup) return undefined;
  // Priced against the base scope: Development Starter's starting price.
  const normal = design.amount!.min + dev.amount!.min + setup.amount!.min;
  const saving = normal - LAUNCH_KIT_PRICE;
  if (saving <= 0) return undefined;
  return {
    key: 'savings/launch-kit',
    ruleId: 'launch-kit',
    label: `Launch Kit: brand, website, and business email for ${formatMoney(exact(LAUNCH_KIT_PRICE))}`,
    appliesTo: 'one-time',
    amount: exact(-saving),
  };
}

function buildCare(lines: LineItem[]): Adjustment | undefined {
  const hasDev = lines.some((l) => isTier(l, 'development') && l.amount);
  const care = lines.find((l) => isTier(l, 'website-care') && l.amount);
  if (!hasDev || !care) return undefined;
  return {
    key: 'savings/build-care',
    ruleId: 'build-care',
    label: `Build + Care: your first month of ${care.label} is free`,
    appliesTo: 'first-year',
    amount: negate(care.amount!),
  };
}

function azurePremium(lines: LineItem[]): Adjustment | undefined {
  if (!lines.some((l) => isTier(l, 'it-support', 'premium') && l.amount))
    return undefined;
  const azure = lines.find(
    (l) => isTier(l, 'azure-management') && l.amount && l.cadence === 'monthly'
  );
  if (!azure) return undefined;
  const saving =
    azure.amount!.min -
    discountedMonthly(azure.amount!.min, AZURE_PREMIUM_PERCENT);
  return {
    key: 'savings/azure-premium',
    ruleId: 'azure-premium',
    label: `Premium plan: ${AZURE_PREMIUM_PERCENT}% off ${azure.label}`,
    appliesTo: 'monthly',
    amount: exact(-saving),
  };
}

function assessmentCredit(lines: LineItem[]): Adjustment | undefined {
  const hasPlan = lines.some(
    (l) => isTier(l, 'it-support') && l.cadence === 'monthly'
  );
  const assessment = lines.find(
    (l) =>
      l.offeringId === 'it-support' && l.addOnId === 'assessment' && l.amount
  );
  if (!hasPlan || !assessment) return undefined;
  const addOn = getOffering('it-support').addOns?.find(
    (a) => a.id === 'assessment'
  );
  if (!addOn?.creditedTowardPlan) return undefined;
  return {
    key: 'credit/assessment',
    ruleId: 'assessment-credit',
    label: 'IT Assessment credited toward your first plan invoices',
    appliesTo: 'first-year',
    amount: negate(assessment.amount!),
  };
}

function rush(
  lines: LineItem[],
  selection: PlanSelection
): Adjustment | undefined {
  if (!selection.rush) return undefined;
  const project = projectLines(lines);
  if (project.length === 0) return undefined;
  return {
    key: 'surcharge/rush',
    ruleId: 'rush',
    label: `Rush delivery: +${RUSH_PERCENT}% on design and website work`,
    appliesTo: 'one-time',
    amount: percentOf(sum(project.map((l) => l.amount!)), RUSH_PERCENT),
  };
}

/**
 * A promo applies its percentage to the first project (one-time lines) and the
 * first month (monthly lines) of the offerings its white paper covers.
 */
function promo(lines: LineItem[], selection: PlanSelection): Adjustment[] {
  const found = findPromo(selection.promoCode);
  if (!found) return [];
  const covered = priced(lines).filter(
    (l) => l.channel === 'invoice' && found.offeringIds.includes(l.offeringId)
  );
  const oneTime = covered.filter((l) => l.cadence === 'one-time');
  const monthly = covered.filter((l) => l.cadence === 'monthly');
  const out: Adjustment[] = [];
  if (oneTime.length) {
    out.push({
      key: `promo/${found.code}/one-time`,
      ruleId: `promo:${found.code}`,
      label: `${found.label}: ${found.percentOff}% off`,
      appliesTo: 'one-time',
      amount: negate(
        percentOf(sum(oneTime.map((l) => l.amount!)), found.percentOff)
      ),
    });
  }
  if (monthly.length) {
    out.push({
      key: `promo/${found.code}/first-month`,
      ruleId: `promo:${found.code}`,
      label: `${found.label}: ${found.percentOff}% off your first month`,
      appliesTo: 'first-year',
      amount: negate(
        percentOf(sum(monthly.map((l) => l.amount!)), found.percentOff)
      ),
    });
  }
  return out;
}

const total = (adjustments: Adjustment[]) =>
  sum(adjustments.map((a) => a.amount));

export function computeAdjustments(
  lines: LineItem[],
  selection: PlanSelection,
  ctx: PlanContext
): { adjustments: Adjustment[]; notes: string[] } {
  const notes: string[] = [];

  // Launch Kit and Brand + Website cover the same lines: the larger applies.
  const kit = launchKit(lines, ctx);
  const bw = brandWebsite(lines);
  const projectSaving =
    kit && bw ? (size(kit.amount) >= size(bw.amount) ? kit : bw) : (kit ?? bw);
  const bundles = [projectSaving, buildCare(lines)].filter(
    (a): a is Adjustment => Boolean(a)
  );

  // Promo codes don't stack with bundle savings: the larger saving wins.
  const promos = promo(lines, selection);
  let savings = bundles;
  if (selection.promoCode && !findPromo(selection.promoCode)) {
    notes.push('That promo code wasn\u2019t recognized.');
  } else if (promos.length && bundles.length) {
    if (size(total(promos)) > size(total(bundles))) {
      savings = promos;
      notes.push(
        `Your promo code saves more than the bundle savings, so it\u2019s applied instead (they can\u2019t be combined).`
      );
    } else {
      notes.push(
        `Your bundle savings (${formatMoney(absolute(total(bundles)))}) are more than the promo code, so they\u2019re applied instead (they can\u2019t be combined).`
      );
    }
  } else if (promos.length) {
    savings = promos;
  } else if (selection.promoCode) {
    notes.push('That promo code doesn\u2019t apply to anything in this plan.');
  }

  const adjustments = [
    rush(lines, selection),
    ...savings,
    azurePremium(lines),
    assessmentCredit(lines),
  ].filter((a): a is Adjustment => Boolean(a));

  return { adjustments, notes };
}

/** The catalog's Launch Kit parts, for tests and the plan UI. */
export function launchKitNormalPrice(at: Date = new Date()): number {
  const starter = (id: 'design' | 'development') =>
    getOffering(id).tiers.find((t) => t.id === 'starter')!.price;
  const design = resolvePrice(starter('design'), at);
  const dev = resolvePrice(starter('development'), at);
  const setup = resolvePrice(
    getOffering('it-support').addOns!.find((a) => a.id === 'email-setup')!
      .price,
    at
  );
  const amount = (p: typeof design) =>
    p?.kind === 'fixed' || p?.kind === 'from'
      ? p.amount
      : p?.kind === 'range'
        ? p.min
        : 0;
  return amount(design) + amount(dev) + amount(setup);
}
