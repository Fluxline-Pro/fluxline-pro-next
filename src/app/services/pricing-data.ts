/**
 * Service Pricing Data
 * Tier tables and "What's Included" comparisons for services with tiered
 * programs.
 *
 * Tiers (names, who they're for, prices) come from the offerings catalog in
 * src/lib/offerings, the single source of truth for prices (Slice 0). This file
 * keeps only the feature comparison matrices, which are display content.
 */

import { formatPrice, getOffering, resolvePrice } from '@/lib/offerings';
import { featureToKey, toProgramTiers } from './program-tiers';
import type {
  ComparisonValue,
  ProgramFeature,
  ServicePricing,
  ServicePricingData,
} from './types';

/**
 * Builds `features` + `comparison` from named rows, keyed the same way the
 * comparison modal looks them up.
 */
function comparisonFrom(
  rows: [name: string, values: Record<string, ComparisonValue>][]
): Pick<ServicePricingData, 'features' | 'comparison'> {
  const features: ProgramFeature[] = rows.map(([name]) => ({ name }));
  const comparison = Object.fromEntries(
    rows.map(([name, values]) => [featureToKey(name), values])
  );
  return { features, comparison };
}

const included = (note: string): ComparisonValue => ({ included: true, note });
const USES_HOURS = 'Uses your support hours';
const securityTraining = getOffering('it-support').addOns!.find(
  (a) => a.id === 'security-training'
)!;
const TRAINING_ADD_ON = `Available as add-on: ${formatPrice(
  resolvePrice(securityTraining.price)!
)}`;

