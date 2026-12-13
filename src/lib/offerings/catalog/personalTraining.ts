import type { Offering, Price } from '../types';
import { US_REGIONS } from '../types';

/**
 * Monthly prices by commitment. The published "Starting at" price is the
 * 12-month rate (PLACEHOLDER (F-014): published, pending confirmation). The
 * other terms are PLACEHOLDERS (F-015) until the owner supplies real numbers.
 */
const monthly = (
  monthToMonth: number,
  threeMonth: number,
  sixMonth: number,
  twelveMonth: number
): Price => ({
  kind: 'recurring',
  amount: monthToMonth,
  interval: 'month',
  terms: [
    { term: '3-month', amount: threeMonth },
    { term: '6-month', amount: sixMonth },
    { term: '12-month', amount: twelveMonth },
  ],
});

/**
 * Personal Training & Wellness. Tier copy is the published copy
 * (pricing-data.ts). In-person tiers are Wasatch Front only (D-009); none of
 * it is offered outside the US (D-014). Add-ons: D-040.
 */
export const PERSONAL_TRAINING: Offering = {
  id: 'personal-training',
  name: 'Personal Training & Wellness',
  summary:
    'Strength, movement, and nutrition coaching, in person along the Wasatch Front or online.',
  channel: 'invoice',
  serviceId: 'personal-training',
  availability: {
    personas: {
      individual: 'featured',
      solopreneur: 'available',
      organization: 'hidden',
    },
    regions: US_REGIONS,
  },
  tiers: [
    {
      id: 'single-session',
      name: 'Single Session',
      idealFor:
        'Clients needing simplified instruction, unsure about performing exercises, not wanting to commit to a monthly cadence',
      price: { kind: 'per-unit', amount: 100, unit: 'session' },
      display: { price: '$100/session' },
      regions: ['wasatch-front'],
    },
    {
      id: 'online-pt-only',
      name: 'Online Personal Training',
      idealFor: 'Remote clients, creatives seeking flexible support',
      price: monthly(299, 275, 250, 225),
      display: {
        price: 'Starting at $225/month',
        note: '(Varies by term length)',
      },
    },
    {
      id: 'hybrid-pt',
      name: 'Hybrid Personal Training',
      idealFor: 'Local clients seeking in-person sessions + remote structure',
      price: monthly(449, 410, 380, 350),
      display: {
        price: 'Starting at $350/month',
        note: '(Varies by term length)',
      },
      regions: ['wasatch-front'],
    },
    {
      id: 'online-hypertrophy',
      name: 'Online Personal Training: Hypertrophy',
      idealFor:
        'Remote clients focused on physique, nutrition, and metabolic coaching',
      price: monthly(349, 325, 300, 275),
      display: {
        price: 'Starting at $275/month',
        note: '(Varies by term length)',
      },
    },
    {
      id: 'hybrid-hypertrophy',
      name: 'Hybrid Personal Training: Hypertrophy',
      idealFor:
        'Full-spectrum transformation: movement, nutrition, emotional integration',
      price: monthly(575, 530, 490, 450),
      display: {
        price: 'Starting at $450/month',
        note: '(Varies by term length)',
      },
      regions: ['wasatch-front'],
    },
  ],
  addOns: [
    {
      id: 'five-session-pack',
      name: '5-session pack',
      price: { kind: 'fixed', amount: 475 },
      tierIds: ['single-session'],
      regions: ['wasatch-front'],
    },
    {
      id: 'ten-session-pack',
      name: '10-session pack',
      price: { kind: 'fixed', amount: 900 },
      tierIds: ['single-session'],
      regions: ['wasatch-front'],
    },
    {
      id: 'advanced-nutrition',
      name: 'Advanced nutrition coaching',
      price: { kind: 'recurring', amount: 75, interval: 'month' },
      tierIds: ['online-pt-only', 'hybrid-pt'],
    },
    {
      id: 'extra-in-person-session',
      name: 'Extra in-person session',
      price: { kind: 'per-unit', amount: 90, unit: 'session' },
      tierIds: ['hybrid-pt', 'hybrid-hypertrophy'],
      regions: ['wasatch-front'],
    },
    {
      id: 'partner-session',
      name: 'Partner session (for two)',
      price: { kind: 'per-unit', amount: 150, unit: 'session' },
      regions: ['wasatch-front'],
    },
  ],
  notes: [
    'Monthly programs include your first 2 sessions free.',
    'Personal Training requires the Personal Training Waiver.',
  ],
  decisions: ['D-003', 'D-009', 'D-014', 'D-040', 'D-045', 'F-015'],
};

/** Corporate wellness for teams: priced in a conversation (D-005). */
export const CORPORATE_WELLNESS: Offering = {
  id: 'corporate-wellness',
  name: 'Corporate Wellness',
  summary: 'Movement and wellness programs for your team.',
  channel: 'invoice',
  serviceId: 'personal-training',
  availability: {
    personas: {
      individual: 'hidden',
      solopreneur: 'hidden',
      organization: 'lets-talk',
    },
    regions: US_REGIONS,
  },
  tiers: [
    {
      id: 'program',
      name: 'Team wellness program',
      idealFor: 'Teams that want to move, recover, and feel better together',
      price: { kind: 'quote' },
    },
  ],
  decisions: ['D-005'],
};
