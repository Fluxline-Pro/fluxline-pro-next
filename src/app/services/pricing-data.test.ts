import legacyTiers from './__fixtures__/legacy-program-tiers.json';
import { SERVICE_PRICING } from './pricing-data';
import { featureToKey, toProgramTiers } from './program-tiers';
import { getOffering } from '@/lib/offerings';

/**
 * Slice 0 parity: the tier tables now come from the offerings catalog, and
 * must render exactly what the site published before. The fixture is the
 * pre-refactor SERVICE_PRICING tiers (field `monthlyRate`, now `priceLabel`).
 *
 * The only intended differences are the owner-approved renames below (D-045,
 * no acronyms in visitor-facing copy).
 */
const RENAMED_TIERS: Record<string, string> = {
  'Online PT Only': 'Online Personal Training',
  'Hybrid PT': 'Hybrid Personal Training',
  'Online PT-Hypertrophy': 'Online Personal Training: Hypertrophy',
  'Hybrid PT-Hypertrophy': 'Hybrid Personal Training: Hypertrophy',
};

describe('SERVICE_PRICING tiers (from the offerings catalog)', () => {
  type LegacyTier = {
    id: string;
    name: string;
    idealFor: string;
    monthlyRate: string;
    rateNote?: string;
  };

  const expected = Object.fromEntries(
    Object.entries(legacyTiers as Record<string, LegacyTier[]>).map(
      ([service, tiers]) => [
        service,
        tiers.map(({ monthlyRate, ...rest }) => ({
          ...rest,
          name: RENAMED_TIERS[rest.name] ?? rest.name,
          priceLabel: monthlyRate,
        })),
      ]
    )
  );

  it.each(Object.keys(expected))(
    '%s renders the same tiers as before',
    (service) => {
      expect(SERVICE_PRICING[service].tiers).toEqual(expected[service]);
    }
  );

  it('covers the same services as before, plus IT Support (Slice 1)', () => {
    expect(Object.keys(SERVICE_PRICING).sort()).toEqual(
      [...Object.keys(expected), 'it-support'].sort()
    );
  });

  it('has no tier table for store items: they never show a figure', () => {
    expect(() => toProgramTiers(getOffering('resonance-core-products'))).toThrow(
      /Fluxline Store/
    );
  });

  it('gives every listed feature a comparison row', () => {
    for (const data of Object.values(SERVICE_PRICING)) {
      const keys = Object.keys(data.comparison).sort();
      const features = data.features
        .map((f) => featureToKey(f.name))
        .sort();
      expect(features).toEqual(keys);
    }
  });

  it('keeps every comparison row keyed to real tier ids', () => {
    for (const [service, data] of Object.entries(SERVICE_PRICING)) {
      const tierIds = data.tiers.map((t) => t.id).sort();
      for (const [feature, row] of Object.entries(data.comparison)) {
        expect([service, feature, Object.keys(row).sort()]).toEqual([
          service,
          feature,
          tierIds,
        ]);
      }
    }
  });

  it('renders the same after pre-order pricing ends (these tiers are not dated)', () => {
    const later = new Date('2027-06-01T00:00:00Z');
    for (const id of ['design', 'development', 'personal-training'] as const) {
      expect(toProgramTiers(getOffering(id), later)).toEqual(expected[id]);
    }
  });
});

describe('IT Support plan table (Slice 1)', () => {
  const it_ = SERVICE_PRICING['it-support'];

  it('lists Starter, Signature, and Premium with monthly and 12-month prices', () => {
    expect(it_.tiers).toEqual([
      {
        id: 'starter',
        name: 'Starter',
        idealFor:
          'Covered and cared for: solopreneurs and small teams that need Microsoft 365 looked after, plus a little hands-on help',
        priceLabel: '$149/month',
        rateNote: '$134/month with a 12-month agreement',
      },
      {
        id: 'signature',
        name: 'Signature',
        idealFor:
          'Protected and ready for Copilot: teams that want backup, device management, and Copilot set up right',
        priceLabel: '$249/month',
        rateNote: '$224/month with a 12-month agreement',
      },
      {
        id: 'premium',
        name: 'Premium',
        idealFor:
          'A true IT partner: growing teams that want more hands-on hours, training, and quarterly planning',
        priceLabel: '$399/month',
        rateNote: '$359/month with a 12-month agreement',
      },
    ]);
  });

  it('shows included hours as fully included, with the hours as a note', () => {
    expect(it_.comparison['it-support-hours-each-month']).toEqual({
      starter: { included: true, note: '1 hour' },
      signature: { included: true, note: '2 hours' },
      premium: { included: true, note: '4 hours' },
    });
  });

  it('prices the security training add-on from the catalog', () => {
    expect(it_.comparison['security-awareness-training'].starter).toBe(
      'Available as add-on: $5/user/month'
    );
  });

  it('has no acronyms in its feature names (D-012)', () => {
    for (const feature of it_.features) {
      expect(feature.name).not.toMatch(/\b(M365|MFA|SLA|US)\b/);
    }
  });
});
