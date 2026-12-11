import {
  decodeAnswers,
  decodeSelection,
  encodeAnswers,
  encodeSelection,
} from '../index';
import type { FlowAnswers, PlanSelection } from '../index';

const encodeRaw = (value: unknown) =>
  'v1.' + Buffer.from(JSON.stringify(value)).toString('base64url');

describe('plan links', () => {
  const answers: FlowAnswers = {
    persona: 'organization',
    teamSize: '11-50',
    region: 'united-states',
    tech: {
      need: 'yes',
      situation: ['monthly', 'security'],
      users: 30,
      azure: 'yes',
    },
    brandWeb: { need: 'website', siteType: 'full', features: ['forms'] },
    teamWellness: true,
  };

  it('round-trip answers through a URL-safe string', () => {
    const encoded = encodeAnswers(answers);
    expect(encoded).toMatch(/^v1\.[A-Za-z0-9_-]+$/);
    expect(decodeAnswers(encoded)).toEqual(answers);
  });

  it('reject anything that is not a link we made', () => {
    expect(decodeAnswers(undefined)).toBeUndefined();
    expect(decodeAnswers('')).toBeUndefined();
    expect(decodeAnswers('v2.abc')).toBeUndefined();
    expect(decodeAnswers('v1.%%%')).toBeUndefined();
    expect(decodeAnswers(encodeRaw(['not', 'an', 'object']))).toBeUndefined();
  });

  it('drop values the questions do not offer, and clamp numbers', () => {
    expect(
      decodeAnswers(
        encodeRaw({
          persona: 'solopreneur',
          region: 'united-states',
          'bw-need': 'brand',
          'bw-logo': 'maybe',
          'bw-design-needs': ['logo', 'logo', '<script>', 42],
        })
      )
    ).toEqual({
      persona: 'solopreneur',
      region: 'united-states',
      brandWeb: { need: 'brand', designNeeds: ['logo'] },
    });

    // An unknown region is dropped, and with it every area answer (no region,
    // no areas).
    expect(
      decodeAnswers(
        encodeRaw({
          persona: 'solopreneur',
          region: 'mars',
          'bw-need': 'brand',
        })
      )
    ).toEqual({ persona: 'solopreneur' });

    expect(
      decodeAnswers(
        encodeRaw({
          persona: 'organization',
          'team-size': '2-10',
          region: 'united-states',
          'tech-need': 'yes',
          'tech-users': 99999,
        })
      )?.tech?.users
    ).toBe(500);
  });

  it('ignore answers to questions that would not be asked', () => {
    // Individuals are never asked about IT (D-003); follow-ups need their gate.
    expect(
      decodeAnswers(
        encodeRaw({
          persona: 'individual',
          region: 'united-states',
          'tech-need': 'yes',
          'bw-logo': 'no',
        })
      )
    ).toEqual({ persona: 'individual', region: 'united-states' });
  });
});

describe('plan selection links', () => {
  const selection: PlanSelection = {
    items: [
      {
        offeringId: 'it-support',
        tierId: 'signature',
        term: '12-month',
        users: 12,
        devices: 14,
        addOns: [{ id: 'email-setup', quantity: 3 }, { id: 'assessment' }],
        source: 'recommended',
      },
      {
        offeringId: 'resonance-core-products',
        tierId: 'complete-bundle',
        quantity: 2,
        source: 'suggested',
      },
      { offeringId: 'design', tierId: 'starter', source: 'visitor' },
    ],
    rush: true,
    promoCode: 'WEBSCROLL25',
  };
  const item = (c: Record<string, unknown>) =>
    decodeSelection(encodeRaw({ i: [c] }))!.items;

  it('round-trip a full plan', () => {
    const encoded = encodeSelection(selection);
    expect(encoded).toMatch(/^v1\.[A-Za-z0-9_-]+$/);
    expect(decodeSelection(encoded)).toEqual(selection);
  });

  it('keep a promo code typed in lower case', () => {
    const encoded = encodeSelection({
      items: selection.items.slice(2),
      promoCode: ' webscroll25 ',
    });
    expect(decodeSelection(encoded)?.promoCode).toBe('WEBSCROLL25');
    expect(
      decodeSelection(encodeRaw({ i: [], c: 'webscroll25' }))?.promoCode
    ).toBe('WEBSCROLL25');
    expect(
      decodeSelection(encodeRaw({ i: [], c: '<script>' }))?.promoCode
    ).toBeUndefined();
  });

  it('drop unknown offerings, tiers, terms, and add-ons', () => {
    expect(item({ o: 'nope', t: 'starter' })).toEqual([]);
    expect(item({ o: 'design', t: 'nope' })).toEqual([]);
    expect(item({ o: 'it-support', t: 'signature', m: 'forever' })).toEqual([
      { offeringId: 'it-support', tierId: 'signature', source: 'visitor' },
    ]);
    expect(
      item({ o: 'it-support', t: 'signature', a: [['nope'], [7], 'x'] })
    ).toEqual([
      { offeringId: 'it-support', tierId: 'signature', source: 'visitor' },
    ]);
  });

  it('drop an item with no tier and no add-ons', () => {
    expect(item({ o: 'design' })).toEqual([]);
  });

  it('clamp numbers', () => {
    const [low] = item({ o: 'it-support', t: 'signature', q: 0, u: -5, d: 0 });
    expect([low.quantity, low.users, low.devices]).toEqual([1, 1, 1]);
    const [high] = item({
      o: 'it-support',
      t: 'signature',
      q: 1e6,
      u: 1e6,
      d: 1e6,
      a: [['email-setup', 1e6]],
    });
    expect([high.quantity, high.users, high.devices]).toEqual([99, 500, 500]);
    expect(high.addOns).toEqual([{ id: 'email-setup', quantity: 500 }]);
    const [text] = item({ o: 'it-support', t: 'signature', q: '5' });
    expect(text.quantity).toBeUndefined();
  });

  it('keep at most 40 items', () => {
    const many = Array.from({ length: 60 }, () => ({
      o: 'design',
      t: 'starter',
    }));
    expect(decodeSelection(encodeRaw({ i: many }))!.items).toHaveLength(40);
  });

  it('never read built-in keys from link data', () => {
    for (const s of ['constructor', '__proto__', 'toString', 'x']) {
      expect(item({ o: 'design', t: 'starter', s })[0].source).toBe('visitor');
    }
  });

  it('reject anything that is not a plan link', () => {
    expect(decodeSelection(undefined)).toBeUndefined();
    expect(decodeSelection('v2.abc')).toBeUndefined();
    expect(decodeSelection('v1.!!!')).toBeUndefined();
    expect(decodeSelection(encodeRaw([1, 2]))).toBeUndefined();
    expect(decodeSelection(encodeRaw({ i: 'x' }))).toBeUndefined();
  });
});
