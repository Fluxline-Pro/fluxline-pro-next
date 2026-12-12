import type { Offering } from '../types';
import { REGIONS } from '../types';

/**
 * Brand & Experience Design. Tier copy is the published copy (pricing-data.ts).
 * PLACEHOLDER (F-014): tier prices are the published prices, pending the
 * owner's confirmation that they are current.
 * Add-on prices, timelines, and revision rounds: D-040.
 */
export const DESIGN: Offering = {
  id: 'design',
  name: 'Brand & Experience Design',
  summary:
    'Logos, visual identity, and design for websites and apps that feel like you.',
  channel: 'invoice',
  serviceId: 'design',
  availability: {
    personas: {
      individual: 'available',
      solopreneur: 'featured',
      organization: 'available',
    },
    regions: REGIONS,
  },
  paymentTerms: '50% deposit, 50% on delivery.',
  tiers: [
    {
      id: 'starter',
      name: 'Starter',
      idealFor: 'A starting company needing initial branding and logo design',
      price: { kind: 'fixed', amount: 800 },
      display: { price: '$800' },
      timelineWeeks: { min: 2, max: 3 },
      revisionRounds: 1,
    },
    {
      id: 'signature',
      name: 'Signature',
      idealFor:
        'Redesign, needed styling and style guide, setup with custom artwork',
      price: { kind: 'fixed', amount: 1450 },
      display: { price: '$1,450' },
      timelineWeeks: { min: 3, max: 5 },
      revisionRounds: 2,
    },
    {
      id: 'premium',
      name: 'Premium',
      idealFor: 'Full brand redesign, app, and website design package',
      price: { kind: 'fixed', amount: 2700 },
      display: { price: '$2,700' },
      timelineWeeks: { min: 6, max: 8 },
      revisionRounds: 3,
    },
  ],
  addOns: [
    {
      id: 'style-guide',
      name: 'Brand style guide',
      price: { kind: 'fixed', amount: 350 },
      tierIds: ['starter'],
    },
    {
      id: 'custom-artwork',
      name: 'Custom artwork',
      price: { kind: 'per-unit', amount: 250, unit: 'piece' },
      tierIds: ['starter'],
    },
    {
      id: 'website-design',
      name: 'Website design',
      price: { kind: 'fixed', amount: 900 },
      tierIds: ['starter', 'signature'],
    },
    {
      id: 'app-design',
      name: 'App design',
      price: { kind: 'fixed', amount: 1200 },
      tierIds: ['starter', 'signature'],
    },
    {
      id: 'extra-revision',
      name: 'Extra revision round',
      price: { kind: 'fixed', amount: 150 },
    },
    {
      id: 'extra-logo-concepts',
      name: 'Extra logo concepts (set of 3)',
      price: { kind: 'per-unit', amount: 150, unit: 'set' },
    },
    {
      id: 'social-templates',
      name: 'Social media template kit',
      price: { kind: 'fixed', amount: 300 },
    },
    {
      id: 'print-piece',
      name: 'Print piece (business card, flyer)',
      price: { kind: 'per-unit', amount: 150, unit: 'piece' },
    },
    {
      id: 'pitch-deck-refresh',
      name: 'Pitch deck refresh',
      price: { kind: 'fixed', amount: 400 },
    },
  ],
  notes: [
    'Rush delivery (under half the usual timeline) adds 25%, subject to availability.',
  ],
  decisions: ['D-001', 'D-010', 'D-040'],
};
