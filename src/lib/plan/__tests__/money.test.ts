import {
  absolute,
  add,
  exact,
  formatMoney,
  negate,
  percentOf,
  range,
  sum,
  times,
} from '../money';

describe('money', () => {
  it('adds ranges scenario by scenario and keeps "open"', () => {
    expect(add(range(1750, 3000), exact(300))).toEqual({
      min: 2050,
      max: 3300,
    });
    expect(add(exact(1), range(2, 2, true))).toEqual({
      min: 3,
      max: 3,
      open: true,
    });
  });

  it('adds store prices to the cent', () => {
    expect(sum([exact(34.99), exact(34.99), exact(19.99)])).toEqual({
      min: 89.97,
      max: 89.97,
    });
  });

  it('keeps a saving with its scenario (biggest saving with biggest price)', () => {
    expect(negate(percentOf(range(3500, 6500), 10))).toEqual({
      min: -350,
      max: -650,
    });
    expect(
      add(range(3500, 6500), negate(percentOf(range(3500, 6500), 10)))
    ).toEqual({
      min: 3150,
      max: 5850,
    });
  });

  it('rounds percentages to whole dollars', () => {
    expect(percentOf(exact(2850), 25)).toEqual({ min: 713, max: 713 });
  });

  it('multiplies', () => {
    expect(times(exact(149), 12)).toEqual({ min: 1788, max: 1788 });
  });

  it.each([
    [exact(1750), undefined, '$1,750'],
    [range(1750, 3000), undefined, '$1,750 – $3,000'],
    [range(2000, 2000, true), undefined, 'From $2,000'],
    [range(3500, 6500, true), undefined, '$3,500 – $6,500+'],
    [exact(424), 'monthly' as const, '$424/month'],
    [exact(39.99), undefined, '$39.99'],
    [absolute({ min: -300, max: -500 }), undefined, '$300 – $500'],
  ])('formats %j (%s) as %s', (m, cadence, text) => {
    expect(formatMoney(m, cadence)).toBe(text);
  });
});
