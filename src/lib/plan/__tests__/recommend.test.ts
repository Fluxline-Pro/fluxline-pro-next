import { areasFor, recommend } from '../index';
import type { PlanAnswers, PlanItem } from '../index';

const AT = new Date('2026-12-02T12:00:00Z');
const picks = (answers: PlanAnswers) =>
  recommend(answers, AT).items.map((i: PlanItem) => [
    i.offeringId,
    i.tierId,
    ...(i.addOns?.length ? [i.addOns.map((a) => a.id)] : []),
  ]);

const solo = (extra: Partial<PlanAnswers>): PlanAnswers => ({
  persona: 'solopreneur',
  region: 'united-states',
  ...extra,
});
const person = (extra: Partial<PlanAnswers>): PlanAnswers => ({
  persona: 'individual',
  region: 'united-states',
  ...extra,
});

describe('areasFor (question tree, D-010)', () => {
  it('orders areas by persona', () => {
    expect(areasFor('individual', 'wasatch-front')).toEqual([
      'body',
      'identity',
      'brand-web',
    ]);
    expect(areasFor('solopreneur', 'united-states')).toEqual([
      'brand-web',
      'tech',
      'strategy',
      'identity',
      'body',
    ]);
    expect(areasFor('organization', 'united-states')).toEqual([
      'tech',
      'strategy',
      'brand-web',
      'body',
    ]);
  });

  it('outside the US, asks about brand, web, strategy, and identity (book only)', () => {
    expect(areasFor('solopreneur', 'international')).toEqual([
      'brand-web',
      'strategy',
      'identity',
    ]);
    expect(areasFor('individual', 'international')).toEqual([
      'identity',
      'brand-web',
    ]);
    expect(areasFor('organization', 'international')).toEqual([
      'strategy',
      'brand-web',
    ]);
  });
});

describe('recommend: brand & web', () => {
  it.each([
    [{ need: 'brand', hasLogo: 'no' }, 'starter'],
    [{ need: 'brand', hasLogo: 'refresh' }, 'signature'],
    [
      {
        need: 'brand',
        hasLogo: 'no',
        designNeeds: ['style-guide'],
        hasGuidelines: 'no',
      },
      'signature',
    ],
    [
      { need: 'brand', hasLogo: 'no', designNeeds: ['custom-artwork'] },
      'signature',
    ],
    [
      { need: 'brand', designNeeds: ['website-design', 'app-design'] },
      'premium',
    ],
  ] as const)('design %j → %s', (brandWeb, tier) => {
    expect(picks(solo({ brandWeb: { ...brandWeb } }))[0].slice(0, 2)).toEqual([
      'design',
      tier,
    ]);
  });

  it('adds design add-ons that the tier does not include', () => {
    expect(
      picks(
        solo({
          brandWeb: {
            need: 'brand',
            hasLogo: 'no',
            designNeeds: ['website-design', 'social', 'print'],
          },
        })
      )
    ).toEqual([
      [
        'design',
        'starter',
        ['website-design', 'social-templates', 'print-piece'],
      ],
    ]);
  });

  it.each([
    ['simple', 'starter'],
    ['full', 'signature'],
    ['web-app', 'premium'],
    ['store', 'signature'],
    ['not-sure', 'starter'],
  ] as const)('website %s → %s', (siteType, tier) => {
    expect(
      picks(solo({ brandWeb: { need: 'website', siteType } }))[0].slice(0, 2)
    ).toEqual(['development', tier]);
  });

  it('treats "not sure" as Signature for teams', () => {
    expect(
      picks({
        persona: 'organization',
        region: 'united-states',
        teamSize: '2-10',
        brandWeb: { need: 'website', siteType: 'not-sure' },
      })[0].slice(0, 2)
    ).toEqual(['development', 'signature']);
  });

  it('adds website features, an editor, and moving old content', () => {
    expect(
      picks(
        solo({
          brandWeb: {
            need: 'website',
            siteType: 'simple',
            features: [
              'blog',
              'booking',
              'payments',
              'client-login',
              'forms',
              'connect-tools',
            ],
            hasWebsite: 'replace',
          },
        })
      )
    ).toEqual([
      [
        'development',
        'starter',
        [
          'blog-editor',
          'booking',
          'payments',
          'client-login',
          'forms',
          'tool-connection',
          'content-move',
        ],
      ],
    ]);
  });

  it('uses the online store instead of separate payments for stores', () => {
    expect(
      picks(
        solo({
          brandWeb: {
            need: 'website',
            siteType: 'store',
            features: ['payments'],
          },
        })
      )
    ).toEqual([['development', 'signature', ['online-store']]]);
  });

  it('sets rush only when there is a project and the visitor needs it fast', () => {
    expect(
      recommend(solo({ brandWeb: { need: 'brand', timing: 'asap' } }), AT).rush
    ).toBe(true);
    expect(
      recommend(solo({ brandWeb: { need: 'neither', timing: 'asap' } }), AT)
        .rush
    ).toBeUndefined();
  });
});

