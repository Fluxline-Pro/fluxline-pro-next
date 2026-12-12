/**
 * Store products never show a figure. Whatever the plan holds and whatever
 * the date (before or after pre-order pricing ends), store lines, totals, and
 * suggestions that touch a store product carry no dollar amount.
 */
import { OFFERINGS, PREORDER_ENDS, type Offering } from '../../offerings';
import { estimate, suggest } from '../index';
import type { PlanContext, PlanItem, Suggestion } from '../index';

const SEE_STORE = 'See price on the Fluxline Store';
const FIGURE = /\$\s?\d/;
const DATES = [
  '2026-12-10T12:00:00Z',
  '2027-01-04T23:59:00Z', // 16:59 in Denver, the last minute before the UTC cutoff
  '2027-01-05T00:00:00Z',
  '2027-02-01T12:00:00Z',
];

const storeOfferings = OFFERINGS.filter((o) => o.channel === 'store');
const isStore = (id: string) => storeOfferings.some((o) => o.id === id);

const item = (
  offeringId: PlanItem['offeringId'],
  tierId: string,
  addOns: string[] = []
): PlanItem => ({
  offeringId,
  tierId,
  ...(addOns.length ? { addOns: addOns.map((id) => ({ id })) } : {}),
  source: 'visitor',
});

/** Every store tier, alone and with every add-on the catalog lists for it. */
function storePlans(o: Offering): PlanItem[][] {
  return o.tiers.flatMap((t) => {
    const addOns = (o.addOns ?? [])
      .filter((a) => !a.tierIds || a.tierIds.includes(t.id))
      .map((a) => a.id);
    return [[item(o.id, t.id)], [item(o.id, t.id, addOns)]];
  });
}

/** Mixed plans that make the book and pass rules (19–23) fire. */
const RULE_PLANS: PlanItem[][] = [
  [item('resonance-core-products', 'ebook')],
  [
    item('resonance-core-products', 'ebook'),
    item('resonance-core-products', 'audiobook'),
    item('resonance-core-products', 'workbook'),
  ],
  [
    item('resonance-core-products', 'complete-bundle'),
    item('resonance-core-products', 'companion'),
    item('identity-in-motion', 'program'),
  ],
  [
    item('resonance-core-products', 'ebook-workbook'),
    item('resonance-core-products', 'companion'),
  ],
  [item('identity-in-motion', 'program'), item('mentoring', 'single-session')],
  [item('resonance-core-coaching', 'eight-week')],
];

/** Plans that make rules 11 and 15 (which add Identity in Motion) fire. */
const IDENTITY_PLANS: PlanItem[][] = [
  [item('personal-training', 'online-pt-only')],
  [item('development', 'starter')],
];

const STORE_PLANS = storeOfferings.flatMap(storePlans);
const PLANS = [...STORE_PLANS, ...RULE_PLANS, ...IDENTITY_PLANS];
const PREORDER_ENDS_AT = Date.parse(`${PREORDER_ENDS}T00:00:00Z`);

const touchesStore = (s: Suggestion): boolean => {
  const a = s.action;
  const refs =
    a.type === 'add'
      ? [a.item, ...([] as { offeringId: string }[]).concat(a.replaces ?? [])]
      : a.type === 'add-on'
        ? [{ offeringId: a.offeringId }, ...(a.replaces ?? [])]
        : a.type === 'swap-tier'
          ? [{ offeringId: a.offeringId }]
          : [];
  return refs.some((r) => isStore(r.offeringId));
};

describe.each(DATES)('store products on %s', (iso) => {
  const ctx = (persona: PlanContext['persona']): PlanContext => ({
    persona,
    region: 'united-states',
    at: new Date(iso),
    answers: {
      persona,
      region: 'united-states',
      identity: { stuck: 'yes', community: true },
    },
  });
  const PERSONAS = ['individual', 'solopreneur'] as const;

  /** Checks every plan for figures; returns the store rules that fired. */
  function sweep(persona: PlanContext['persona']): Set<number> {
    const fired = new Set<number>();
    for (const items of PLANS) {
      const est = estimate({ items }, ctx(persona));
      const store = est.lines.filter((l) => l.channel === 'store');
      for (const line of store) {
        expect(line.amount).toBeUndefined();
        expect(line.priceText).toBe(SEE_STORE);
        expect(`${line.label} ${line.detail ?? ''}`).not.toMatch(FIGURE);
      }
      expect(Object.keys(est.totals)).toEqual([
        'oneTime',
        'monthly',
        'firstYear',
      ]);
      for (const s of suggest({ items }, ctx(persona), { limit: 99 })) {
        if (!touchesStore(s)) continue;
        fired.add(s.ruleId);
        expect(`${s.title} ${s.because}`).not.toMatch(FIGURE);
        expect(s.priceText).toBe(SEE_STORE);
      }
    }
    return fired;
  }

  it.each(PERSONAS)('carry no figure for %s plans', (persona) => {
    sweep(persona);
  });

  it('add nothing to the totals for store-only plans', () => {
    const zero = { min: 0, max: 0 };
    for (const items of STORE_PLANS) {
      const est = estimate({ items }, ctx('individual'));
      expect(est.totals).toEqual({
        oneTime: zero,
        monthly: zero,
        firstYear: zero,
      });
      expect(est.hasUnpricedLines).toBe(false);
    }
  });

  it('exercised every rule that suggests a store product', () => {
    const always = [11, 13, 14, 15];
    // Regular prices are known, so the saving rules (19-21) hold all the time;
    // the pre-order add-ons (22, 23) end with pre-order pricing.
    const savings = [19, 20, 21];
    const preorderOnly = [22, 23];
    const expected = [
      ...always,
      ...savings,
      ...(Date.parse(iso) < PREORDER_ENDS_AT ? preorderOnly : []),
    ].sort((x, y) => x - y);
    const fired = new Set(PERSONAS.flatMap((p) => [...sweep(p)]));
    expect([...fired].sort((a, b) => a - b)).toEqual(expected);
  });
});

it('covers both store offerings', () => {
  expect(storeOfferings.map((o) => o.id).sort()).toEqual([
    'identity-in-motion',
    'resonance-core-products',
  ]);
});
