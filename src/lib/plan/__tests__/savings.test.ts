import { estimate, launchKitNormalPrice, LAUNCH_KIT_PRICE } from '../index';
import type { PlanContext, PlanItem, PlanSelection } from '../index';

const AT = new Date('2026-12-02T12:00:00Z');
const ctx = (overrides: Partial<PlanContext> = {}): PlanContext => ({
  persona: 'solopreneur',
  region: 'united-states',
  at: AT,
  ...overrides,
});
const item = (
  offeringId: PlanItem['offeringId'],
  tierId?: string,
  extra: Partial<PlanItem> = {}
): PlanItem => ({
  offeringId,
  ...(tierId ? { tierId } : {}),
  ...extra,
  source: 'visitor',
});
const rules = (selection: PlanSelection, c = ctx()) =>
  estimate(selection, c).adjustments.map((a) => [
    a.ruleId,
    a.appliesTo,
    a.amount,
  ]);

describe('savings', () => {
  it('Launch Kit is $2,599, normally $2,899 (D-042)', () => {
    expect(LAUNCH_KIT_PRICE).toBe(2599);
    expect(launchKitNormalPrice(AT)).toBe(2899);
  });

  it('Brand + Website: 10% off design + development, add-ons included', () => {
    expect(
      rules(
        {
          items: [
            item('design', 'signature'),
            item('development', 'signature', { addOns: [{ id: 'payments' }] }),
          ],
        },
        ctx({ persona: 'individual' })
      )
    ).toEqual([['brand-website', 'one-time', { min: -545, max: -845 }]]);
  });

  it('Launch Kit is solopreneurs only; others get Brand + Website', () => {
    const kit: PlanSelection = {
      items: [
        item('design', 'starter'),
        item('development', 'starter'),
        item('it-support', undefined, { addOns: [{ id: 'email-setup' }] }),
      ],
    };
    expect(rules(kit)[0][0]).toBe('launch-kit');
    expect(
      rules(kit, ctx({ persona: 'organization', teamSize: '2-10' }))[0][0]
    ).toBe('brand-website');
  });

  it('Launch Kit and Brand + Website never stack: the larger wins', () => {
    // With a $1,500+ online store, 10% of the project beats $300.
    const big: PlanSelection = {
      items: [
        item('design', 'starter'),
        item('development', 'starter', { addOns: [{ id: 'online-store' }] }),
        item('it-support', undefined, { addOns: [{ id: 'email-setup' }] }),
      ],
    };
    expect(rules(big)).toEqual([
      ['brand-website', 'one-time', { min: -405, max: -530, open: true }],
    ]);
  });

  it('Build + Care: first month of Care free (first year only)', () => {
    const est = estimate(
      { items: [item('development', 'starter'), item('website-care', 'plus')] },
      ctx({ persona: 'individual' })
    );
    expect(
      est.adjustments.map((a) => [a.ruleId, a.appliesTo, a.amount])
    ).toEqual([['build-care', 'first-year', { min: -129, max: -129 }]]);
    expect(est.totals.monthly).toEqual({ min: 129, max: 129 });
    expect(est.totals.firstYear).toEqual({
      min: 1750 + 11 * 129,
      max: 3000 + 11 * 129,
    });
  });

  it('Build + Care uses the 12-month Care price when chosen', () => {
    expect(
      rules(
        {
          items: [
            item('development', 'starter'),
            item('website-care', 'essentials', { term: '12-month' }),
          ],
        },
        ctx({ persona: 'individual' })
      )
    ).toEqual([['build-care', 'first-year', { min: -53, max: -53 }]]);
  });

  it('the assessment is credited only when a monthly plan starts', () => {
    expect(
      rules({
        items: [
          item('it-support', undefined, { addOns: [{ id: 'assessment' }] }),
        ],
      })
    ).toEqual([]);
    expect(
      rules({
        items: [
          item('it-support', 'starter', { addOns: [{ id: 'assessment' }] }),
        ],
      })
    ).toEqual([['assessment-credit', 'first-year', { min: -299, max: -299 }]]);
  });

  it('Azure is 10% off only with Premium (D-032)', () => {
    const withTier = (tierId: string) => ({
      items: [item('it-support', tierId), item('azure-management', 'standard')],
    });
    expect(rules(withTier('signature'))).toEqual([]);
    expect(rules(withTier('premium'))).toEqual([
      ['azure-premium', 'monthly', { min: -20, max: -20 }],
    ]);
  });

  it('rush adds 25% to design and development only', () => {
    expect(
      rules(
        {
          items: [
            item('design', 'starter'),
            item('consulting', 'discovery-audit'),
          ],
          rush: true,
        },
        ctx({ persona: 'organization', teamSize: '2-10' })
      )
    ).toEqual([['rush', 'one-time', { min: 200, max: 200 }]]);
  });
});

