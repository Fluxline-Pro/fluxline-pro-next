import {
  addOnApplies,
  getOffering,
  getTier,
  isRecommendable,
  isSelectable,
  OFFERINGS,
  offeringStatus,
  tierStatus,
  visibleOfferings,
} from './index';
import type { OfferingId } from './types';

const ids = (list: { id: string }[]) => list.map((o) => o.id);
const NOW = new Date('2026-12-02T12:00:00Z');
const AFTER_PREORDER = new Date('2027-01-05T12:00:00Z');

describe('availability rules from the interview', () => {
  it('D-003: no IT support of any kind for individuals', () => {
    for (const id of [
      'it-support',
      'azure-management',
      'it-hours',
    ] as OfferingId[]) {
      expect(
        offeringStatus(getOffering(id), 'individual', 'wasatch-front')
      ).toBe('hidden');
    }
  });

  it('D-010: outside the US, only consulting, design, development, and digital books', () => {
    const intl = ids(
      visibleOfferings(OFFERINGS, 'organization', 'international')
    );
    expect(intl.sort()).toEqual(
      ['consulting', 'design', 'development', 'resonance-core-products'].sort()
    );
    expect(
      ids(visibleOfferings(OFFERINGS, 'individual', 'international')).sort()
    ).toEqual(['design', 'development', 'resonance-core-products'].sort());
  });

  it('D-015 / Preorder Terms §7.6, §9.6: outside the US, only digital editions of the book', () => {
    const products = getOffering('resonance-core-products');
    const shown = products.tiers
      .filter(
        (t) =>
          tierStatus(products, t, 'individual', 'international', NOW) !==
          'hidden'
      )
      .map((t) => t.id);
    expect(shown).not.toEqual(expect.arrayContaining(['companion']));
    expect(shown).not.toContain('founders-pass');
    expect(shown).not.toContain('everything-bundle');
    expect(shown).toEqual(
      expect.arrayContaining([
        'ebook',
        'audiobook',
        'workbook',
        'complete-bundle',
      ])
    );
  });

  it('D-009: in-person Personal Training only along the Wasatch Front', () => {
    const pt = getOffering('personal-training');
    const status = (
      tierId: string,
      region: 'wasatch-front' | 'united-states'
    ) =>
      tierStatus(
        pt,
        getTier('personal-training', tierId),
        'individual',
        region,
        NOW
      );
    expect(status('hybrid-pt', 'united-states')).toBe('hidden');
    expect(status('hybrid-pt', 'wasatch-front')).toBe('featured');
    expect(status('online-pt-only', 'united-states')).toBe('featured');
    expect(status('single-session', 'united-states')).toBe('hidden');
  });

  it('D-004: Mentoring & Education for individuals and solopreneurs only', () => {
    const m = getOffering('mentoring');
    expect(offeringStatus(m, 'individual')).toBe('available');
    expect(offeringStatus(m, 'solopreneur')).toBe('available');
    expect(offeringStatus(m, 'organization')).toBe('hidden');
  });

  it('D-005 / D-008: corporate wellness, bulk books, and team seats are "let\'s talk" for teams', () => {
    for (const id of [
      'corporate-wellness',
      'resonance-core-teams',
      'workshops-speaking',
    ] as OfferingId[]) {
      expect(
        offeringStatus(getOffering(id), 'organization', 'united-states')
      ).toBe('lets-talk');
      expect(
        offeringStatus(getOffering(id), 'individual', 'united-states')
      ).toBe('hidden');
    }
  });

  it('D-006: coaching is on request for teams, never recommended', () => {
    const status = offeringStatus(
      getOffering('resonance-core-coaching'),
      'organization'
    );
    expect(status).toBe('on-request');
    expect(isRecommendable(status)).toBe(false);
    expect(isSelectable(status)).toBe(true);
  });

  it('D-016: team cohorts are coming soon', () => {
    const status = offeringStatus(
      getOffering('resonance-core-cohorts'),
      'organization'
    );
    expect(status).toBe('coming-soon');
    expect(isSelectable(status)).toBe(false);
  });

  it('WHO-03: consulting is hidden for individuals and featured for teams', () => {
    expect(offeringStatus(getOffering('consulting'), 'individual')).toBe(
      'hidden'
    );
    expect(offeringStatus(getOffering('consulting'), 'organization')).toBe(
      'featured'
    );
  });

  it('the Everything Bundle is retired: the Founders Pass replaced it', () => {
    const ids = getOffering('resonance-core-products').tiers.map((t) => t.id);
    expect(ids).not.toContain('everything-bundle');
    expect(ids).toContain('founders-pass');
  });

  it('retires pre-order-only add-ons after January 4, 2027', () => {
    const products = getOffering('resonance-core-products');
    const justBefore = new Date('2027-01-04T12:00:00Z');
    const withBundle = products.addOns!.find(
      (a) => a.id === 'companion-with-bundle'
    )!;
    expect(
      addOnApplies(withBundle, 'complete-bundle', 'united-states', justBefore)
    ).toBe(true);
    expect(
      addOnApplies(withBundle, 'complete-bundle', 'united-states', NOW)
    ).toBe(true);
    expect(
      addOnApplies(
        withBundle,
        'complete-bundle',
        'united-states',
        AFTER_PREORDER
      )
    ).toBe(false);
  });

  it('applies add-ons only to their tiers and regions', () => {
    const itSupport = getOffering('it-support');
    const training = itSupport.addOns!.find(
      (a) => a.id === 'security-training'
    )!;
    expect(addOnApplies(training, 'starter')).toBe(true);
    expect(addOnApplies(training, 'premium')).toBe(false);
    const pt = getOffering('personal-training');
    const pack = pt.addOns!.find((a) => a.id === 'five-session-pack')!;
    expect(addOnApplies(pack, 'single-session', 'united-states')).toBe(false);
    expect(addOnApplies(pack, 'single-session', 'wasatch-front')).toBe(true);
  });
});
