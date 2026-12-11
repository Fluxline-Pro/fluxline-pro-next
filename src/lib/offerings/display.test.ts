import { describeItemPrice, storeHref } from './display';
import {
  IT_SUPPORT,
  OFFERINGS,
  PREORDER_ENDS,
  RESONANCE_CORE_PRODUCTS,
  WEBSITE_CARE,
} from './catalog';
import { parseIsoDate } from './price';

const STORE = 'https://store.example.test';
const BEFORE = new Date('2026-12-10T12:00:00Z');
const AFTER = parseIsoDate(PREORDER_ENDS);

describe('describeItemPrice', () => {
  const storeOfferings = OFFERINGS.filter((o) => o.channel === 'store');

  it('has store offerings to check', () => {
    expect(storeOfferings.length).toBeGreaterThan(0);
  });

  it.each([
    ['during pre-order', BEFORE],
    ['after pre-order', AFTER],
  ])(
    'never shows a figure for a store item %s: it links to the store',
    (_label, at) => {
      for (const offering of storeOfferings) {
        for (const item of [...offering.tiers, ...(offering.addOns ?? [])]) {
          const shown = describeItemPrice(offering, item, STORE, at);
          expect(shown.price).toBe('See price on the Fluxline Store');
          expect(shown.note).toBeUndefined();
          expect(shown.href).toMatch(/^https:\/\/store\.example\.test\//);
          expect(JSON.stringify(shown)).not.toMatch(/\$|\d+\.\d\d/);
        }
      }
    }
  );

  it("links a store tier to its own store page", () => {
    const ebook = RESONANCE_CORE_PRODUCTS.tiers.find((t) => t.id === 'ebook')!;
    expect(
      describeItemPrice(RESONANCE_CORE_PRODUCTS, ebook, STORE, BEFORE).href
    ).toBe(`${STORE}${ebook.storePath}`);
  });

  it('shows invoiced prices from the catalog, with the 12-month price as the note', () => {
    expect(
      describeItemPrice(WEBSITE_CARE, WEBSITE_CARE.tiers[0], STORE, BEFORE)
    ).toEqual({
      price: '$59/month',
      note: '$53/month with a 12-month agreement',
    });
    const assessment = IT_SUPPORT.addOns!.find((a) => a.id === 'assessment')!;
    expect(describeItemPrice(IT_SUPPORT, assessment, STORE, BEFORE)).toEqual({
      price: '$299',
      note: undefined,
    });
  });
});

describe('storeHref', () => {
  it('joins the origin and path with exactly one slash', () => {
    expect(storeHref('https://store.example.test/', '/book')).toBe(
      'https://store.example.test/book'
    );
    expect(storeHref('https://store.example.test', 'deals')).toBe(
      'https://store.example.test/deals'
    );
    expect(storeHref('https://store.example.test')).toBe(
      'https://store.example.test/'
    );
  });
});
