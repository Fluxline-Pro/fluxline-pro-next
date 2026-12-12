/**
 * Catalog validation. Runs in unit tests and at build time (the /services page
 * calls `assertValidCatalog`), so a broken or expired price fails the build
 * instead of silently disappearing from the site.
 */

import {
  isDatedSchedule,
  isRetired,
  parseIsoDate,
  resolvePrice,
} from './price';
import type { Offering, Price, PriceSchedule } from './types';
import { PERSONAS } from './types';

function checkPrice(price: Price, where: string, problems: string[]) {
  const positive = (n: number, label: string) => {
    if (!(Number.isFinite(n) && n > 0)) {
      problems.push(`${where}: ${label} must be a positive number (got ${n})`);
    }
  };
  switch (price.kind) {
    case 'fixed':
    case 'from':
    case 'per-unit':
      positive(price.amount, 'amount');
      break;
    case 'range':
      positive(price.min, 'min');
      positive(price.max, 'max');
      if (price.min > price.max) problems.push(`${where}: range min > max`);
      break;
    case 'recurring':
      positive(price.amount, 'amount');
      for (const t of price.terms ?? []) {
        positive(t.amount, `${t.term} amount`);
        if (t.amount > price.amount) {
          problems.push(
            `${where}: ${t.term} price ${t.amount} is more than month-to-month ${price.amount}`
          );
        }
      }
      break;
    default:
      break;
  }
}

/**
 * A schedule is valid when its windows are in order, don't overlap, leave no
 * gaps, and (unless the item retires) the last window is open-ended.
 */
function checkSchedule(
  schedule: PriceSchedule,
  where: string,
  availableUntil: string | undefined,
  at: Date,
  problems: string[]
) {
  if (!isDatedSchedule(schedule)) {
    checkPrice(schedule, where, problems);
    return;
  }
  if (schedule.length === 0) {
    problems.push(`${where}: empty price schedule`);
    return;
  }
  schedule.forEach((entry, i) => {
    checkPrice(entry.price, `${where} [${i}]`, problems);
    if (
      entry.from &&
      entry.until &&
      parseIsoDate(entry.from) >= parseIsoDate(entry.until)
    ) {
      problems.push(
        `${where} [${i}]: from ${entry.from} is not before until ${entry.until}`
      );
    }
    const next = schedule[i + 1];
    if (next) {
      if (!entry.until) {
        problems.push(
          `${where} [${i}]: only the last window may be open-ended`
        );
      } else if (next.from !== entry.until) {
        problems.push(
          `${where} [${i}→${i + 1}]: gap or overlap between ${entry.until} and ${next.from ?? '(no start)'}`
        );
      }
    }
  });
  const last = schedule[schedule.length - 1];
  if (last.until && last.until !== availableUntil) {
    problems.push(
      `${where}: price schedule ends ${last.until} with no successor. Add the next price, or set availableUntil to ${last.until}.`
    );
  }
  if (
    !isRetired(availableUntil, at) &&
    resolvePrice(schedule, at) === undefined
  ) {
    problems.push(
      `${where}: no price in effect on ${at.toISOString().slice(0, 10)}`
    );
  }
}

/** Returns a list of problems (empty when the catalog is valid on `at`). */
export function validateCatalog(
  offerings: readonly Offering[],
  at: Date = new Date()
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();

  for (const offering of offerings) {
    const o = offering.id;
    if (ids.has(o)) problems.push(`duplicate offering id "${o}"`);
    ids.add(o);

    for (const persona of PERSONAS) {
      if (!offering.availability.personas[persona]) {
        problems.push(`${o}: missing availability for ${persona}`);
      }
    }
    if (offering.availability.regions.length === 0) {
      problems.push(`${o}: no regions`);
    }
    if (offering.tiers.length === 0) problems.push(`${o}: no tiers`);

    const tierIds = new Set<string>();
    for (const tier of offering.tiers) {
      if (tierIds.has(tier.id))
        problems.push(`${o}: duplicate tier id "${tier.id}"`);
      tierIds.add(tier.id);
      checkSchedule(
        tier.price,
        `${o}/${tier.id}`,
        tier.availableUntil,
        at,
        problems
      );
      for (const region of tier.regions ?? []) {
        if (!offering.availability.regions.includes(region)) {
          problems.push(
            `${o}/${tier.id}: region ${region} is outside the offering's regions`
          );
        }
      }
    }

    const addOnIds = new Set<string>();
    for (const addOn of offering.addOns ?? []) {
      if (addOnIds.has(addOn.id))
        problems.push(`${o}: duplicate add-on id "${addOn.id}"`);
      addOnIds.add(addOn.id);
      checkSchedule(
        addOn.price,
        `${o}/+${addOn.id}`,
        addOn.availableUntil,
        at,
        problems
      );
      for (const tierId of addOn.tierIds ?? []) {
        if (!tierIds.has(tierId)) {
          problems.push(`${o}/+${addOn.id}: unknown tier "${tierId}"`);
        }
      }
    }

    for (const rate of offering.rates ?? []) {
      checkPrice(rate.price, `${o}/rate:${rate.id}`, problems);
    }
  }

  for (const offering of offerings) {
    for (const required of offering.requires ?? []) {
      if (!ids.has(required)) {
        problems.push(
          `${offering.id}: requires unknown offering "${required}"`
        );
      }
    }
  }

  return problems;
}

/** Throws with every problem listed. Used at build time. */
export function assertValidCatalog(
  offerings: readonly Offering[],
  at: Date = new Date()
): void {
  const problems = validateCatalog(offerings, at);
  if (problems.length > 0) {
    throw new Error(
      `Offerings catalog is invalid (src/lib/offerings):\n- ${problems.join('\n- ')}`
    );
  }
}