describe('recommend: tech & IT', () => {
  const team = (
    tech: PlanAnswers['tech'],
    teamSize: PlanAnswers['teamSize'] = '11-50'
  ): PlanAnswers => ({
    persona: 'organization',
    region: 'united-states',
    teamSize,
    tech,
  });

  it('never recommends IT to individuals (D-003)', () => {
    expect(
      picks(person({ tech: { need: 'yes', situation: ['monthly'] } }))
    ).toEqual([]);
  });

  it('starts brand-new solopreneurs with the setup package, plus a plan if they want monthly help', () => {
    expect(
      picks(
        solo({
          tech: { need: 'yes', situation: ['setup'], platform: 'nothing' },
        })
      )
    ).toEqual([['it-support', undefined, ['email-setup']]]);
    expect(
      picks(
        solo({
          tech: {
            need: 'yes',
            situation: ['setup', 'monthly'],
            platform: 'nothing',
          },
        })
      )
    ).toEqual([['it-support', 'starter', ['email-setup']]]);
  });

  it('starts everyone else with the assessment', () => {
    expect(
      picks(team({ need: 'yes', situation: ['monthly'], users: 8 }))
    ).toEqual([['it-support', 'starter', ['assessment']]]);
  });

  it.each([
    [{ situation: ['monthly'], users: 8 }, 'starter'],
    [{ situation: ['monthly', 'security'], users: 8 }, 'signature'],
    [
      { situation: ['monthly'], users: 8, compliance: ['cyber-insurance'] },
      'signature',
    ],
    [{ situation: ['monthly'], users: 8, compliance: ['none'] }, 'starter'],
    [{ situation: ['monthly'], users: 21 }, 'premium'],
  ] as const)('picks the plan from %j → %s', (tech, tier) => {
    expect(picks(team({ need: 'yes', ...tech }))[0][1]).toBe(tier);
  });

  it('uses a typical head count for the team size when none is given', () => {
    expect(
      recommend(team({ need: 'yes', situation: ['monthly'] }, '2-10'), AT)
        .items[0].users
    ).toBe(5);
    expect(
      recommend(team({ need: 'yes', situation: ['monthly'] }, '11-50'), AT)
        .items[0].users
    ).toBe(20);
  });

  it('suggests prepaid hours for a one-time fix', () => {
    expect(picks(team({ need: 'yes', situation: ['one-time'] }))).toEqual([
      ['it-hours', 'block-5'],
    ]);
  });

  it('adds a quoted project for moving to Microsoft 365', () => {
    expect(
      picks(team({ need: 'yes', situation: ['move', 'monthly'], users: 8 }))
    ).toEqual([['it-support', 'starter', ['assessment', 'one-time-project']]]);
  });

  it('adds Azure Essentials with a plan when they use Azure', () => {
    expect(
      picks(team({ need: 'yes', situation: ['setup'], azure: 'yes', users: 8 }))
    ).toEqual([
      ['it-support', 'starter', ['assessment']],
      ['azure-management', 'essentials'],
    ]);
  });

  it('offers only the assessment when they are not sure', () => {
    expect(picks(team({ need: 'not-sure' }))).toEqual([
      ['it-support', undefined, ['assessment']],
    ]);
  });
});

describe('recommend: strategy', () => {
  it('starts with the audit, and adds process documentation for process friction', () => {
    expect(
      picks(solo({ strategy: { need: 'yes', friction: ['processes'] } }))
    ).toEqual([
      ['consulting', 'discovery-audit'],
      ['consulting', 'process-documentation'],
    ]);
  });
});

