import {
  applySuggestion,
  estimate,
  MAX_SUGGESTIONS,
  RULE_PRIORITY,
  suggest,
} from '../index';
import type {
  PlanAnswers,
  PlanContext,
  PlanItem,
  PlanSelection,
} from '../index';

const AT = new Date('2026-12-02T12:00:00Z');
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
const ctx = (
  persona: PlanContext['persona'],
  extra: Partial<PlanContext> = {},
  answers: Partial<PlanAnswers> = {}
): PlanContext => ({
  persona,
  region: 'united-states',
  ...(persona === 'organization' ? { teamSize: '11-50' as const } : {}),
  at: AT,
  ...extra,
  answers: { persona, region: extra.region ?? 'united-states', ...answers },
});
/** All rules that apply, ignoring the limit of two. */
const fired = (items: PlanItem[], c: PlanContext) =>
  suggest({ items }, c, { limit: 99 }).map((s) => s.ruleId);

describe('suggestion rules', () => {
  it('covers all 23 rules exactly once (17 accepted, the Launch Kit nudge, 5 book and pass rules)', () => {
    expect([...RULE_PRIORITY].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 23 }, (_, i) => i + 1)
    );
  });

  it('1: website without a brand → Design Starter (not when happy with the logo)', () => {
    expect(
      fired([item('development', 'starter')], ctx('individual'))
    ).toContain(1);
    expect(
      fired(
        [item('development', 'starter')],
        ctx(
          'individual',
          {},
          { brandWeb: { need: 'website', hasLogo: 'happy' } }
        )
      )
    ).not.toContain(1);
  });

  it('2: any website → a Care Plan (Plus if they want us to update it); US only', () => {
    const s = suggest(
      { items: [item('development', 'starter')] },
      ctx('individual', {}, { brandWeb: { need: 'website', updates: 'you' } }),
      { limit: 99 }
    );
    expect(s.find((x) => x.ruleId === 2)?.action).toEqual({
      type: 'add',
      item: { offeringId: 'website-care', tierId: 'plus', source: 'suggested' },
    });
    expect(
      fired(
        [item('development', 'starter')],
        ctx('individual', { region: 'international' })
      )
    ).not.toContain(2);
  });

  it('3: website → email setup (new solopreneurs) or the assessment; never individuals', () => {
    const solo = suggest(
      { items: [item('development', 'starter')] },
      ctx('solopreneur'),
      { limit: 99 }
    ).find((s) => s.ruleId === 3)!;
    expect([solo.title, solo.priceText]).toEqual([
      'Get email on your domain',
      '$349',
    ]);
    const team = suggest(
      { items: [item('development', 'starter')] },
      ctx('organization'),
      { limit: 99 }
    ).find((s) => s.ruleId === 3)!;
    expect([team.title, team.priceText]).toEqual([
      'Check your business technology',
      '$299',
    ]);
    expect(
      fired([item('development', 'starter')], ctx('individual'))
    ).not.toContain(3);
  });

  it('4: Premium Design → Development Signature', () => {
    expect(fired([item('design', 'premium')], ctx('individual'))).toContain(4);
    expect(
      fired([item('design', 'signature')], ctx('individual'))
    ).not.toContain(4);
  });

  it('5: design → Discovery & Systems Audit, for businesses only', () => {
    expect(fired([item('design', 'starter')], ctx('solopreneur'))).toContain(5);
    expect(fired([item('design', 'starter')], ctx('individual'))).not.toContain(
      5
    );
  });

  it('6: Starter IT with 6+ users → Signature, for teams', () => {
    expect(
      fired([item('it-support', 'starter', { users: 6 })], ctx('organization'))
    ).toContain(6);
    expect(
      fired([item('it-support', 'starter', { users: 5 })], ctx('organization'))
    ).not.toContain(6);
  });

  it('7: IT plan + uses or plans Azure → Azure Essentials', () => {
    expect(
      fired(
        [item('it-support', 'starter')],
        ctx('organization', {}, { tech: { need: 'yes', azure: 'planning' } })
      )
    ).toContain(7);
    expect(
      fired(
        [item('it-support', 'starter')],
        ctx('organization', {}, { tech: { need: 'yes', azure: 'no' } })
      )
    ).not.toContain(7);
  });

  it('8: team IT plan → security training, sized to the team (not Premium, which includes it)', () => {
    const s = suggest(
      { items: [item('it-support', 'signature', { users: 12 })] },
      ctx('organization'),
      { limit: 99 }
    ).find((x) => x.ruleId === 8)!;
    expect(s.action).toEqual({
      type: 'add-on',
      offeringId: 'it-support',
      addOn: { id: 'security-training', quantity: 12 },
    });
    expect(
      fired([item('it-support', 'premium')], ctx('organization'))
    ).not.toContain(8);
  });

  it('9: consulting + "plan and help" → IT Support (tools friction) or Development', () => {
    const answers = (friction: ('tools' | 'offers')[]) => ({
      strategy: {
        need: 'yes' as const,
        carryOut: 'plan-and-help' as const,
        friction,
      },
    });
    const it = suggest(
      { items: [item('consulting', 'discovery-audit')] },
      ctx('organization', {}, answers(['tools'])),
      { limit: 99 }
    ).find((s) => s.ruleId === 9)!;
    expect(it.action).toMatchObject({
      type: 'add',
      item: { offeringId: 'it-support', tierId: 'starter' },
    });
    const dev = suggest(
      { items: [item('consulting', 'discovery-audit')] },
      ctx('organization', {}, answers(['offers'])),
      { limit: 99 }
    ).find((s) => s.ruleId === 9)!;
    expect(dev.action).toMatchObject({
      type: 'add',
      item: { offeringId: 'development', tierId: 'signature' },
    });
  });

  it('10: muscle goal on standard training → the Hypertrophy version', () => {
    const s = suggest(
      { items: [item('personal-training', 'hybrid-pt')] },
      ctx(
        'individual',
        { region: 'wasatch-front' },
        { body: { need: 'yes', goal: 'muscle' } }
      ),
      { limit: 99 }
    ).find((x) => x.ruleId === 10)!;
    expect(s.action).toEqual({
      type: 'swap-tier',
      offeringId: 'personal-training',
      fromTierId: 'hybrid-pt',
      toTierId: 'hybrid-hypertrophy',
    });
  });

  it('11: training + "keep starting over" → Identity in Motion', () => {
    expect(
      fired(
        [item('personal-training', 'online-pt-only')],
        ctx('individual', {}, { identity: { stuck: 'yes' } })
      )
    ).toContain(11);
  });

  it('12: standard training → advanced nutrition (unless they said no)', () => {
    expect(
      fired([item('personal-training', 'online-pt-only')], ctx('individual'))
    ).toContain(12);
    expect(
      fired(
        [item('personal-training', 'online-pt-only')],
        ctx('individual', {}, { body: { need: 'yes', nutrition: 'no' } })
      )
    ).not.toContain(12);
    expect(
      fired(
        [item('personal-training', 'online-hypertrophy')],
        ctx('individual')
      )
    ).not.toContain(12);
  });

  it('13: Identity in Motion → Complete Bundle, or the Founders Pass for community', () => {
    const bundle = suggest(
      { items: [item('identity-in-motion', 'program')] },
      ctx('individual'),
      { limit: 99 }
    ).find((s) => s.ruleId === 13)!;
    expect(bundle.action).toMatchObject({
      item: { tierId: 'complete-bundle' },
    });
    expect(bundle.priceText).toBe('See price on the Fluxline Store');
    const pass = suggest(
      { items: [item('identity-in-motion', 'program')] },
      ctx('individual', {}, { identity: { stuck: 'yes', community: true } }),
      { limit: 99 }
    ).find((s) => s.ruleId === 13)!;
    expect(pass.action).toMatchObject({ item: { tierId: 'founders-pass' } });
    expect(pass.priceText).toBe('See price on the Fluxline Store');
  });

  it('14: coaching → Complete Bundle, except the 12-week program (which includes it)', () => {
    expect(
      fired([item('resonance-core-coaching', 'eight-week')], ctx('individual'))
    ).toContain(14);
    expect(
      fired([item('resonance-core-coaching', 'twelve-week')], ctx('individual'))
    ).not.toContain(14);
  });

  it('15: solopreneur with only business services → Identity in Motion; never teams', () => {
    expect(fired([item('design', 'starter')], ctx('solopreneur'))).toContain(
      15
    );
    expect(
      fired(
        [
          item('design', 'starter'),
          item('personal-training', 'online-pt-only'),
        ],
        ctx('solopreneur')
      )
    ).not.toContain(15);
    expect(
      fired([item('design', 'starter')], ctx('organization'))
    ).not.toContain(15);
  });

  it('16: empty plan → free conversation, Preview PDF, podcast', () => {
    expect(suggest({ items: [] }, ctx('individual'))).toEqual([
      {
        ruleId: 16,
        title: 'Not sure yet? Start here.',
        because:
          'A short, free conversation is the fastest way to find what fits.',
        action: {
          type: 'resources',
          resources: ['conversation', 'preview-pdf', 'podcast'],
        },
      },
    ]);
  });

  it('17: budget signals → prepaid hours instead of a plan, or one coaching session', () => {
    const idea = { strategy: { need: 'yes' as const, stage: 'idea' as const } };
    const it = suggest(
      { items: [item('it-support', 'starter')] },
      ctx('solopreneur', {}, idea),
      { limit: 99 }
    ).find((s) => s.ruleId === 17)!;
    expect(it.action).toEqual({
      type: 'add',
      item: { offeringId: 'it-hours', tierId: 'block-5', source: 'suggested' },
      replaces: { offeringId: 'it-support', tierId: 'starter' },
    });
    const coaching = suggest(
      { items: [item('resonance-core-coaching', 'twelve-week')] },
      ctx('individual', {}, { body: { need: 'yes', commitment: 'single' } }),
      { limit: 99 }
    ).find((s) => s.ruleId === 17)!;
    expect(coaching.action).toMatchObject({
      type: 'swap-tier',
      toTierId: 'single-session',
    });
  });
});

