/**
 * Golden plans: one full journey per persona, every number worked out by hand.
 * Date: December 2, 2026 (pre-order pricing in effect).
 */
import { estimate, recommend, suggest } from '../index';
import type { PlanAnswers, PlanContext } from '../index';

const AT = new Date('2026-12-02T12:00:00Z');

function run(answers: PlanAnswers) {
  const selection = recommend(answers, AT);
  const ctx: PlanContext = {
    persona: answers.persona,
    region: answers.region,
    teamSize: answers.teamSize,
    answers,
    at: AT,
  };
  return {
    selection,
    estimate: estimate(selection, ctx),
    suggestions: suggest(selection, ctx),
  };
}

const keys = (lines: { key: string }[]) => lines.map((l) => l.key);

describe('golden plan: individual along the Wasatch Front', () => {
  const {
    selection,
    estimate: est,
    suggestions,
  } = run({
    persona: 'individual',
    region: 'wasatch-front',
    body: {
      need: 'yes',
      goal: 'muscle',
      mode: 'in-person',
      commitment: 'monthly',
      nutrition: 'yes',
    },
    identity: {
      stuck: 'yes',
      clarity: 'no',
      style: 'own',
      formats: ['read', 'write'],
    },
    brandWeb: { need: 'neither' },
  });

  it('recommends hybrid hypertrophy training and the eBook + Workbook', () => {
    expect(keys(est.lines)).toEqual([
      'personal-training/hybrid-hypertrophy',
      'resonance-core-products/ebook-workbook',
    ]);
    expect(selection.items[0].term).toBe('month-to-month');
  });

  it('adds up: $575/month, $6,900 first year, the book on the store', () => {
    expect(est.totals.monthly).toEqual({ min: 575, max: 575 });
    expect(est.totals.oneTime).toEqual({ min: 0, max: 0 });
    expect(est.totals.firstYear).toEqual({ min: 6900, max: 6900 });
    const book = est.lines.find((l) => l.channel === 'store')!;
    expect(book.amount).toBeUndefined();
    expect(book.status).toBe('see-store');
    expect(book.priceText).toBe('See price on the Fluxline Store');
    expect(book.storePath).toMatch(/^\//);
    expect(est.hasUnpricedLines).toBe(false);
  });

  it('suggests Identity in Motion because they keep starting over (rule 11)', () => {
    expect(suggestions.map((s) => s.ruleId)).toEqual([11]);
  });

  it('notes the waiver and the store', () => {
    expect(est.notes).toEqual([
      'Personal Training requires the Personal Training Waiver.',
      'Store items are bought on the Fluxline Store, separately from services.',
    ]);
  });
});

describe('golden plan: solopreneur elsewhere in the US', () => {
  const {
    selection,
    estimate: est,
    suggestions,
  } = run({
    persona: 'solopreneur',
    region: 'united-states',
    brandWeb: {
      need: 'both',
      hasLogo: 'no',
      hasGuidelines: 'no',
      designNeeds: ['logo'],
      timing: 'asap',
      hasWebsite: 'no',
      siteType: 'simple',
      features: ['booking'],
      updates: 'you',
      hasDomain: 'yes',
    },
    tech: {
      need: 'yes',
      situation: ['setup', 'monthly'],
      platform: 'nothing',
      users: 1,
    },
    strategy: { need: 'no' },
    identity: { stuck: 'no', clarity: 'no' },
    body: { need: 'no' },
  });

  it('recommends brand, website with booking, email setup, and Starter IT, with rush', () => {
    expect(keys(est.lines)).toEqual([
      'design/starter',
      'development/starter',
      'development/+booking',
      'it-support/starter',
      'it-support/+email-setup',
    ]);
    expect(selection.rush).toBe(true);
  });

  it('applies rush (+25%) and the Launch Kit ($300, larger than 10% Brand + Website)', () => {
    expect(est.adjustments.map((a) => [a.ruleId, a.amount])).toEqual([
      ['rush', { min: 713, max: 1025 }],
      ['launch-kit', { min: -300, max: -300 }],
    ]);
  });

  it('adds up: $3,612 – $5,174 one-time, $149/month, $5,400 – $6,962 first year', () => {
    expect(est.totals.oneTime).toEqual({ min: 3612, max: 5174 });
    expect(est.totals.monthly).toEqual({ min: 149, max: 149 });
    expect(est.totals.firstYear).toEqual({ min: 5400, max: 6962 });
  });

  it('suggests a strategy audit and Care Plus (rules 5 and 2)', () => {
    expect(suggestions.map((s) => [s.ruleId, s.priceText])).toEqual([
      [5, '$750'],
      [2, '$129/month'],
    ]);
  });

  it('lays out brand → website, email setup, then monthly support', () => {
    expect(est.timeline.map((p) => [p.key, p.order, p.weeks])).toEqual([
      ['design', 1, { min: 2, max: 3 }],
      ['it-start', 1, { min: 1, max: 1 }],
      ['development', 2, { min: 2, max: 4 }],
      ['it-support', 2, undefined],
    ]);
  });
});

describe('golden plan: 30-person team in the US', () => {
  const { estimate: est, suggestions } = run({
    persona: 'organization',
    region: 'united-states',
    teamSize: '11-50',
    tech: {
      need: 'yes',
      situation: ['monthly', 'security'],
      platform: 'microsoft-365',
      users: 30,
      devices: 30,
      azure: 'yes',
      compliance: ['cyber-insurance'],
    },
    strategy: {
      need: 'yes',
      friction: ['processes', 'tools'],
      stage: 'growing',
      carryOut: 'plan-and-help',
    },
    brandWeb: {
      need: 'website',
      siteType: 'full',
      hasWebsite: 'replace',
      features: ['forms'],
    },
    teamWellness: true,
  });

  it('recommends Premium IT with Azure, consulting, a website, and team wellness', () => {
    expect(keys(est.lines)).toEqual([
      'it-support/premium',
      'it-support/+assessment',
      'azure-management/essentials',
      'consulting/discovery-audit',
      'consulting/process-documentation',
      'development/signature',
      'development/+forms',
      'development/+content-move',
      'corporate-wellness/program',
    ]);
  });

  it('prices 30 users as 5 included + 25 × $25', () => {
    const plan = est.lines.find((l) => l.key === 'it-support/premium')!;
    expect(plan.amount).toEqual({ min: 1024, max: 1024 });
    expect(plan.detail).toBe('Up to 5 users + 25 more × $25');
  });

  it('gives Premium 10% off Azure and credits the assessment', () => {
    expect(
      est.adjustments.map((a) => [a.ruleId, a.appliesTo, a.amount])
    ).toEqual([
      ['azure-premium', 'monthly', { min: -10, max: -10 }],
      ['assessment-credit', 'first-year', { min: -299, max: -299 }],
    ]);
  });

  it('adds up, with "from" prices left open', () => {
    expect(est.totals.oneTime).toEqual({ min: 6199, max: 9199, open: true });
    expect(est.totals.monthly).toEqual({ min: 1113, max: 1113 });
    expect(est.totals.firstYear).toEqual({
      min: 19256,
      max: 22256,
      open: true,
    });
  });

  it("shows team wellness as let's talk", () => {
    const wellness = est.lines.find(
      (l) => l.offeringId === 'corporate-wellness'
    )!;
    expect([wellness.status, wellness.priceText]).toEqual([
      'lets-talk',
      'Let\u2019s talk',
    ]);
    expect(est.hasUnpricedLines).toBe(true);
  });

  it('suggests a brand and Care Essentials (rules 1 and 2)', () => {
    expect(suggestions.map((s) => s.ruleId)).toEqual([1, 2]);
  });

  it('notes Microsoft licenses and Azure usage', () => {
    expect(est.notes).toEqual([
      'Microsoft 365 licenses are purchased directly from Microsoft and are not included.',
      'Azure usage is billed by Microsoft directly to you.',
    ]);
  });
});

describe('golden plan: small team outside the US (D-010)', () => {
  const { estimate: est, suggestions } = run({
    persona: 'organization',
    region: 'international',
    teamSize: '2-10',
    tech: { need: 'yes', situation: ['monthly'] },
    strategy: { need: 'yes' },
    brandWeb: { need: 'both', hasLogo: 'refresh', siteType: 'simple' },
  });

  it('only offers consulting, design, and development', () => {
    expect(keys(est.lines)).toEqual([
      'consulting/discovery-audit',
      'design/signature',
      'development/starter',
    ]);
  });

  it('applies Brand + Website 10% and adds up', () => {
    expect(est.adjustments.map((a) => [a.ruleId, a.amount])).toEqual([
      ['brand-website', { min: -320, max: -445 }],
    ]);
    expect(est.totals.oneTime).toEqual({ min: 3630, max: 4755 });
    expect(est.totals.monthly).toEqual({ min: 0, max: 0 });
  });

  it("doesn't suggest anything it can't deliver abroad (Care Plans, IT)", () => {
    expect(suggestions).toEqual([]);
  });
});

describe('golden plan: 250+ people (D-002)', () => {
  const { estimate: est, suggestions } = run({
    persona: 'organization',
    region: 'united-states',
    teamSize: '250+',
    tech: { need: 'yes', situation: ['monthly'] },
    strategy: { need: 'yes' },
  });

  it("becomes a conversation: no numbers, every line let's talk", () => {
    expect(est.letsTalk).toBe('large-organization');
    expect(est.lines.every((l) => l.status === 'lets-talk' && !l.amount)).toBe(
      true
    );
    expect(est.totals.firstYear).toEqual({ min: 0, max: 0 });
    expect(est.timeline).toEqual([]);
    expect(suggestions).toEqual([]);
  });
});