describe('recommend: identity & growth', () => {
  it.each([
    [['read'], 'ebook'],
    [['listen'], 'audiobook'],
    [['write'], 'workbook'],
    [['read', 'write'], 'ebook-workbook'],
    [['read', 'listen'], 'complete-bundle'],
    [[], 'complete-bundle'],
  ] as const)('formats %j → %s', (formats, tier) => {
    expect(
      picks(
        person({
          identity: { stuck: 'yes', style: 'own', formats: [...formats] },
        })
      )
    ).toEqual([['resonance-core-products', tier]]);
  });

  it('suggests the Founders Pass when they want community', () => {
    expect(
      picks(
        person({ identity: { stuck: 'yes', style: 'own', community: true } })
      )
    ).toEqual([['resonance-core-products', 'founders-pass']]);
  });

  it.each([
    [
      { style: 'guided', healthFocus: 'yes' },
      ['identity-in-motion', 'program'],
    ],
    [
      { style: 'guided', healthFocus: 'no' },
      ['resonance-core-coaching', 'eight-week'],
    ],
    [{ style: 'coach' }, ['resonance-core-coaching', 'eight-week']],
    [
      { style: 'coach', clarity: 'yes' },
      ['resonance-core-coaching', 'twelve-week'],
    ],
    [{ style: 'mentoring' }, ['mentoring', 'four-session-pack']],
  ] as const)('%j → %j', (identity, expected) => {
    expect(picks(person({ identity: { stuck: 'yes', ...identity } }))).toEqual([
      expected,
    ]);
  });

  it('falls back to the book outside the US, where guided work is not offered (D-014, D-015)', () => {
    for (const style of ['coach', 'guided', 'mentoring'] as const) {
      expect(
        picks({
          persona: 'individual',
          region: 'international',
          identity: { stuck: 'yes', style, healthFocus: 'yes' },
        })
      ).toEqual([['resonance-core-products', 'complete-bundle']]);
    }
  });

  it('never recommends the US-only Founders Pass abroad, even with community', () => {
    expect(
      picks({
        persona: 'individual',
        region: 'international',
        identity: {
          stuck: 'yes',
          style: 'own',
          community: true,
          formats: ['read'],
        },
      })
    ).toEqual([['resonance-core-products', 'ebook']]);
  });

  it('asks nothing of teams (coaching is on request only, D-006)', () => {
    expect(
      picks({
        persona: 'organization',
        region: 'united-states',
        teamSize: '2-10',
        identity: { stuck: 'yes', style: 'coach' },
      })
    ).toEqual([]);
  });
});

describe('recommend: body', () => {
  it.each([
    [{ goal: 'stronger', mode: 'in-person' }, 'wasatch-front', 'hybrid-pt'],
    [
      { goal: 'stronger', mode: 'in-person' },
      'united-states',
      'online-pt-only',
    ],
    [{ goal: 'muscle', mode: 'both' }, 'wasatch-front', 'hybrid-hypertrophy'],
    [{ goal: 'muscle', mode: 'online' }, 'wasatch-front', 'online-hypertrophy'],
  ] as const)('%j in %s → %s', (body, region, tier) => {
    expect(
      picks({
        persona: 'individual',
        region,
        body: { need: 'yes', commitment: 'monthly', ...body },
      })[0][1]
    ).toBe(tier);
  });

  it('books a single session locally, and monthly online elsewhere', () => {
    expect(
      picks({
        persona: 'individual',
        region: 'wasatch-front',
        body: { need: 'yes', commitment: 'single' },
      })
    ).toEqual([['personal-training', 'single-session']]);
    expect(
      picks({
        persona: 'individual',
        region: 'united-states',
        body: { need: 'yes', commitment: 'single' },
      })
    ).toEqual([['personal-training', 'online-pt-only']]);
  });

  it('adds advanced nutrition to standard training only (hypertrophy includes it)', () => {
    expect(
      picks(person({ body: { need: 'yes', goal: 'health', nutrition: 'yes' } }))
    ).toEqual([
      ['personal-training', 'online-pt-only', ['advanced-nutrition']],
    ]);
    expect(
      picks(person({ body: { need: 'yes', goal: 'muscle', nutrition: 'yes' } }))
    ).toEqual([['personal-training', 'online-hypertrophy']]);
  });

  it("adds team wellness (let's talk) when a team asks for it (D-005)", () => {
    expect(
      picks({
        persona: 'organization',
        region: 'united-states',
        teamSize: '11-50',
        teamWellness: true,
      })
    ).toEqual([['corporate-wellness', 'program']]);
  });
});

describe('recommend: nothing selected', () => {
  it('returns an empty plan when every answer is no', () => {
    expect(
      recommend(
        solo({
          brandWeb: { need: 'neither' },
          tech: { need: 'no' },
          strategy: { need: 'no' },
          identity: { stuck: 'no', clarity: 'no' },
          body: { need: 'no' },
        }),
        AT
      )
    ).toEqual({ items: [] });
  });
});