describe('suggestion manners', () => {
  const busy: PlanItem[] = [
    item('development', 'starter'),
    item('design', 'starter'),
  ];

  it(`shows at most ${MAX_SUGGESTIONS}, best first`, () => {
    const all = fired(busy, ctx('solopreneur'));
    expect(all.length).toBeGreaterThan(2);
    expect(
      suggest({ items: busy }, ctx('solopreneur')).map((s) => s.ruleId)
    ).toEqual(all.slice(0, 2));
  });

  it('skips rules the visitor dismissed', () => {
    const first = suggest({ items: busy }, ctx('solopreneur'))[0].ruleId;
    expect(
      suggest({ items: busy }, ctx('solopreneur'), { dismissed: [first] }).map(
        (s) => s.ruleId
      )
    ).not.toContain(first);
  });

  it('never suggests what the visitor cannot buy', () => {
    // Identity in Motion is US only; international solopreneurs don't get rule 15.
    expect(
      fired(
        [item('design', 'starter')],
        ctx('solopreneur', { region: 'international' })
      )
    ).not.toContain(15);
  });

  it('says nothing to 250+ organizations', () => {
    expect(
      suggest({ items: busy }, ctx('organization', { teamSize: '250+' }))
    ).toEqual([]);
  });

  it('writes titles and reasons without acronyms (D-012)', () => {
    const everything = [
      item('development', 'starter'),
      item('design', 'premium'),
      item('it-support', 'starter', { users: 8 }),
      item('consulting', 'discovery-audit'),
      item('personal-training', 'online-pt-only'),
      item('identity-in-motion', 'program'),
      item('resonance-core-coaching', 'eight-week'),
    ];
    const text = [
      ...suggest({ items: everything }, ctx('organization'), { limit: 99 }),
      ...suggest({ items: everything }, ctx('solopreneur'), { limit: 99 }),
      ...suggest({ items: [] }, ctx('individual')),
    ]
      .flatMap((s) => [s.title, s.because])
      .join(' ');
    // "IT" is part of the approved service name, so it isn't checked here.
    expect(text).not.toMatch(/\b(M365|RCF|PT|IiM|US|SMB)\b/);
  });
});

