import { discountedMonthly } from '../price';
import type { Offering } from '../types';
import { US_REGIONS } from '../types';

const care = (amount: number) =>
  ({
    kind: 'recurring',
    amount,
    interval: 'month',
    terms: [{ term: '12-month', amount: discountedMonthly(amount, 10) }],
  }) as const;

/**
 * Website Care Plans: new monthly product under Development (D-040). Same 12-month / 10% off option as IT Support (D-029). US only, as
 * ongoing support is not offered outside the US (D-010).
 */
export const WEBSITE_CARE: Offering = {
  id: 'website-care',
  name: 'Website Care Plans',
  summary: 'Keep your site fast, secure, and up to date after launch.',
  channel: 'invoice',
  serviceId: 'development',
  availability: {
    personas: {
      individual: 'available',
      solopreneur: 'available',
      organization: 'available',
    },
    regions: US_REGIONS,
  },
  paymentTerms:
    'Billed monthly, in advance. Month-to-month, or 12 months at 10% off.',
  tiers: [
    {
      id: 'essentials',
      name: 'Care Essentials',
      idealFor: 'Sites that mostly need to stay healthy and secure',
      price: care(59),
      includes: [
        'Hosting management',
        'Updates and security patches',
        'Backups',
        'Uptime monitoring',
      ],
    },
    {
      id: 'plus',
      name: 'Care Plus',
      idealFor: 'Sites with regular small changes',
      price: care(129),
      includedHoursPerMonth: 1,
      includes: [
        'Everything in Care Essentials',
        '1 hour of edits and changes each month',
      ],
    },
    {
      id: 'pro',
      name: 'Care Pro',
      idealFor: 'Busy sites that change often',
      price: care(249),
      includedHoursPerMonth: 2,
      includes: [
        'Everything in Care Plus',
        '2 hours of edits and changes each month',
        'Priority handling',
        'Monthly performance and search report',
      ],
    },
  ],
  notes: ['First month free when added to a website project.'],
  decisions: ['D-029', 'D-040', 'D-042'],
};
