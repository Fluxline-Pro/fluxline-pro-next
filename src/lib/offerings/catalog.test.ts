import {
  AUDIOBOOKS_AVAILABLE,
  RETAIL_EDITIONS,
  VOLUME_1_AUDIOBOOK_RETAIL_AMOUNT,
  amountForTerm,
  formatPrice,
  getOffering,
  getTier,
  OFFERINGS,
  resolvePrice,
} from './index';
import type { Offering, Price } from './types';

const NOW = new Date('2026-12-02T12:00:00Z');
const recurring = (p: Price) => p as Extract<Price, { kind: 'recurring' }>;
const priceOf = (offeringId: Parameters<typeof getTier>[0], tierId: string) =>
  resolvePrice(getTier(offeringId, tierId).price, NOW)!;

describe('IT Support pricing (D-019 … D-029)', () => {
  it('plans are $149 / $249 / $399 a month, or 10% off for 12 months', () => {
    expect(
      ['starter', 'signature', 'premium'].map((t) => {
        const p = recurring(priceOf('it-support', t));
        return [p.amount, amountForTerm(p, '12-month')];
      })
    ).toEqual([
      [149, 134],
      [249, 224],
      [399, 359],
    ]);
  });

  it('plans include 1 / 2 / 4 hours and cover 5 users, +$25 each, up to 50', () => {
    const tiers = getOffering('it-support').tiers;
    expect(tiers.map((t) => t.includedHoursPerMonth)).toEqual([1, 2, 4]);
    for (const t of tiers) {
      expect(t.users).toEqual({ included: 5, max: 50, extraUserMonthly: 25 });
    }
  });

  it('the $299 assessment is credited toward a plan', () => {
    const assessment = getOffering('it-support').addOns!.find(
      (a) => a.id === 'assessment'
    )!;
    expect(assessment.price).toEqual({ kind: 'fixed', amount: 299 });
    expect(assessment.creditedTowardPlan).toBe(true);
  });

  it('hourly rates and blocks match D-021 / D-027 / D-028', () => {
    const rates = Object.fromEntries(
      getOffering('it-support').rates!.map((r) => [r.id, formatPrice(r.price)])
    );
    expect(rates).toEqual({
      'standard-hourly': '$149/hour',
      'member-hourly': '$125/hour',
      'after-hours': '$199/hour',
      'on-site-visit': '$95/visit',
    });
    expect(
      getOffering('it-hours').tiers.map((t) => formatPrice(t.price as Price))
    ).toEqual(['$695', '$1,290', '$2,380']);
  });

  it('Azure management is $99 / $199 / custom quote and needs a plan (D-026, D-032)', () => {
    const azure = getOffering('azure-management');
    expect(azure.tiers.map((t) => formatPrice(t.price as Price))).toEqual([
      '$99/month',
      '$199/month',
      'Custom quote',
    ]);
    expect(azure.requires).toEqual(['it-support']);
  });
});

