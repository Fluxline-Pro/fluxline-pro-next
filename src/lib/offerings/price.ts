/**
 * Price helpers: resolve a dated schedule to today's price, and format prices
 * in visitor-facing words (no acronyms, D-012; whole dollars for services,
 * cents kept where a price has them).
 */

import type {
  CommitmentTerm,
  DatedPrice,
  DisplayOverride,
  Price,
  PriceSchedule,
  PriceUnit,
} from './types';

/** Parses an ISO date (YYYY-MM-DD) as midnight UTC. */
export function parseIsoDate(iso: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    throw new Error(`Invalid ISO date "${iso}" (expected YYYY-MM-DD)`);
  }
  return new Date(`${iso}T00:00:00Z`);
}

export function isDatedSchedule(
  schedule: PriceSchedule
): schedule is readonly DatedPrice[] {
  return Array.isArray(schedule);
}

/** True when `at` falls inside [from, until). */
export function isWithinWindow(
  window: { from?: string; until?: string },
  at: Date
): boolean {
  const t = at.getTime();
  if (window.from && t < parseIsoDate(window.from).getTime()) return false;
  if (window.until && t >= parseIsoDate(window.until).getTime()) return false;
  return true;
}

/** The dated entry in effect at `at`, if any. */
export function resolveDatedPrice(
  schedule: PriceSchedule,
  at: Date = new Date()
): DatedPrice | undefined {
  if (!isDatedSchedule(schedule)) return { price: schedule };
  return schedule.find((entry) => isWithinWindow(entry, at));
}

/** The price in effect at `at`, or undefined if the schedule has a gap there. */
export function resolvePrice(
  schedule: PriceSchedule,
  at: Date = new Date()
): Price | undefined {
  return resolveDatedPrice(schedule, at)?.price;
}

/** True when a "sold until" date (exclusive) has passed. */
export function isRetired(
  availableUntil: string | undefined,
  at: Date
): boolean {
  return (
    availableUntil !== undefined &&
    at.getTime() >= parseIsoDate(availableUntil).getTime()
  );
}

const WHOLE = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const CENTS = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** "$1,750" for whole amounts, "$34.99" when the amount has cents. */
export function formatUsd(amount: number): string {
  return Number.isInteger(amount) ? WHOLE.format(amount) : CENTS.format(amount);
}

const UNIT_WORDS: Record<PriceUnit, string> = {
  session: 'session',
  hour: 'hour',
  page: 'page',
  user: 'user',
  computer: 'computer',
  piece: 'piece',
  visit: 'visit',
  set: 'set',
};

/** Visitor-facing price, e.g. "$149/month", "$1,750 – $3,000", "Custom quote". */
export function formatPrice(price: Price): string {
  switch (price.kind) {
    case 'fixed':
      return formatUsd(price.amount);
    case 'range':
      return `${formatUsd(price.min)} – ${formatUsd(price.max)}`;
    case 'from':
      return `From ${formatUsd(price.amount)}`;
    case 'recurring': {
      const amount = price.from
        ? price.amount
        : Math.min(price.amount, ...(price.terms ?? []).map((t) => t.amount));
      const base = `${formatUsd(amount)}/${price.interval}`;
      if (price.from) return `From ${base}`;
      return price.terms?.length ? `From ${base}` : base;
    }
    case 'per-unit': {
      const base = `${formatUsd(price.amount)}/${UNIT_WORDS[price.unit]}`;
      return price.interval ? `${base}/${price.interval}` : base;
    }
    case 'quote':
      return 'Custom quote';
    case 'coming-soon':
      return 'Coming soon';
    case 'pay-what-you-can':
      return 'Pay what you can';
    case 'see-store':
      return 'See price on the Fluxline Store';
  }
}

/** True for prices that repeat (monthly or yearly). */
export function isRecurringPrice(price: Price): boolean {
  return (
    price.kind === 'recurring' ||
    (price.kind === 'per-unit' && price.interval !== undefined)
  );
}

/** True for prices with a dollar amount the estimate can add up. */
export function hasAmount(price: Price): boolean {
  return ['fixed', 'range', 'from', 'recurring', 'per-unit'].includes(
    price.kind
  );
}

/**
 * The recurring amount for a commitment term. Falls back to the
 * month-to-month amount when the term isn't offered.
 */
export function amountForTerm(
  price: Extract<Price, { kind: 'recurring' }>,
  term: CommitmentTerm = 'month-to-month'
): number {
  if (term === 'month-to-month') return price.amount;
  return price.terms?.find((t) => t.term === term)?.amount ?? price.amount;
}

/** Commitment terms a recurring price offers, shortest first. */
export function termsOffered(
  price: Extract<Price, { kind: 'recurring' }>
): CommitmentTerm[] {
  const order: CommitmentTerm[] = [
    'month-to-month',
    '3-month',
    '6-month',
    '12-month',
  ];
  const offered = new Set<CommitmentTerm>([
    'month-to-month',
    ...(price.terms ?? []).map((t) => t.term),
  ]);
  return order.filter((term) => offered.has(term));
}

/** Whole-dollar 12-month price at a percentage off (10% for IT and Care, D-029). */
export function discountedMonthly(amount: number, percentOff: number): number {
  // Integer math first so floating point can't turn 90 into 89.99…
  return Math.floor(Math.round(amount * (100 - percentOff)) / 100);
}

/**
 * A price as two display lines: the price itself and an optional note.
 * Legacy display overrides win. A recurring price with a 12-month term shows
 * the month-to-month price, with the 12-month price as the note.
 */
export function describePrice(
  schedule: PriceSchedule,
  display?: DisplayOverride,
  at: Date = new Date()
): { price: string; note?: string } {
  const dated = resolveDatedPrice(schedule, at);
  const price = dated?.price;
  if (display?.price) {
    return { price: display.price, note: display.note };
  }
  if (!price) return { price: '' };
  if (price.kind === 'recurring' && !price.from) {
    const twelve = price.terms?.find((t) => t.term === '12-month');
    return {
      price: `${formatUsd(price.amount)}/${price.interval}`,
      note:
        display?.note ??
        (twelve
          ? `${formatUsd(twelve.amount)}/${price.interval} with a 12-month agreement`
          : dated?.label),
    };
  }
  return { price: formatPrice(price), note: display?.note ?? dated?.label };
}