describe('applySuggestion', () => {
  it('adds an item', () => {
    const s = suggest(
      { items: [item('development', 'starter')] },
      ctx('individual')
    )[0];
    const next = applySuggestion(
      { items: [item('development', 'starter')] },
      s
    );
    expect(next.items.map((i) => [i.offeringId, i.tierId])).toEqual([
      ['development', 'starter'],
      ['design', 'starter'],
    ]);
  });

  it('replaces an item for a smaller start', () => {
    const plan: PlanSelection = {
      items: [
        item('it-support', 'starter', { addOns: [{ id: 'assessment' }] }),
      ],
    };
    const s = suggest(
      plan,
      ctx('solopreneur', {}, { strategy: { need: 'yes', stage: 'idea' } }),
      { limit: 99 }
    ).find((x) => x.ruleId === 17)!;
    expect(
      applySuggestion(plan, s).items.map((i) => [i.offeringId, i.tierId])
    ).toEqual([['it-hours', 'block-5']]);
  });

  it('swaps a tier and drops add-ons the new tier does not allow', () => {
    const plan: PlanSelection = {
      items: [
        item('personal-training', 'online-pt-only', {
          addOns: [{ id: 'advanced-nutrition' }],
        }),
      ],
    };
    const s = suggest(
      plan,
      ctx('individual', {}, { body: { need: 'yes', goal: 'muscle' } }),
      { limit: 99 }
    ).find((x) => x.ruleId === 10)!;
    expect(applySuggestion(plan, s).items).toEqual([
      {
        offeringId: 'personal-training',
        tierId: 'online-hypertrophy',
        addOns: [],
        source: 'visitor',
      },
    ]);
  });

  it('adds an add-on to the right item, and the estimate prices it', () => {
    const plan: PlanSelection = {
      items: [item('it-support', 'starter', { users: 8 })],
    };
    const s = suggest(plan, ctx('organization'), { limit: 99 }).find(
      (x) => x.ruleId === 8
    )!;
    const next = applySuggestion(plan, s);
    const line = estimate(next, ctx('organization')).lines.find(
      (l) => l.addOnId === 'security-training'
    )!;
    expect(line.amount).toEqual({ min: 40, max: 40 });
  });

  it('leaves the plan alone for resources', () => {
    const s = suggest({ items: [] }, ctx('individual'))[0];
    expect(applySuggestion({ items: [] }, s)).toEqual({ items: [] });
  });
});

