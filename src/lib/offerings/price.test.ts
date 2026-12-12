import {
  amountForTerm,
  describePrice,
  discountedMonthly,
  formatPrice,
  formatUsd,
  hasAmount,
  isRecurringPrice,
  isRetired,
  isWithinWindow,
  parseIsoDate,
  resolveDatedPrice,
  resolvePrice,
  termsOffered,
} from './price';
import type { DatedPrice, Price } from './types';

const d = (iso: string) => new Date(`${iso}T12:00:00Z`);

describe('formatUsd', () => {
  it('uses whole dollars for whole amounts and cents otherwise', () => {
    expect(formatUsd(1750)).toBe('$1,750');
    expect(formatUsd(34.99)).toBe('$34.99');
    expect(formatUsd(89)).toBe('$89');
  });
});

describe('formatPrice', () => {
  const cases: [Price, string][] = [
    [{ kind: 'fixed', amount: 800 }, '$800'],
    [{ kind: 'range', min: 1750, max: 3000 }, '$1,750 – $3,000'],
    [{ kind: 'from', amount: 2000 }, 'From $2,000'],
    [{ kind: 'recurring', amount: 149, interval: 'month' }, '$149/month'],
    [
      {
        kind: 'recurring',
        amount: 149,
        interval: 'month',
        terms: [{ term: '12-month', amount: 134 }],
      },
      'From $134/month',
    ],
    [
      { kind: 'recurring', amount: 1000, interval: 'month', from: true },
      'From $1,000/month',
    ],
    [{ kind: 'per-unit', amount: 100, unit: 'session' }, '$100/session'],
    [
      { kind: 'per-unit', amount: 25, unit: 'user', interval: 'month' },
      '$25/user/month',
    ],
    [{ kind: 'quote' }, 'Custom quote'],
    [{ kind: 'coming-soon' }, 'Coming soon'],
    [{ kind: 'pay-what-you-can' }, 'Pay what you can'],
    [{ kind: 'see-store' }, 'See price on the Fluxline Store'],
  ];
  it.each(cases)('%j → %s', (price, expected) => {
    expect(formatPrice(price)).toBe(expected);
  });
});

describe('dated schedules', () => {
  const schedule: DatedPrice[] = [
    {
      price: { kind: 'fixed', amount: 34.99 },
      until: '2027-01-16',
      label: 'Pre-order price',
    },
    { price: { kind: 'see-store' }, from: '2027-01-16' },
  ];

  it('resolves the pre-order price through January 15, 2027', () => {
    expect(resolvePrice(schedule, d('2026-12-02'))).toEqual({
      kind: 'fixed',
      amount: 34.99,
    });
    expect(resolvePrice(schedule, d('2027-01-15'))).toEqual({
      kind: 'fixed',
      amount: 34.99,
    });
    expect(resolveDatedPrice(schedule, d('2027-01-15'))?.label).toBe(
      'Pre-order price'
    );
  });

  it('switches on January 16, 2027', () => {
    expect(resolvePrice(schedule, new Date('2027-01-16T00:00:00Z'))).toEqual({
      kind: 'see-store',
    });
  });

  it('returns undefined inside a gap', () => {
    const gappy: DatedPrice[] = [
      { price: { kind: 'fixed', amount: 1 }, until: '2027-01-01' },
    ];
    expect(resolvePrice(gappy, d('2027-02-01'))).toBeUndefined();
  });

  it('treats a plain price as always in effect', () => {
    expect(resolvePrice({ kind: 'fixed', amount: 5 }, d('2099-01-01'))).toEqual(
      { kind: 'fixed', amount: 5 }
    );
  });

  it('windows are inclusive of from and exclusive of until', () => {
    const w = { from: '2027-01-01', until: '2027-02-01' };
    expect(isWithinWindow(w, new Date('2027-01-01T00:00:00Z'))).toBe(true);
    expect(isWithinWindow(w, new Date('2027-02-01T00:00:00Z'))).toBe(false);
  });

  it('retires items on their availableUntil date', () => {
    expect(isRetired('2027-01-16', d('2027-01-15'))).toBe(false);
    expect(isRetired('2027-01-16', d('2027-01-16'))).toBe(true);
    expect(isRetired(undefined, d('2099-01-01'))).toBe(false);
  });

  it('rejects malformed dates', () => {
    expect(() => parseIsoDate('Jan 15 2027')).toThrow('Invalid ISO date');
  });
});

