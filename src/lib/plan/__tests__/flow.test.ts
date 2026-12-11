import {
  activeQuestions,
  ALL_QUESTIONS,
  areaLabel,
  flowAreas,
  getQuestion,
  isValidPosition,
  nextPosition,
  previousPosition,
  recommend,
  RESULTS,
} from '../index';
import type { FlowAnswers, FlowQuestion } from '../index';

const ids = (a: FlowAnswers) => activeQuestions(a).map((q) => q.id);
const q = (id: string) => getQuestion(id)!;

/** Answers questions by id, through their own setters (as the UI does). */
function answer(
  start: FlowAnswers,
  values: Record<string, string | string[] | number>
): FlowAnswers {
  let a = start;
  for (const [id, value] of Object.entries(values)) {
    const question = q(id) as FlowQuestion;
    a = (question.set as (x: FlowAnswers, v: unknown) => FlowAnswers)(a, value);
  }
  return a;
}

describe('question definitions', () => {
  it('have unique ids', () => {
    const all = ALL_QUESTIONS.map((x) => x.id);
    expect(new Set(all).size).toBe(all.length);
  });

  it('offer at least two choices per choice question, with unique values', () => {
    for (const question of ALL_QUESTIONS) {
      if (question.kind === 'number') continue;
      const values = question
        .options({ persona: 'solopreneur', region: 'united-states' })
        .map((o) => o.value);
      expect([question.id, values.length >= 2]).toEqual([question.id, true]);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it('use no acronyms in anything a visitor reads (D-012)', () => {
    const samples: FlowAnswers[] = [
      { persona: 'individual', region: 'wasatch-front' },
      { persona: 'organization', region: 'united-states', teamSize: '11-50' },
    ];
    const text = ALL_QUESTIONS.flatMap((question) =>
      samples.flatMap((a) => [
        question.title(a),
        question.help?.(a) ?? '',
        ...(question.kind === 'number'
          ? [question.inputLabel]
          : question.options(a).flatMap((o) => [o.label, o.description ?? ''])),
      ])
    ).join(' ');
    expect(text).not.toMatch(
      /\b(M365|O365|RCF|PT|SMB|IiM|US|CRM|SOPs?|HIPAA)\b/
    );
  });
});

describe('who gets which questions', () => {
  it('starts with who and where; team size only for teams', () => {
    expect(ids({})).toEqual(['persona', 'region']);
    expect(ids({ persona: 'organization' })).toEqual([
      'persona',
      'team-size',
      'region',
    ]);
  });

  it('individuals along the Wasatch Front: body, identity, brand & web (no IT, D-003)', () => {
    expect(ids({ persona: 'individual', region: 'wasatch-front' })).toEqual([
      'persona',
      'region',
      'body-need',
      'identity-stuck',
      'bw-need',
    ]);
  });

  it('solopreneurs in the US: brand & web, tech, strategy, identity, body', () => {
    expect(ids({ persona: 'solopreneur', region: 'united-states' })).toEqual([
      'persona',
      'region',
      'bw-need',
      'tech-need',
      'strategy-need',
      'identity-stuck',
      'body-need',
    ]);
  });

  it('teams: tech, strategy, brand & web, team wellness', () => {
    expect(
      ids({
        persona: 'organization',
        teamSize: '2-10',
        region: 'united-states',
      })
    ).toEqual([
      'persona',
      'team-size',
      'region',
      'tech-need',
      'strategy-need',
      'bw-need',
      'team-wellness',
    ]);
  });

  it('outside the US: brand & web, strategy, and identity (book only) (D-010, D-015)', () => {
    expect(ids({ persona: 'solopreneur', region: 'international' })).toEqual([
      'persona',
      'region',
      'bw-need',
      'strategy-need',
      'identity-stuck',
    ]);
    // Identity abroad skips health, style, and community: only formats.
    expect(
      ids(
        answer(
          { persona: 'individual', region: 'international' },
          { 'identity-stuck': 'yes' }
        )
      )
    ).toEqual([
      'persona',
      'region',
      'identity-stuck',
      'identity-formats',
      'bw-need',
    ]);
  });

  it('250+ teams stop after About you (D-002)', () => {
    expect(
      ids({
        persona: 'organization',
        teamSize: '250+',
        region: 'united-states',
      })
    ).toEqual(['persona', 'team-size', 'region']);
    expect(
      flowAreas({
        persona: 'organization',
        teamSize: '250+',
        region: 'united-states',
      })
    ).toEqual(['about']);
  });
});

describe('gates and follow-ups', () => {
  const solo: FlowAnswers = { persona: 'solopreneur', region: 'united-states' };

  it('"Both" asks brand and website follow-ups, then timing', () => {
    expect(ids(answer(solo, { 'bw-need': 'both' })).slice(2, 12)).toEqual([
      'bw-need',
      'bw-logo',
      'bw-guidelines',
      'bw-design-needs',
      'bw-has-website',
      'bw-site-type',
      'bw-features',
      'bw-updates',
      'bw-timing',
      'tech-need',
    ]);
  });

  it('"Neither" skips the whole area', () => {
    expect(ids(answer(solo, { 'bw-need': 'neither' })).slice(2, 4)).toEqual([
      'bw-need',
      'tech-need',
    ]);
  });

  it('"Not sure" opens an area like "Yes"', () => {
    expect(ids(answer(solo, { 'tech-need': 'not-sure' }))).toContain(
      'tech-situation'
    );
    expect(ids(answer(solo, { 'tech-need': 'no' }))).not.toContain(
      'tech-situation'
    );
  });

  it('asks team size and compliance only of teams', () => {
    const team = answer(
      { persona: 'organization', teamSize: '11-50', region: 'united-states' },
      { 'tech-need': 'yes' }
    );
    expect(ids(team)).toEqual(
      expect.arrayContaining(['tech-users', 'tech-compliance'])
    );
    expect(ids(answer(solo, { 'tech-need': 'yes' }))).not.toContain(
      'tech-users'
    );
  });

  it('asks "clarity" only when not stuck, and opens identity either way', () => {
    const notStuck = answer(
      { persona: 'individual', region: 'united-states' },
      { 'identity-stuck': 'no' }
    );
    expect(ids(notStuck)).toContain('identity-clarity');
    expect(ids(notStuck)).not.toContain('identity-style');
    expect(ids(answer(notStuck, { 'identity-clarity': 'yes' }))).toContain(
      'identity-style'
    );
  });

  it('asks formats and community only for "on my own"', () => {
    const a = answer(
      { persona: 'individual', region: 'united-states' },
      { 'identity-stuck': 'yes', 'identity-style': 'coach' }
    );
    expect(ids(a)).not.toContain('identity-formats');
    expect(ids(answer(a, { 'identity-style': 'own' }))).toEqual(
      expect.arrayContaining(['identity-formats', 'identity-community'])
    );
  });

  it('asks in-person questions only along the Wasatch Front', () => {
    const local = answer(
      { persona: 'individual', region: 'wasatch-front' },
      { 'body-need': 'yes' }
    );
    expect(ids(local)).toEqual(
      expect.arrayContaining(['body-mode', 'body-commitment'])
    );
    const remote = answer(
      { persona: 'individual', region: 'united-states' },
      { 'body-need': 'yes' }
    );
    expect(ids(remote)).not.toContain('body-mode');
  });
});

describe('answers', () => {
  it('changing persona clears the old areas (they asked different questions)', () => {
    const a = answer(
      { persona: 'organization', teamSize: '2-10', region: 'united-states' },
      { 'tech-need': 'yes' }
    );
    const b = answer(a, { persona: 'individual' });
    expect(b).toEqual({ persona: 'individual', region: 'united-states' });
  });

  it('clearing a gate clears its area', () => {
    const a = answer(
      { persona: 'solopreneur', region: 'united-states' },
      { 'bw-need': 'both', 'bw-logo': 'no' }
    );
    expect(
      (q('bw-need').set as (x: FlowAnswers, v: undefined) => FlowAnswers)(
        a,
        undefined
      ).brandWeb
    ).toBeUndefined();
  });

  it('an empty multi-select removes the field', () => {
    const a = answer(
      { persona: 'solopreneur', region: 'united-states' },
      { 'bw-need': 'brand', 'bw-design-needs': ['logo'] }
    );
    expect(
      (
        q('bw-design-needs').set as (x: FlowAnswers, v: string[]) => FlowAnswers
      )(a, []).brandWeb
    ).toEqual({ need: 'brand' });
  });
});

describe('navigation', () => {
  const a: FlowAnswers = { persona: 'solopreneur', region: 'united-states' };

  it('moves forward and back through the questions that apply', () => {
    expect(nextPosition(a, 'region')).toBe('bw-need');
    expect(previousPosition(a, 'bw-need')).toBe('region');
    expect(previousPosition(a, 'persona')).toBeUndefined();
  });

  it('goes to the results after the last question, and back from them', () => {
    expect(nextPosition(a, 'body-need')).toBe(RESULTS);
    expect(previousPosition(a, RESULTS)).toBe('body-need');
  });

  it("won't reach the results before About you is done", () => {
    expect(nextPosition({ persona: 'individual' }, 'region')).toBe('region');
    expect(isValidPosition({ persona: 'individual' }, RESULTS)).toBe(false);
  });

  it('knows when a saved position no longer applies', () => {
    expect(isValidPosition(a, 'bw-logo')).toBe(false);
    expect(isValidPosition(answer(a, { 'bw-need': 'brand' }), 'bw-logo')).toBe(
      true
    );
  });

  it('labels areas for the progress list', () => {
    expect(flowAreas(a).map((x) => areaLabel(x, a.persona))).toEqual([
      'About you',
      'Brand & web',
      'Technology',
      'Strategy',
      'Personal growth',
      'Health & fitness',
    ]);
    expect(areaLabel('body', 'organization')).toBe('Team wellness');
  });
});

describe('from the flow to a plan', () => {
  it('answering the questions produces the golden solopreneur plan', () => {
    const a = answer(
      {},
      {
        persona: 'solopreneur',
        region: 'united-states',
        'bw-need': 'both',
        'bw-logo': 'no',
        'bw-design-needs': ['logo'],
        'bw-has-website': 'no',
        'bw-site-type': 'simple',
        'bw-features': ['booking'],
        'bw-updates': 'you',
        'bw-timing': 'asap',
        'tech-need': 'yes',
        'tech-situation': ['setup', 'monthly'],
        'tech-platform': 'nothing',
        'tech-azure': 'no',
        'strategy-need': 'no',
        'identity-stuck': 'no',
        'identity-clarity': 'no',
        'body-need': 'no',
      }
    );
    const plan = recommend(
      a as Parameters<typeof recommend>[0],
      new Date('2026-12-02T12:00:00Z')
    );
    expect(plan.items.map((i) => `${i.offeringId}/${i.tierId ?? '-'}`)).toEqual(
      ['design/starter', 'development/starter', 'it-support/starter']
    );
    expect(plan.rush).toBe(true);
  });
});