describe('Round 4–5 prices (D-040, D-041)', () => {
  it('Website Care Plans are $59 / $129 / $249 a month', () => {
    expect(
      getOffering('website-care').tiers.map(
        (t) => recurring(t.price as Price).amount
      )
    ).toEqual([59, 129, 249]);
  });

  const amountAt = (tierId: string, iso: string) =>
    resolvePrice(
      getTier('resonance-core-products', tierId).price,
      new Date(iso)
    );

  it.each([
    ['ebook', 44.99, 49.99],
    ['ebook-workbook', 54.99, 64.99],
    ['complete-bundle', 79.99, 99.99],
    ['workbook', 19.99, 39.99],
  ])(
    '%s is $%s through January 4, 2027 and $%s from January 5, 2027',
    (tierId, preorder, regular) => {
      expect(amountAt(tierId, '2026-12-21T00:00:00Z')).toEqual({
        kind: 'fixed',
        amount: preorder,
      });
      expect(amountAt(tierId, '2027-01-04T23:00:00Z')).toEqual({
        kind: 'fixed',
        amount: preorder,
      });
      expect(amountAt(tierId, '2027-01-05T00:00:00Z')).toEqual({
        kind: 'fixed',
        amount: regular,
      });
    }
  );

  it('the Volume 1 eBook is $14.99 on Fluxline in both the pre-order and regular windows', () => {
    expect(amountAt('ebook-volume-1', '2026-12-21T00:00:00Z')).toEqual({
      kind: 'fixed',
      amount: 14.99,
    });
    expect(amountAt('ebook-volume-1', '2027-01-05T00:00:00Z')).toEqual({
      kind: 'fixed',
      amount: 14.99,
    });
  });

  it('the Complete Bundle carries the permanent MOST POPULAR and BEST VALUE badges', () => {
    const tier = getTier('resonance-core-products', 'complete-bundle');
    expect(tier.badges).toEqual(['MOST POPULAR', 'BEST VALUE']);
    const all = JSON.stringify(OFFERINGS);
    expect(all).not.toContain('BEST OFFER');
  });

  it('audiobooks are direct prices that do not change: $49.99 series, $24.99 Volume 1', () => {
    for (const [id, amount] of [
      ['audiobook', 49.99],
      ['audiobook-volume-1', 24.99],
    ] as const) {
      expect(getTier('resonance-core-products', id).price).toEqual({
        kind: 'fixed',
        amount,
      });
    }
    expect(AUDIOBOOKS_AVAILABLE).toBe('2026-12-21');
    expect(VOLUME_1_AUDIOBOOK_RETAIL_AMOUNT).toBe(29.99);
  });

  it('retail editions carry the Amazon prices and links; the black-and-white softcover is not live', () => {
    const by = Object.fromEntries(RETAIL_EDITIONS.map((e) => [e.id, e]));
    expect(by['kindle']).toMatchObject({
      amount: 12.99,
      live: true,
      url: 'https://www.amazon.com/dp/B0HVDX7BK4',
    });
    expect(by['softcover-bw']).toMatchObject({ amount: 34.99, live: false });
    expect(by['softcover-color']).toMatchObject({
      amount: 89.99,
      live: true,
      url: 'https://www.amazon.com/dp/B0HVGC27ZY',
    });
    // The hardcover has its own listing; it must not share the softcover link.
    expect(by['hardcover-color']).toMatchObject({
      amount: 109.99,
      live: true,
      url: 'https://www.amazon.com/dp/B0HVGN29FL',
    });
    expect(by['audiobook'].url).toBe('https://www.amazon.com/dp/B0HWGKS154');
    expect(by['hardcover-color'].url).not.toBe(by['softcover-color'].url);
    expect(by['softcover-color-bn'].url).toContain('ean=9798994406304');
    expect(by['hardcover-color-bn'].url).toContain('ean=9798994406311');
  });

  it('the Founders Pass is $89 for the first year, with no end date and no $149 anywhere', () => {
    const tier = getTier('resonance-core-products', 'founders-pass');
    expect(amountAt('founders-pass', '2027-06-01T00:00:00Z')).toEqual({
      kind: 'fixed',
      amount: 89,
    });
    const text = [...(tier.notes ?? []), ...(tier.includes ?? [])].join(' ');
    expect(text).toContain('$99');
    expect(text).toContain('20 seats');
    expect(text).toContain('mid-February 2027');
    expect(text).not.toContain('149');
    expect(
      JSON.stringify(getOffering('resonance-core-products'))
    ).not.toContain('149');
    expect(tier.regions).toEqual(['wasatch-front', 'united-states']);
  });
});

/**
 * D-012: no acronyms in anything a visitor reads (the legacy Personal Training
 * tier names were renamed in Slice 1, D-045).
 */
describe('visitor-facing copy has no acronyms (D-012)', () => {
  const ACRONYMS =
    /\b(M365|O365|RCF|PT|SMB|SMBs|IiM|MSP|SLA|CRM|SOPs?|BAA|HIPAA|vCIO|FAQ|SEO|US)\b/;

  function visibleStrings(o: Offering): string[] {
    return [
      o.name,
      o.summary,
      o.paymentTerms ?? '',
      ...(o.notes ?? []),
      ...o.tiers.flatMap((t) => [
        t.name,
        t.idealFor,
        t.display?.price ?? '',
        t.display?.note ?? '',
        ...(t.includes ?? []),
        ...(t.notes ?? []),
        t.group ?? '',
      ]),
      ...(o.addOns ?? []).flatMap((a) => [a.name, a.description ?? '']),
      ...(o.rates ?? []).flatMap((r) => [r.name, r.note ?? '']),
    ].filter(Boolean);
  }

  it.each(OFFERINGS.map((o) => [o.id, o] as const))('%s', (_id, offering) => {
    const offenders = visibleStrings(offering).filter((s) => ACRONYMS.test(s));
    expect(offenders).toEqual([]);
  });
});

describe('catalog shape', () => {
  it('every offering cites the decisions it implements', () => {
    for (const o of OFFERINGS) expect(o.decisions.length).toBeGreaterThan(0);
  });

  it('store items are store-channel; services are invoiced', () => {
    const store = OFFERINGS.filter((o) => o.channel === 'store').map(
      (o) => o.id
    );
    expect(store.sort()).toEqual([
      'identity-in-motion',
      'resonance-core-products',
    ]);
  });
});