export const SERVICE_PRICING: ServicePricing = {
  'personal-training': {
    tiers: toProgramTiers(getOffering('personal-training')),
    features: [
      { name: 'Custom Training Plan' },
      { name: 'Biweekly Check-Ins' },
      { name: 'Discord Access' },
      { name: 'Milestone Reviews' },
      { name: 'Emotional Integration Coaching' },
      { name: 'PTDistinction Portal Access' },
      { name: 'First 2 Sessions Free' },
      { name: 'In-Person Training Sessions' },
      { name: 'Hands-On Form Correction' },
      { name: 'On-Site Meditation & Breathwork' },
      { name: 'Real-Time Cueing & Adjustments' },
      { name: 'Local Access in Wasatch Front Utah' },
      { name: 'Nutrition Coaching' },
      { name: 'Recipes & Meal Plans' },
      { name: 'Physique Optimization Strategy' },
      { name: 'Cycle Tracking / Fasting Protocols' },
      { name: 'Metabolic Phase Mapping' },
      { name: 'Muscle-building Specific Programming' },
      { name: 'Progressive Overload Tracking' },
      { name: 'Supplemental Recovery Rituals' },
      { name: 'Hormonal Phase Integration' },
    ],
    comparison: {
      'custom-training-plan': {
        'single-session': false,
        'online-pt-only': true,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'biweekly-check-ins': {
        'single-session': false,
        'online-pt-only': true,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'discord-access': {
        'single-session': false,
        'online-pt-only': true,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'milestone-reviews': {
        'single-session': false,
        'online-pt-only': true,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'emotional-integration-coaching': {
        'single-session': false,
        'online-pt-only': true,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'ptdistinction-portal-access': {
        'single-session': false,
        'online-pt-only': true,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'first-2-sessions-free': {
        'single-session': false,
        'online-pt-only': true,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'in-person-training-sessions': {
        'single-session': true,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': false,
        'hybrid-hypertrophy': true,
      },
      'hands-on-form-correction': {
        'single-session': true,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': false,
        'hybrid-hypertrophy': true,
      },
      'on-site-meditation-breathwork': {
        'single-session': true,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': false,
        'hybrid-hypertrophy': true,
      },
      'real-time-cueing-adjustments': {
        'single-session': true,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': false,
        'hybrid-hypertrophy': true,
      },
      'local-access-in-wasatch-front-utah': {
        'single-session': true,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': false,
        'hybrid-hypertrophy': true,
      },
      'nutrition-coaching': {
        'single-session': false,
        'online-pt-only': 'Basic only; advanced coaching available',
        'hybrid-pt': 'Basic only; advanced coaching available',
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'recipes-meal-plans': {
        'single-session': false,
        'online-pt-only': 'Basic through Discord Server',
        'hybrid-pt': 'Basic through Discord Server',
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'physique-optimization-strategy': {
        'single-session': false,
        'online-pt-only': 'Basic movement fixes for body sculpting offered',
        'hybrid-pt': 'Basic movement fixes for body sculpting offered',
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'cycle-tracking-fasting-protocols': {
        'single-session': false,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'metabolic-phase-mapping': {
        'single-session': false,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'muscle-building-specific-programming': {
        'single-session': false,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'progressive-overload-tracking': {
        'single-session': false,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'supplemental-recovery-rituals': {
        'single-session': false,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
      'hormonal-phase-integration': {
        'single-session': false,
        'online-pt-only': false,
        'hybrid-pt': true,
        'online-hypertrophy': true,
        'hybrid-hypertrophy': true,
      },
    },
  },
  design: {
    tiers: toProgramTiers(getOffering('design')),
    features: [
      { name: 'Logo Design' },
      { name: 'Pitch Deck' },
      { name: 'Milestone Check-ins' },
      { name: 'File Delivery' },
      { name: 'Brand Discovery Worksheet' },
      { name: 'Brand Style Guide' },
      { name: 'Custom Artwork' },
      { name: 'Website UI' },
      { name: 'App UI' },
    ],
    comparison: {
      'logo-design': {
        starter: true,
        signature: true,
        premium: true,
      },
      'pitch-deck': {
        starter: true,
        signature: true,
        premium: true,
      },
      'milestone-check-ins': {
        starter: true,
        signature: true,
        premium: true,
      },
      'file-delivery': {
        starter: true,
        signature: true,
        premium: true,
      },
      'brand-discovery-worksheet': {
        starter: true,
        signature: true,
        premium: true,
      },
      'brand-style-guide': {
        starter: 'available as add-on',
        signature: true,
        premium: true,
      },
      'custom-artwork': {
        starter: 'available as add-on',
        signature: true,
        premium: true,
      },
      'website-ui': {
        starter: 'available as add-on',
        signature: 'available as add-on',
        premium: true,
      },
      'app-ui': {
        starter: 'available as add-on',
        signature: 'available as add-on',
        premium: true,
      },
    },
  },
  development: {
    tiers: toProgramTiers(getOffering('development')),
    features: [
      { name: 'Custom Website Design' },
      { name: 'Mobile-Friendly Layout' },
      { name: 'Search Engine Optimization' },
      { name: 'Fast Page Loading' },
      { name: 'Accessible Design' },
      { name: 'Hosting Setup' },
      { name: 'Email Integration' },
      { name: 'CMS Integration' },
      { name: 'Backend Development' },
      { name: 'Mobile Optimization' },
      { name: 'CI/CD Pipeline' },
      { name: 'Cloud Infrastructure' },
      { name: 'Docker & Containerization' },
      { name: 'Admin Dashboard / Portal' },
      { name: 'Revision Rounds' },
      { name: 'Retainer Support' },
    ],
    comparison: {
      'custom-website-design': {
        starter: true,
        signature: true,
        premium: true,
      },
      'mobile-friendly-layout': {
        starter: true,
        signature: true,
        premium: true,
      },
      'search-engine-optimization': {
        starter: true,
        signature: true,
        premium: true,
      },
      'fast-page-loading': {
        starter: true,
        signature: true,
        premium: true,
      },
      'accessible-design': {
        starter: true,
        signature: true,
        premium: true,
      },
      'hosting-setup': {
        starter: true,
        signature: true,
        premium: true,
      },
      'email-integration': {
        starter: true,
        signature: true,
        premium: true,
      },
      'cms-integration': {
        starter: false,
        signature: true,
        premium: true,
      },
      'backend-development': {
        starter: false,
        signature: true,
        premium: true,
      },
      'mobile-optimization': {
        starter: 'available as add-on',
        signature: true,
        premium: true,
      },
      'ci-cd-pipeline': {
        starter: false,
        signature: true,
        premium: true,
      },
      'cloud-infrastructure': {
        starter: false,
        signature: false,
        premium: true,
      },
      'docker-containerization': {
        starter: false,
        signature: false,
        premium: true,
      },
      'admin-dashboard-portal': {
        starter: false,
        signature: false,
        premium: true,
      },
      'revision-rounds': {
        starter: '1',
        signature: '2',
        premium: '3+',
      },
      'retainer-support': {
        starter: false,
        signature: false,
        premium: true,
      },
    },
  },

  /**
   * IT Support: Microsoft 365 & Azure. Plan scope per decision D-031.
   */
  'it-support': {
    tiers: toProgramTiers(getOffering('it-support')),
    ...comparisonFrom([
      [
        'Microsoft 365 support (routine administration)',
        { starter: true, signature: true, premium: true },
      ],
      [
        'IT support hours each month',
        {
          starter: included('1 hour'),
          signature: included('2 hours'),
          premium: included('4 hours'),
        },
      ],
      [
        'Two-step sign-in for everyone',
        { starter: true, signature: true, premium: true },
      ],
      [
        'Email spoofing protection',
        { starter: true, signature: true, premium: true },
      ],
      [
        'Security setup',
        {
          starter: 'Essential security setup',
          signature: included('Full security setup'),
          premium: included('Full security setup'),
        },
      ],
      [
        'Security alert monitoring (business hours)',
        {
          starter: true,
          signature: true,
          premium: included('Priority handling'),
        },
      ],
      [
        'Microsoft 365 data backup',
        { starter: false, signature: true, premium: true },
      ],
      [
        'Copilot readiness and setup',
        { starter: false, signature: true, premium: true },
      ],
      [
        'Company device management',
        { starter: USES_HOURS, signature: true, premium: true },
      ],
      [
        'Teams and SharePoint cleanup',
        {
          starter: USES_HOURS,
          signature: USES_HOURS,
          premium: included('Once a year'),
        },
      ],
      [
        'Data protection rules',
        {
          starter: false,
          signature: USES_HOURS,
          premium: included('Basic setup'),
        },
      ],
      [
        'Automations (Power Automate, Forms, Bookings)',
        { starter: USES_HOURS, signature: USES_HOURS, premium: USES_HOURS },
      ],
      [
        'Security awareness training',
        {
          starter: TRAINING_ADD_ON,
          signature: TRAINING_ADD_ON,
          premium: included('Quarterly'),
        },
      ],
      [
        'Monthly report',
        {
          starter: 'Short monthly summary',
          signature: true,
          premium: true,
        },
      ],
      [
        'Quarterly review and planning call',
        { starter: false, signature: false, premium: true },
      ],
      [
        'Help with cyber insurance forms',
        {
          starter: USES_HOURS,
          signature: USES_HOURS,
          premium: included('Once a year'),
        },
      ],
      [
        'Microsoft Teams chat support',
        { starter: false, signature: true, premium: true },
      ],
      [
        'Direct phone line for urgent issues',
        { starter: false, signature: false, premium: true },
      ],
    ]),
  },
};