describe('promo codes', () => {
  it('take their percentage off the first project', () => {
    expect(
      rules(
        {
          items: [item('consulting', 'discovery-audit')],
          promoCode: ' strategyscroll25 ',
        },
        ctx({ persona: 'organization', teamSize: '2-10' })
      )
    ).toEqual([
      ['promo:STRATEGYSCROLL25', 'one-time', { min: -188, max: -188 }],
    ]);
  });

  it('take their percentage off the first month of monthly services', () => {
    expect(
      rules(
        {
          items: [item('personal-training', 'online-pt-only')],
          promoCode: 'TRAININGSCROLL15',
        },
        ctx({ persona: 'individual' })
      )
    ).toEqual([
      ['promo:TRAININGSCROLL15', 'first-year', { min: -45, max: -45 }],
    ]);
  });

  it("don't stack with bundle savings: a bigger promo replaces them, with a note", () => {
    const est = estimate(
      {
        items: [item('design', 'premium'), item('development', 'premium')],
        promoCode: 'WEBSCROLL25',
      },
      ctx({ persona: 'individual' })
    );
    // 25% of $6,500 – $15,000 ($1,625 – $3,750) beats 10% of $9,200 – $17,700.
    expect(est.adjustments.map((a) => [a.ruleId, a.amount])).toEqual([
      ['promo:WEBSCROLL25', { min: -1625, max: -3750 }],
    ]);
    expect(est.notes.join(' ')).toMatch(
      /promo code saves more than the bundle savings/
    );
  });

  it('ignores a code for services that are not in the plan, with a note', () => {
    const est = estimate(
      {
        items: [
          item('design', 'premium'),
          item('development', 'premium'),
          item('website-care', 'pro'),
        ],
        promoCode: 'TRAININGSCROLL15',
      },
      ctx({ persona: 'individual' })
    );
    expect(est.adjustments.map((a) => a.ruleId)).toEqual([
      'brand-website',
      'build-care',
    ]);
    expect(est.notes.join(' ')).toMatch(
      /doesn’t apply to anything in this plan/
    );
  });

  it('keeps bundle savings when they beat the promo, with a note', () => {
    const est = estimate(
      {
        items: [
          item('design', 'premium'),
          item('development', 'premium'),
          item('consulting', 'discovery-audit'),
        ],
        promoCode: 'STRATEGYSCROLL25',
      },
      ctx({ persona: 'organization', teamSize: '2-10' })
    );
    expect(est.adjustments.map((a) => a.ruleId)).toEqual(['brand-website']);
    expect(est.notes.join(' ')).toMatch(
      /bundle savings \(\$920 – \$1,770\) are more than the promo code/
    );
  });

  it('says when a code is not recognized', () => {
    const est = estimate(
      { items: [item('design', 'starter')], promoCode: 'NOPE' },
      ctx()
    );
    expect(est.adjustments).toEqual([]);
    expect(est.notes).toContain('That promo code wasn\u2019t recognized.');
  });
});
