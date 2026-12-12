import {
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

  it('store items show pre-order prices now and defer to the store after January 15, 2027', () => {
    expect(
      formatPrice(priceOf('resonance-core-products', 'complete-bundle'))
    ).toBe('$69.99');
    const later = resolvePrice(
      getTier('resonance-core-products', 'complete-bundle').price,
      new Date('2027-02-01T00:00:00Z')
    );
    expect(later).toEqual({ kind: 'see-store' });
  });

  it('the Founders Pass stays at $89 (F-017 placeholder)', () => {
    const later = resolvePrice(
      getTier('resonance-core-products', 'founders-pass').price,
      new Date('2027-06-01T00:00:00Z')
    );
    expect(later).toEqual({ kind: 'fixed', amount: 89 });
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