describe('commitment terms', () => {
  const pt: Extract<Price, { kind: 'recurring' }> = {
    kind: 'recurring',
    amount: 299,
    interval: 'month',
    terms: [
      { term: '3-month', amount: 275 },
      { term: '12-month', amount: 225 },
    ],
  };

  it('prices each term, falling back to month-to-month', () => {
    expect(amountForTerm(pt)).toBe(299);
    expect(amountForTerm(pt, '12-month')).toBe(225);
    expect(amountForTerm(pt, '6-month')).toBe(299);
  });

  it('lists the terms offered, shortest first', () => {
    expect(termsOffered(pt)).toEqual(['month-to-month', '3-month', '12-month']);
  });

  it('computes 10%-off 12-month prices in whole dollars (D-029)', () => {
    expect([149, 249, 399].map((a) => discountedMonthly(a, 10))).toEqual([
      134, 224, 359,
    ]);
    expect([59, 129, 249].map((a) => discountedMonthly(a, 10))).toEqual([
      53, 116, 224,
    ]);
    expect(discountedMonthly(100, 10)).toBe(90);
  });
});

describe('price kinds', () => {
  it('knows which prices repeat', () => {
    expect(
      isRecurringPrice({ kind: 'recurring', amount: 1, interval: 'month' })
    ).toBe(true);
    expect(
      isRecurringPrice({
        kind: 'per-unit',
        amount: 5,
        unit: 'user',
        interval: 'month',
      })
    ).toBe(true);
    expect(
      isRecurringPrice({ kind: 'per-unit', amount: 100, unit: 'session' })
    ).toBe(false);
    expect(isRecurringPrice({ kind: 'fixed', amount: 1 })).toBe(false);
  });

  it('knows which prices can be added up', () => {
    expect(hasAmount({ kind: 'quote' })).toBe(false);
    expect(hasAmount({ kind: 'see-store' })).toBe(false);
    expect(hasAmount({ kind: 'range', min: 1, max: 2 })).toBe(true);
  });
});

describe('describePrice', () => {
  it('shows month-to-month with the 12-month price as a note', () => {
    expect(
      describePrice({
        kind: 'recurring',
        amount: 59,
        interval: 'month',
        terms: [{ term: '12-month', amount: 53 }],
      })
    ).toEqual({
      price: '$59/month',
      note: '$53/month with a 12-month agreement',
    });
  });

  it('prefers legacy display overrides', () => {
    expect(
      describePrice(
        { kind: 'range', min: 1750, max: 3000 },
        { price: '$1,750+', note: 'Up to 3 pages' }
      )
    ).toEqual({ price: '$1,750+', note: 'Up to 3 pages' });
  });

  it('uses the dated label as the note', () => {
    expect(
      describePrice(
        [
          {
            price: { kind: 'fixed', amount: 34.99 },
            until: '2027-01-16',
            label: 'Pre-order price',
          },
          { price: { kind: 'see-store' }, from: '2027-01-16' },
        ],
        undefined,
        d('2026-12-02')
      )
    ).toEqual({ price: '$34.99', note: 'Pre-order price' });
  });

  it('formats everything else', () => {
    expect(describePrice({ kind: 'quote' })).toEqual({
      price: 'Custom quote',
      note: undefined,
    });
    expect(
      describePrice({
        kind: 'recurring',
        amount: 1000,
        interval: 'month',
        from: true,
      })
    ).toEqual({
      price: 'From $1,000/month',
      note: undefined,
    });
  });
});