describe('rule 18: the Launch Kit nudge', () => {
  const solo = ctx('solopreneur');
  const nudge = (items: PlanItem[], c = solo) =>
    suggest({ items }, c, { limit: 99 }).find((s) => s.ruleId === 18);

  it('offers the missing brand, website, or email setup, with the saving', () => {
    const missingDesign = nudge([
      item('development', 'starter'),
      item('it-support', undefined, { addOns: [{ id: 'email-setup' }] }),
    ])!;
    expect([
      missingDesign.title,
      missingDesign.because,
      missingDesign.priceText,
    ]).toEqual([
      'You\u2019re one step from the Launch Kit',
      'Add a Starter brand and the three come together as the Launch Kit for $2,599, saving $300.',
      '$800',
    ]);
    expect(
      nudge([
        item('design', 'starter'),
        item('it-support', undefined, { addOns: [{ id: 'email-setup' }] }),
      ])?.action
    ).toMatchObject({
      type: 'add',
      item: { offeringId: 'development', tierId: 'starter' },
    });
    expect(
      nudge([item('design', 'starter'), item('development', 'starter')])?.action
    ).toEqual({
      type: 'add',
      item: {
        offeringId: 'it-support',
        addOns: [{ id: 'email-setup' }],
        source: 'suggested',
      },
    });
  });

  it("doesn't offer the setup package to visitors who already have email, or an assessment", () => {
    const parts = [item('design', 'starter'), item('development', 'starter')];
    const withPlatform = (
      platform: 'microsoft-365' | 'google-workspace' | 'nothing'
    ) => ctx('solopreneur', {}, { tech: { need: 'yes', platform } });
    expect(nudge(parts, withPlatform('microsoft-365'))).toBeUndefined();
    expect(nudge(parts, withPlatform('google-workspace'))).toBeUndefined();
    expect(
      nudge([
        ...parts,
        item('it-support', undefined, { addOns: [{ id: 'assessment' }] }),
      ])
    ).toBeUndefined();
    expect(nudge(parts, withPlatform('nothing'))).toBeDefined();
  });

  it('adds the setup to an existing IT plan item, and the Launch Kit applies', () => {
    const plan: PlanSelection = {
      items: [
        item('design', 'starter'),
        item('development', 'starter'),
        item('it-support', 'starter', { users: 1 }),
      ],
    };
    const s = nudge(plan.items)!;
    expect(s.action).toEqual({
      type: 'add-on',
      offeringId: 'it-support',
      addOn: { id: 'email-setup' },
    });
    const next = applySuggestion(plan, s);
    expect(next.items[2].addOns).toEqual([{ id: 'email-setup' }]);
    expect(estimate(next, solo).adjustments.map((a) => a.ruleId)).toContain(
      'launch-kit'
    );
  });

  it('applies add-ons to an IT item without a monthly plan too', () => {
    const plan: PlanSelection = {
      items: [
        item('it-support', undefined, { addOns: [{ id: 'assessment' }] }),
      ],
    };
    const next = applySuggestion(plan, {
      ruleId: 18,
      title: '',
      because: '',
      action: {
        type: 'add-on',
        offeringId: 'it-support',
        addOn: { id: 'computer-backup' },
      },
    });
    expect(next.items[0].addOns).toEqual([
      { id: 'assessment' },
      { id: 'computer-backup' },
    ]);
  });

  it("doesn't fire with all three, with one, for other tiers, for others, or abroad", () => {
    const kit = [
      item('design', 'starter'),
      item('development', 'starter'),
      item('it-support', undefined, { addOns: [{ id: 'email-setup' }] }),
    ];
    expect(nudge(kit)).toBeUndefined();
    expect(nudge([item('design', 'starter')])).toBeUndefined();
    expect(
      nudge([
        item('design', 'signature'),
        item('development', 'starter'),
        item('it-support', undefined, { addOns: [{ id: 'email-setup' }] }),
      ])
    ).toBeUndefined();
    expect(nudge(kit.slice(0, 2), ctx('organization'))).toBeUndefined();
    expect(
      nudge(kit.slice(0, 2), ctx('solopreneur', { region: 'international' }))
    ).toBeUndefined();
  });

  it('is shown first, and rule 1 never repeats the same suggestion', () => {
    const shown = suggest(
      {
        items: [
          item('development', 'starter'),
          item('it-support', undefined, { addOns: [{ id: 'email-setup' }] }),
        ],
      },
      solo
    );
    expect(shown[0].ruleId).toBe(18);
    expect(shown.map((x) => x.ruleId)).not.toContain(1); // same "add Design Starter"
  });
});

