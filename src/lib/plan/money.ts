/**
 * Money math for estimates. Amounts may be ranges (Development) or open-ended
 * ("from" prices). Everything rounds to cents.
 *
 * `min` and `max` are the low-price and high-price scenarios, not the numeric
 * minimum and maximum: a 10% saving on "$3,500 – $6,500" is
 * { min: -350, max: -650 }, so adding it to the price keeps each scenario
 * together ($3,150 – $5,850).
 */

import { formatUsd } from '../offerings';
import type { Cadence, Money } from './types';

export const ZERO: Money = { min: 0, max: 0 };

const cents = (n: number) => Math.round(n * 100) / 100;

export function exact(amount: number): Money {
  return { min: cents(amount), max: cents(amount) };
}

export function range(min: number, max: number, open = false): Money {
  return open
    ? { min: cents(min), max: cents(max), open }
    : { min: cents(min), max: cents(max) };
}

export function add(a: Money, b: Money): Money {
  return range(a.min + b.min, a.max + b.max, Boolean(a.open || b.open));
}

export function sum(values: Money[]): Money {
  return values.reduce(add, ZERO);
}

export function times(m: Money, factor: number): Money {
  return range(m.min * factor, m.max * factor, Boolean(m.open));
}

export function negate(m: Money): Money {
  // A saving's range flips: the biggest saving goes with the biggest price.
  return range(-m.min, -m.max, Boolean(m.open));
}

/** A percentage of an amount, rounded to whole dollars. */
export function percentOf(m: Money, percent: number): Money {
  const pct = (n: number) => Math.round((n * percent) / 100);
  return range(pct(m.min), pct(m.max), Boolean(m.open));
}

/**
 * "$1,750", "$1,750 – $3,000", "From $2,000", "$3,500 – $6,500+", with an
 * optional "/month".
 */
export function formatMoney(m: Money, cadence?: Cadence): string {
  const suffix = cadence === 'monthly' ? '/month' : '';
  const lo = Math.min(m.min, m.max);
  const hi = Math.max(m.min, m.max);
  if (lo === hi) {
    return m.open
      ? `From ${formatUsd(lo)}${suffix}`
      : `${formatUsd(lo)}${suffix}`;
  }
  return `${formatUsd(lo)} – ${formatUsd(hi)}${m.open ? '+' : ''}${suffix}`;
}

/** A saving as a positive amount, for display ("Save $300"). */
export function absolute(m: Money): Money {
  return range(Math.abs(m.min), Math.abs(m.max), Boolean(m.open));
}
