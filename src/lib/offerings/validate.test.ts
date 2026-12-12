import { OFFERINGS } from './catalog';
import { assertValidCatalog, validateCatalog } from './validate';
import type { Offering } from './types';

const base: Offering = {
  id: 'design',
  name: 'Test',
  summary: 'Test',
  channel: 'invoice',
  availability: {
    personas: {
      individual: 'available',
      solopreneur: 'available',
      organization: 'available',
    },
    regions: ['united-states'],
  },
  tiers: [
    { id: 'a', name: 'A', idealFor: 'x', price: { kind: 'fixed', amount: 1 } },
  ],
  decisions: ['test'],
};

describe('the real catalog', () => {
  it.each([
    '2026-12-02',
    '2027-01-15',
    '2027-01-16',
    '2027-06-01',
    '2030-01-01',
  ])('is valid on %s', (iso) => {
    expect(validateCatalog(OFFERINGS, new Date(`${iso}T12:00:00Z`))).toEqual(
      []
    );
  });
});

describe('validateCatalog catches problems', () => {
  const at = new Date('2026-12-02T12:00:00Z');

  it('an expired schedule with no successor (S-15)', () => {
    const expired: Offering = {
      ...base,
      tiers: [
        {
          id: 'a',
          name: 'A',
          idealFor: 'x',
          price: [
            { price: { kind: 'fixed', amount: 10 }, until: '2026-01-01' },
          ],
        },
      ],
    };
    const problems = validateCatalog([expired], at);
    expect(problems.join('\n')).toMatch(/no successor/);
    expect(problems.join('\n')).toMatch(/no price in effect on 2026-12-02/);
  });

  it('a gap between windows', () => {
    const gappy: Offering = {
      ...base,
      tiers: [
        {
          id: 'a',
          name: 'A',
          idealFor: 'x',
          price: [
            { price: { kind: 'fixed', amount: 10 }, until: '2027-01-01' },
            { price: { kind: 'fixed', amount: 12 }, from: '2027-02-01' },
          ],
        },
      ],
    };
    expect(validateCatalog([gappy], at).join('\n')).toMatch(/gap or overlap/);
  });

  it('bad amounts, inverted ranges, and longer terms priced above month-to-month', () => {
    const bad: Offering = {
      ...base,
      tiers: [
        {
          id: 'a',
          name: 'A',
          idealFor: 'x',
          price: { kind: 'fixed', amount: 0 },
        },
        {
          id: 'b',
          name: 'B',
          idealFor: 'x',
          price: { kind: 'range', min: 5, max: 1 },
        },
        {
          id: 'c',
          name: 'C',
          idealFor: 'x',
          price: {
            kind: 'recurring',
            amount: 100,
            interval: 'month',
            terms: [{ term: '12-month', amount: 120 }],
          },
        },
      ],
    };
    const text = validateCatalog([bad], at).join('\n');
    expect(text).toMatch(/a: amount must be a positive number/);
    expect(text).toMatch(/b: range min > max/);
    expect(text).toMatch(/12-month price 120 is more than month-to-month 100/);
  });

  it('duplicate ids, unknown add-on tiers, unknown requirements, stray regions', () => {
    const broken: Offering = {
      ...base,
      requires: ['it-support'],
      tiers: [
        {
          id: 'a',
          name: 'A',
          idealFor: 'x',
          price: { kind: 'quote' },
          regions: ['international'],
        },
        { id: 'a', name: 'A2', idealFor: 'x', price: { kind: 'quote' } },
      ],
      addOns: [
        { id: 'x', name: 'X', price: { kind: 'quote' }, tierIds: ['nope'] },
      ],
    };
    const text = validateCatalog([broken, broken], at).join('\n');
    expect(text).toMatch(/duplicate offering id/);
    expect(text).toMatch(/duplicate tier id "a"/);
    expect(text).toMatch(/unknown tier "nope"/);
    expect(text).toMatch(/requires unknown offering "it-support"/);
    expect(text).toMatch(/region international is outside/);
  });

  it('assertValidCatalog throws with every problem listed', () => {
    const bad: Offering = {
      ...base,
      tiers: [
        {
          id: 'a',
          name: 'A',
          idealFor: 'x',
          price: { kind: 'fixed', amount: -1 },
        },
      ],
    };
    expect(() => assertValidCatalog([bad], at)).toThrow(
      /Offerings catalog is invalid[\s\S]*positive number/
    );
    expect(() => assertValidCatalog(OFFERINGS, at)).not.toThrow();
  });
});
