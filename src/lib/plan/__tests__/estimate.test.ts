import { ESTIMATE_DISCLAIMER, estimate } from '../index';
import type { PlanContext, PlanItem } from '../index';

const AT = new Date('2026-12-02T12:00:00Z');
const ctx = (overrides: Partial<PlanContext> = {}): PlanContext => ({
  persona: 'organization',
  region: 'united-states',
  teamSize: '11-50',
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

describe('estimate: IT plans (D-025, D-029)', () => {
  it('covers 5 users in the flat price', () => {
    const line = estimate(
      { items: [item('it-support', 'starter', { users: 5 })] },
      ctx()
    ).lines[0];
    expect([line.amount, line.detail, line.priceText]).toEqual([
      { min: 149, max: 149 },
      'Up to 5 users',
      '$149/month',
    ]);
  });

  it('charges the 12-month price for the plan, and $25 for each extra user', () => {
    const line = estimate(
      {
        items: [
          item('it-support', 'signature', { users: 12, term: '12-month' }),
        ],
      },
      ctx()
    ).lines[0];
    expect([line.amount, line.detail]).toEqual([
      { min: 224 + 7 * 25, max: 224 + 7 * 25 },
      'Up to 5 users + 7 more × $25 (12-month agreement)',
    ]);
  });

  it('turns 51+ users into a custom quote', () => {
    const est = estimate(
      { items: [item('it-support', 'premium', { users: 51 })] },
      ctx()
    );
    expect(est.lines[0]).toMatchObject({
      status: 'quote',
      priceText: 'Custom quote',
    });
    expect(est.totals.monthly).toEqual({ min: 0, max: 0 });
    expect(est.hasUnpricedLines).toBe(true);
  });

  it('prices per-user and per-computer add-ons by head count', () => {
    const est = estimate(
      {
        items: [
          item('it-support', 'starter', {
            users: 8,
            devices: 6,
            addOns: [{ id: 'security-training' }, { id: 'computer-backup' }],
          }),
        ],
      },
      ctx()
    );
    expect(est.lines.map((l) => [l.key, l.amount, l.detail])).toEqual([
      [
        'it-support/starter',
        { min: 224, max: 224 },
        'Up to 5 users + 3 more × $25',
      ],
      [
        'it-support/+security-training',
        { min: 40, max: 40 },
        '8 × $5/user/month',
      ],
      [
        'it-support/+computer-backup',
        { min: 60, max: 60 },
        '6 × $10/computer/month',
      ],
    ]);
    expect(est.totals.monthly).toEqual({ min: 324, max: 324 });
  });

  it('prices the assessment on its own, with no plan and no credit', () => {
    const est = estimate(
      {
        items: [
          item('it-support', undefined, { addOns: [{ id: 'assessment' }] }),
        ],
      },
      ctx()
    );
    expect(est.totals).toMatchObject({
      oneTime: { min: 299, max: 299 },
      firstYear: { min: 299, max: 299 },
    });
  });

  it('drops tier-only add-ons on an add-on-only item', () => {
    const est = estimate(
      {
        items: [
          item('it-support', undefined, {
            addOns: [{ id: 'security-training' }],
          }),
        ],
      },
      ctx()
    );
    expect(est.lines).toEqual([]);
    expect(est.removed[0].reason).toBe(
      'Security awareness training isn\u2019t available with this option.'
    );
  });
});

describe('estimate: who and where (D-003, D-009, D-010, D-014)', () => {
  it('removes IT support for individuals', () => {
    const est = estimate(
      { items: [item('it-support', 'starter')] },
      ctx({ persona: 'individual', teamSize: undefined })
    );
    expect(est.lines).toEqual([]);
    expect(est.removed).toEqual([
      {
        offeringId: 'it-support',
        tierId: 'starter',
        reason:
          'IT Support: Microsoft 365 & Azure isn\u2019t offered for this kind of plan.',
        itemIndex: 0,
      },
    ]);
  });

  it('removes everything but consulting, design, development, and digital books outside the US', () => {
    const est = estimate(
      {
        items: [
          item('personal-training', 'online-pt-only'),
          item('design', 'starter'),
          item('resonance-core-products', 'ebook'),
          item('resonance-core-products', 'founders-pass'),
        ],
      },
      ctx({
        persona: 'individual',
        region: 'international',
        teamSize: undefined,
      })
    );
    expect(est.lines.map((l) => l.key)).toEqual([
      'design/starter',
      'resonance-core-products/ebook',
    ]);
    expect(est.removed.map((r) => r.reason)).toEqual([
      'Personal Training & Wellness isn\u2019t offered outside the United States.',
      'Founders Pass isn\u2019t offered outside the United States.',
    ]);
  });

  it('removes in-person training outside the Wasatch Front', () => {
    const est = estimate(
      { items: [item('personal-training', 'hybrid-pt')] },
      ctx({
        persona: 'individual',
        region: 'united-states',
        teamSize: undefined,
      })
    );
    expect(est.removed[0].reason).toBe(
      'Hybrid Personal Training is only offered along the Wasatch Front.'
    );
  });

  it('removes Azure Management without an IT Support plan', () => {
    const est = estimate(
      { items: [item('azure-management', 'essentials')] },
      ctx()
    );
    expect(est.removed[0].reason).toBe(
      'Azure Management is an add-on to an IT Support: Microsoft 365 & Azure plan.'
    );
  });

  it('keeps coaching for teams "on request" when the visitor adds it (D-006)', () => {
    const est = estimate(
      { items: [item('resonance-core-coaching', 'single-session')] },
      ctx()
    );
    expect(est.lines[0].amount).toEqual({ min: 150, max: 150 });
  });

  it("shows coming-soon cohorts and let's-talk team seats without amounts", () => {
    const est = estimate(
      {
        items: [
          item('resonance-core-cohorts', 'cohort'),
          item('resonance-core-teams', 'bulk-and-seats'),
        ],
      },
      ctx()
    );
    expect(est.lines.map((l) => [l.status, l.priceText])).toEqual([
      ['coming-soon', 'Coming soon'],
      ['lets-talk', 'Let\u2019s talk'],
    ]);
  });
});

describe('estimate: prices and dates', () => {
  it('uses commitment-term prices for Personal Training', () => {
    const est = estimate(
      {
        items: [
          item('personal-training', 'online-pt-only', { term: '12-month' }),
        ],
      },
      ctx({ persona: 'individual', teamSize: undefined })
    );
    expect([est.lines[0].amount, est.lines[0].detail]).toEqual([
      { min: 225, max: 225 },
      '12-month commitment',
    ]);
  });

  it('multiplies per-session prices by quantity', () => {
    const est = estimate(
      { items: [item('personal-training', 'single-session', { quantity: 3 })] },
      ctx({
        persona: 'individual',
        region: 'wasatch-front',
        teamSize: undefined,
      })
    );
    expect([est.lines[0].amount, est.lines[0].detail]).toEqual([
      { min: 300, max: 300 },
      '3 × $100/session',
    ]);
  });

  it('keeps "from" prices open', () => {
    const est = estimate(
      { items: [item('consulting', 'strategy-roadmap')] },
      ctx()
    );
    expect([est.lines[0].priceText, est.totals.oneTime]).toEqual([
      'From $2,000',
      { min: 2000, max: 2000, open: true },
    ]);
  });

  it('keeps store items on "see the store" after pre-order pricing ends and reports retired tiers', () => {
    const est = estimate(
      {
        items: [
          item('resonance-core-products', 'complete-bundle'),
          item('resonance-core-products', 'everything-bundle'),
        ],
      },
      ctx({
        persona: 'individual',
        teamSize: undefined,
        at: new Date('2027-02-01T12:00:00Z'),
      })
    );
    expect(est.lines.map((l) => [l.key, l.status, l.priceText])).toEqual([
      [
        'resonance-core-products/complete-bundle',
        'see-store',
        'See price on the Fluxline Store',
      ],
    ]);
    expect(est.removed[0].reason).toBe(
      'Everything Bundle is no longer offered.'
    );
  });

  it("drops Design's website-design add-on when the plan includes a website", () => {
    const est = estimate(
      {
        items: [
          item('design', 'starter', { addOns: [{ id: 'website-design' }] }),
          item('development', 'starter'),
        ],
      },
      ctx()
    );
    expect(est.lines.map((l) => l.key)).toEqual([
      'design/starter',
      'development/starter',
    ]);
    expect(est.removed[0].reason).toBe(
      'Website design is already part of your website project.'
    );
  });

  it('keeps store items out of the invoiced totals, with no figure', () => {
    const est = estimate(
      {
        items: [
          item('resonance-core-products', 'founders-pass'),
          item('mentoring', 'single-session'),
        ],
      },
      ctx({ persona: 'individual', teamSize: undefined })
    );
    expect(est.totals).toEqual({
      oneTime: { min: 125, max: 125 },
      monthly: { min: 0, max: 0 },
      firstYear: { min: 125, max: 125 },
    });
    const pass = est.lines.find((l) => l.tierId === 'founders-pass')!;
    expect(pass).toMatchObject({
      channel: 'store',
      status: 'see-store',
      priceText: 'See price on the Fluxline Store',
    });
    expect(pass.amount).toBeUndefined();
  });

  it('keeps store lines pointed at the store for 250+ teams', () => {
    const est = estimate(
      {
        items: [
          item('it-support', 'signature'),
          item('resonance-core-products', 'complete-bundle'),
        ],
      },
      ctx({ teamSize: '250+' })
    );
    expect(est.letsTalk).toBe('large-organization');
    expect(est.lines.map((l) => [l.channel, l.status, l.priceText])).toEqual([
      ['invoice', 'lets-talk', 'Let\u2019s talk'],
      ['store', 'see-store', 'See price on the Fluxline Store'],
    ]);
    expect(est.lines[1].amount).toBeUndefined();
    expect(est.hasUnpricedLines).toBe(true);
  });

  it('is valid for 30 days and carries the disclaimer text', () => {
    expect(estimate({ items: [] }, ctx()).validUntil).toBe('2027-01-01');
    expect(ESTIMATE_DISCLAIMER).toMatch(/rough, non-binding estimate/);
    expect(ESTIMATE_DISCLAIMER).not.toMatch(/\bUS\b/);
  });
});

describe('estimate: lines know their plan item', () => {
  it('tags lines and removals with the index of the item they came from', () => {
    const est = estimate(
      {
        items: [
          item('personal-training', 'hybrid-pt'), // removed outside the Wasatch Front
          item('consulting', 'discovery-audit'),
          item('consulting', 'process-documentation'),
          item('it-support', 'starter', { addOns: [{ id: 'assessment' }] }),
        ],
      },
      ctx({ persona: 'solopreneur', teamSize: undefined })
    );
    expect(est.removed.map((r) => r.itemIndex)).toEqual([0]);
    expect(est.lines.map((l) => [l.key, l.itemIndex])).toEqual([
      ['consulting/discovery-audit', 1],
      ['consulting/process-documentation', 2],
      ['it-support/starter', 3],
      ['it-support/+assessment', 3],
    ]);
  });
});
