import type { Offering } from '../types';
import { REGIONS } from '../types';

/**
 * Business Strategy & Systems Alignment. Packages and rates: D-040. Offered
 * outside the US (D-010). Advises and designs; Development builds; IT Support
 * runs.
 */
export const CONSULTING: Offering = {
  id: 'consulting',
  name: 'Business Strategy & Systems Alignment',
  summary: 'Strategy, operations, and systems design for your business.',
  channel: 'invoice',
  serviceId: 'consulting',
  availability: {
    personas: {
      individual: 'hidden',
      solopreneur: 'available',
      organization: 'featured',
    },
    regions: REGIONS,
  },
  tiers: [
    {
      id: 'discovery-audit',
      name: 'Discovery & Systems Audit',
      idealFor: 'Finding where the friction is and what to fix first',
      price: { kind: 'fixed', amount: 750 },
      timelineWeeks: { min: 2, max: 2 },
    },
    {
      id: 'strategy-roadmap',
      name: 'Strategy Roadmap',
      idealFor: 'A clear plan for offers, operations, and growth',
      price: { kind: 'from', amount: 2000 },
      timelineWeeks: { min: 3, max: 4 },
    },
    {
      id: 'process-documentation',
      name: 'Process Documentation',
      idealFor:
        'Step-by-step procedures so work doesn\u2019t live in one person\u2019s head',
      price: { kind: 'from', amount: 1200 },
      timelineWeeks: { min: 2, max: 4 },
    },
    {
      id: 'content-ecosystem',
      name: 'Content Ecosystem Design',
      idealFor:
        'Structuring, tagging, and publishing content so it works as a whole',
      price: { kind: 'from', amount: 2500 },
      timelineWeeks: { min: 4, max: 6 },
    },
    {
      id: 'ongoing-advisory',
      name: 'Ongoing Advisory',
      idealFor: 'A steady strategy partner, month to month',
      price: { kind: 'recurring', amount: 1000, interval: 'month', from: true },
    },
  ],
  rates: [
    {
      id: 'hourly',
      name: 'Hourly consulting',
      price: { kind: 'per-unit', amount: 175, unit: 'hour' },
    },
  ],
  decisions: ['D-010', 'D-040'],
};
