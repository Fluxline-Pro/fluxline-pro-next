import { discountedMonthly, formatUsd } from '../price';
import type { DisplayOverride, Offering, Price } from '../types';
import { US_REGIONS } from '../types';

/** Monthly plan price with the 12-month, 10%-off option (D-029). */
const plan = (amount: number): Price => ({
  kind: 'recurring',
  amount,
  interval: 'month',
  terms: [{ term: '12-month', amount: discountedMonthly(amount, 10) }],
});

/** Every plan covers up to 5 users; +$25/user/month; 51+ is a custom quote (D-025). */
const USERS = { included: 5, max: 50, extraUserMonthly: 25 } as const;

/** Tier-table label: "$149/month", with the 12-month price underneath. */
const planDisplay = (amount: number): DisplayOverride => ({
  price: `${formatUsd(amount)}/month`,
  note: `${formatUsd(discountedMonthly(amount, 10))}/month with a 12-month agreement`,
});

/** The individual/persona rules every IT offering shares (D-003, D-010, D-013). */
const IT_AVAILABILITY = {
  personas: {
    individual: 'hidden',
    solopreneur: 'featured',
    organization: 'featured',
  },
  regions: US_REGIONS,
} as const;

/**
 * IT Support: Microsoft 365 & Azure (D-017 … D-039).
 */
export const IT_SUPPORT: Offering = {
  id: 'it-support',
  name: 'IT Support: Microsoft 365 & Azure',
  summary:
    'Monthly Microsoft 365 support and hands-on IT help for solopreneurs and small teams.',
  channel: 'invoice',
  serviceId: 'it-support',
  availability: IT_AVAILABILITY,
  paymentTerms:
    'Billed monthly, in advance. Month-to-month with 30 days\u2019 notice, or 12 months at 10% off.',
  tiers: [
    {
      id: 'starter',
      name: 'Starter',
      idealFor:
        'Covered and cared for: solopreneurs and small teams that need Microsoft 365 looked after, plus a little hands-on help',
      price: plan(149),
      display: planDisplay(149),
      users: USERS,
      includedHoursPerMonth: 1,
      includes: [
        'Microsoft 365 support',
        '1 hour of IT support each month',
        'Essential security setup',
        'Short monthly summary',
      ],
    },
    {
      id: 'signature',
      name: 'Signature',
      idealFor:
        'Protected and ready for Copilot: teams that want backup, device management, and Copilot set up right',
      price: plan(249),
      display: planDisplay(249),
      users: USERS,
      includedHoursPerMonth: 2,
      includes: [
        'Everything in Starter',
        '2 hours of IT support each month',
        'Microsoft 365 data backup',
        'Copilot readiness and setup',
        'Company device management',
        'Full security setup and monthly report',
      ],
    },
    {
      id: 'premium',
      name: 'Premium',
      idealFor:
        'A true IT partner: growing teams that want more hands-on hours, training, and quarterly planning',
      price: plan(399),
      display: planDisplay(399),
      users: USERS,
      includedHoursPerMonth: 4,
      includes: [
        'Everything in Signature',
        '4 hours of IT support each month',
        'Quarterly security awareness training',
        'Quarterly review and planning call',
        'Direct phone line for urgent issues',
      ],
    },
  ],
  addOns: [
    {
      id: 'assessment',
      name: 'IT Assessment',
      description:
        'A review of your Microsoft 365 security and settings, devices, and backups, with a written fix list and a walkthrough call. Credited toward your first invoices when you start a plan within 30 days.',
      price: { kind: 'fixed', amount: 299 },
      startsPlan: true,
      creditedTowardPlan: true,
    },
    {
      id: 'email-setup',
      name: 'Business Email & Microsoft 365 Setup',
      description:
        'For brand-new businesses of 1 to 3 people: email on your domain, Microsoft 365 set up properly, two-step sign-in, spoofing protection, file sharing basics, and a walkthrough.',
      price: { kind: 'fixed', amount: 349 },
      startsPlan: true,
    },
    {
      id: 'security-training',
      name: 'Security awareness training',
      price: { kind: 'per-unit', amount: 5, unit: 'user', interval: 'month' },
      tierIds: ['starter', 'signature'],
    },
    {
      id: 'computer-backup',
      name: 'Computer backup',
      price: {
        kind: 'per-unit',
        amount: 10,
        unit: 'computer',
        interval: 'month',
      },
    },
    {
      id: 'one-time-project',
      name: 'One-time project (setup, move, or cleanup)',
      description: 'Quoted by scope and timeframe.',
      price: { kind: 'quote' },
    },
  ],
  rates: [
    {
      id: 'standard-hourly',
      name: 'Hourly help without a plan',
      price: { kind: 'per-unit', amount: 149, unit: 'hour' },
    },
    {
      id: 'member-hourly',
      name: 'Extra hours for plan members',
      price: { kind: 'per-unit', amount: 125, unit: 'hour' },
    },
    {
      id: 'after-hours',
      name: 'After-hours or emergency help',
      price: { kind: 'per-unit', amount: 199, unit: 'hour' },
      note: 'As available.',
    },
    {
      id: 'on-site-visit',
      name: 'On-site visit transportation',
      price: { kind: 'per-unit', amount: 95, unit: 'visit' },
      note: 'Remote first. On-site only in extenuating circumstances along the Wasatch Front, with a 1-hour minimum on site.',
      regions: ['wasatch-front'],
    },
  ],
  notes: [
    'Microsoft 365 licenses are purchased directly from Microsoft and are not included.',
    'You always own your accounts: full admin access to your Microsoft 365 and Azure stays with you.',
    `Teams of ${USERS.max + 1} or more people receive a custom quote.`,
  ],
  decisions: [
    'D-003',
    'D-010',
    'D-012',
    'D-013',
    'D-017',
    'D-018',
    'D-019',
    'D-020',
    'D-021',
    'D-022',
    'D-023',
    'D-024',
    'D-025',
    'D-027',
    'D-028',
    'D-029',
    'D-030',
    'D-031',
    'D-036',
  ],
};

