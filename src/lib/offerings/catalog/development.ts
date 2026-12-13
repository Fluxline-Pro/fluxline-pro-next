import type { Offering } from '../types';
import { REGIONS } from '../types';

/**
 * Web Development & Digital Architecture. Tier copy is the published copy
 * (pricing-data.ts); estimate ranges, feature prices, timelines: D-040.
 * PLACEHOLDER (F-014): tier prices are the published prices, pending the
 * owner's confirmation that they are current.
 */
export const DEVELOPMENT: Offering = {
  id: 'development',
  name: 'Web Development & Digital Architecture',
  summary:
    'Websites and web apps built to last, from simple sites to full platforms.',
  channel: 'invoice',
  serviceId: 'development',
  availability: {
    personas: {
      individual: 'available',
      solopreneur: 'featured',
      organization: 'available',
    },
    regions: REGIONS,
  },
  paymentTerms:
    '50% deposit, 50% on delivery. Projects of $6,500 and up: 40% / 30% / 30% at milestones.',
  tiers: [
    {
      id: 'starter',
      name: 'Starter (Lean Launches)',
      idealFor:
        'Simple websites or landing pages for individuals, entrepreneurs and small businesses',
      price: { kind: 'range', min: 1750, max: 3000 },
      display: {
        price: '$1,750+',
        note: 'Basic website setup with up to 3 pages',
      },
      timelineWeeks: { min: 2, max: 4 },
      revisionRounds: 1,
    },
    {
      id: 'signature',
      name: 'Signature (Growth Phase)',
      idealFor:
        'Full website (5-8 pages) or basic web app for growing businesses',
      price: { kind: 'range', min: 3500, max: 6500 },
      display: {
        price: '$3,500+',
        note: 'Includes content management and basic backend features',
      },
      timelineWeeks: { min: 6, max: 10 },
      revisionRounds: 2,
    },
    {
      id: 'premium',
      name: 'Premium (Legacy Builders)',
      idealFor:
        'Custom web application or mobile app for established organizations',
      price: { kind: 'range', min: 6500, max: 15000 },
      display: {
        price: '$6,500+',
        note: 'Complete custom solution with ongoing support available',
      },
      timelineWeeks: { min: 12, max: 20 },
      revisionRounds: 3,
    },
  ],
  addOns: [
    {
      id: 'extra-page',
      name: 'Extra page',
      price: { kind: 'per-unit', amount: 150, unit: 'page' },
    },
    {
      id: 'blog-editor',
      name: 'Blog or news section with editor',
      price: { kind: 'fixed', amount: 500 },
      tierIds: ['starter'],
    },
    {
      id: 'online-store',
      name: 'Online store',
      price: { kind: 'from', amount: 1500 },
    },
    {
      id: 'client-login',
      name: 'Client login and user accounts',
      price: { kind: 'from', amount: 1000 },
    },
    {
      id: 'booking',
      name: 'Booking and scheduling connection',
      price: { kind: 'fixed', amount: 300 },
    },
    {
      id: 'payments',
      name: 'Payments',
      price: { kind: 'fixed', amount: 500 },
    },
    {
      id: 'forms',
      name: 'Forms sent to your email or customer list',
      price: { kind: 'fixed', amount: 150 },
    },
    {
      id: 'tool-connection',
      name: 'Connecting another tool',
      description: 'Each outside tool or service the site connects to.',
      price: { kind: 'per-unit', amount: 400, unit: 'piece' },
    },
    {
      id: 'content-move',
      name: 'Moving content from your old site',
      price: { kind: 'from', amount: 300 },
    },
    {
      id: 'search-setup',
      name: 'Search engine setup package',
      price: { kind: 'fixed', amount: 400 },
    },
    {
      id: 'analytics-setup',
      name: 'Visitor analytics setup',
      price: { kind: 'fixed', amount: 150 },
    },
    {
      id: 'copywriting',
      name: 'Copywriting',
      price: { kind: 'per-unit', amount: 100, unit: 'page' },
    },
    {
      id: 'mobile-fine-tuning',
      name: 'Mobile fine-tuning',
      price: { kind: 'fixed', amount: 300 },
      tierIds: ['starter'],
    },
    {
      id: 'multiple-languages',
      name: 'Multiple languages',
      price: { kind: 'quote' },
    },
  ],
  notes: [
    'Projects above $15,000, and mobile apps or software platforms, are custom quotes.',
    'You own your hosting account and domain and pay for them directly.',
    'Rush delivery (under half the usual timeline) adds 25%, subject to availability.',
  ],
  decisions: ['D-001', 'D-010', 'D-040'],
};