describe('rules 19–23: book and pass savings', () => {
  const person = ctx('individual');
  const book = (tierId: string, extra: Partial<PlanItem> = {}) =>
    item('resonance-core-products', tierId, extra);
  const fire = (items: PlanItem[], c = person) =>
    suggest({ items }, c, { limit: 99 });
  const byRule = (items: PlanItem[], rule: number, c = person) =>
    fire(items, c).find((s) => s.ruleId === rule);
  const SEE_STORE = 'See price on the Fluxline Store';
  /** Store lines never carry a figure, whatever the plan holds. */
  const storeLinesHaveNoFigure = (sel: PlanSelection) =>
    estimate(sel, person)
      .lines.filter((l) => l.channel === 'store')
      .every((l) => l.amount === undefined && l.priceText === SEE_STORE);

  it('19: an eBook alone → "Add the workbook in one bundle"', () => {
    const s = byRule([book('ebook')], 19)!;
    expect([s.title, s.priceText]).toEqual([
      'Add the workbook in one bundle',
      SEE_STORE,
    ]);
    expect(byRule([book('ebook'), book('workbook')], 19)).toBeUndefined();
  });

  it('20: single editions → the cheapest bundle that covers them, only when it saves', () => {
    expect(byRule([book('ebook'), book('workbook')], 20)?.title).toBe(
      'Bundle and save'
    );
    const all = byRule(
      [book('ebook'), book('audiobook'), book('workbook')],
      20
    )!;
    expect([all.title, all.because, all.priceText]).toEqual([
      'Bundle and save',
      'The Complete Bundle includes them for less than buying each one.',
      SEE_STORE,
    ]);
    // Series eBook + audiobook series ($94.98) costs more than the Complete Bundle ($79.99).
    expect(byRule([book('ebook'), book('audiobook')], 20)?.title).toBe(
      'Bundle and save'
    );
    // Volume 1 editions are not bundled by rule 20 (the Volume 1 eBook has no regular price yet).
    expect(
      byRule([book('ebook-volume-1'), book('audiobook-volume-1')], 20)
    ).toBeUndefined();
    const next = applySuggestion(
      { items: [book('ebook'), book('audiobook'), book('workbook')] },
      all
    );
    expect(next.items.map((i) => i.tierId)).toEqual(['complete-bundle']);
    expect(storeLinesHaveNoFigure(next)).toBe(true);
  });

  it('21: a book and the Companion → the Founders Pass, which replaces them', () => {
    const items = [
      book('complete-bundle'),
      book('companion'),
      item('identity-in-motion', 'program'),
    ];
    const s = byRule(items, 21)!;
    expect([s.because, s.priceText]).toEqual([
      'Every digital edition, the Companion, and Identity in Motion, plus community and cohort sessions, for less than buying them separately.',
      SEE_STORE,
    ]);
    const next = applySuggestion({ items }, s);
    expect(next.items.map((i) => i.tierId)).toEqual(['founders-pass']);
    expect(storeLinesHaveNoFigure(next)).toBe(true);
    // US only.
    expect(
      byRule(
        items.slice(0, 2),
        21,
        ctx('individual', { region: 'international' })
      )
    ).toBeUndefined();
  });

  it('22: Identity in Motion on its own with a pre-order → the pre-order add-on', () => {
    const items = [
      book('complete-bundle'),
      item('identity-in-motion', 'program'),
    ];
    const s = byRule(items, 22)!;
    expect([s.title, s.because, s.priceText]).toEqual([
      'Get Identity in Motion with your pre-order',
      'Added to your book pre-order, Identity in Motion costs less than on its own, through January 4, 2027.',
      SEE_STORE,
    ]);
    const next = applySuggestion({ items }, s);
    expect(next.items).toEqual([
      {
        offeringId: 'resonance-core-products',
        tierId: 'complete-bundle',
        addOns: [{ id: 'identity-in-motion-with-preorder' }],
        source: 'visitor',
      },
    ]);
    expect(storeLinesHaveNoFigure(next)).toBe(true);
  });

  it('23: the Companion on its own with a bundle → the bundle add-on', () => {
    const items = [book('ebook-workbook'), book('companion')];
    const s = byRule(items, 23)!;
    expect([s.title, s.priceText]).toEqual([
      'Get the Companion with your bundle',
      SEE_STORE,
    ]);
    const next = applySuggestion({ items }, s);
    expect(
      next.items.map((i) => [i.tierId, i.addOns?.map((a) => a.id)])
    ).toEqual([['ebook-workbook', ['companion-with-bundle']]]);
    expect(storeLinesHaveNoFigure(next)).toBe(true);
  });

  it('drop the pre-order add-ons after pre-order pricing ends', () => {
    const later = ctx('individual', { at: new Date('2027-02-01T12:00:00Z') });
    const items = [
      book('ebook'),
      book('audiobook'),
      book('workbook'),
      book('companion'),
      item('identity-in-motion', 'program'),
    ];
    expect(
      fire(items, later)
        .map((s) => s.ruleId)
        .filter((r) => r === 22 || r === 23)
    ).toEqual([]);
  });

  it('lead the list, since they save money on what the visitor already chose', () => {
    const shown = suggest(
      {
        items: [
          book('ebook'),
          book('workbook'),
          item('resonance-core-coaching', 'eight-week'),
        ],
      },
      person
    );
    expect(shown[0].ruleId).toBe(20);
  });
});