/** Azure management, an add-on to any IT Support plan (D-026, D-032). */
export const AZURE_MANAGEMENT: Offering = {
  id: 'azure-management',
  name: 'Azure Management',
  summary:
    'Monitoring, cost checks, and security care for your Azure environment.',
  channel: 'invoice',
  serviceId: 'it-support',
  availability: {
    personas: {
      individual: 'hidden',
      solopreneur: 'available',
      organization: 'featured',
    },
    regions: US_REGIONS,
  },
  requires: ['it-support'],
  tiers: [
    {
      id: 'essentials',
      name: 'Azure Essentials',
      idealFor: 'One subscription, up to about 10 resources',
      price: { kind: 'recurring', amount: 99, interval: 'month' },
      includes: [
        'Monitoring and alerts',
        'Monthly cost check',
        'Security recommendations review',
        'Backup checks',
      ],
    },
    {
      id: 'standard',
      name: 'Azure Standard',
      idealFor:
        'Up to 3 subscriptions and about 30 resources, including virtual machines',
      price: { kind: 'recurring', amount: 199, interval: 'month' },
      includes: [
        'Everything in Azure Essentials',
        'Virtual machine patching',
        'Access and policy management',
        'Quarterly cost-savings review',
      ],
    },
    {
      id: 'larger',
      name: 'Larger environments',
      idealFor: 'More than 3 subscriptions or about 30 resources',
      price: { kind: 'quote' },
    },
  ],
  notes: [
    'Azure usage is billed by Microsoft directly to you.',
    'Premium plan members get Azure Management at 10% off.',
  ],
  decisions: ['D-026', 'D-032'],
};

/** Prepaid blocks of IT hours, for clients who prefer them to a plan (D-027). */
export const IT_HOURS: Offering = {
  id: 'it-hours',
  name: 'Prepaid IT Hours',
  summary: 'Blocks of hands-on IT help, without a monthly plan.',
  channel: 'invoice',
  serviceId: 'it-support',
  availability: {
    personas: {
      individual: 'hidden',
      solopreneur: 'available',
      organization: 'available',
    },
    regions: US_REGIONS,
  },
  tiers: [
    {
      id: 'block-5',
      name: '5 hours',
      idealFor: 'Occasional help',
      price: { kind: 'fixed', amount: 695 },
    },
    {
      id: 'block-10',
      name: '10 hours',
      idealFor: 'Regular help without a plan',
      price: { kind: 'fixed', amount: 1290 },
    },
    {
      id: 'block-20',
      name: '20 hours',
      idealFor: 'A project\u2019s worth of help',
      price: { kind: 'fixed', amount: 2380 },
    },
  ],
  notes: [
    'Valid for 12 months. Billed in 15-minute increments.',
    'After-hours work uses 1.5 hours of your block for each hour worked.',
    'Full refund within 30 days if no hours have been used.',
  ],
  decisions: ['D-027'],
};
