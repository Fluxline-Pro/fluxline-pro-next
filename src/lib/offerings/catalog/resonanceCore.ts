import type { DatedPrice, Offering } from '../types';
import { REGIONS, US_REGIONS } from '../types';

/**
 * When pre-order pricing ends. The press release says it "runs through
 * January 15, 2027", so the window closes at the start of January 16 (UTC).
 * Dates in schedules are exclusive end dates.
 */
export const PREORDER_ENDS = '2027-01-16';

/**
 * A store price that holds until pre-order pricing ends, then defers to the
 * store. PLACEHOLDER (F-016): the regular price after pre-order is unknown.
 *
 * Store figures here are the published pre-order prices, kept as data for the
 * plan engine. This site never displays them: store items always read "See
 * price on the Fluxline Store" with a link (`describeItemPrice`).
 */
const preorderThenStore = (amount: number): readonly DatedPrice[] => [
  {
    price: { kind: 'fixed', amount },
    until: PREORDER_ENDS,
    label: 'Pre-order price through January 15, 2027',
  },
  { price: { kind: 'see-store' }, from: PREORDER_ENDS },
];

/**
 * Fluxline Store pages. PLACEHOLDERS (F-018) until the store's product links
 * are known: editions point to the book page, everything else to the deals
 * page (both named in the pre-order press release).
 */
export const STORE_BOOK = '/book';
export const STORE_DEALS = '/deals';

/** Resonance Core Framework™ 1:1 coaching (D-006, D-014, D-040). */
export const RESONANCE_CORE_COACHING: Offering = {
  id: 'resonance-core-coaching',
  name: 'Resonance Core Framework™ Coaching',
  summary:
    'One-on-one coaching to understand your patterns and make decisions that fit who you are.',
  channel: 'invoice',
  serviceId: 'resonance-core',
  availability: {
    personas: {
      individual: 'featured',
      solopreneur: 'available',
      organization: 'on-request',
    },
    regions: US_REGIONS,
  },
  tiers: [
    {
      id: 'single-session',
      name: 'Single session',
      idealFor: 'Trying coaching, or a focused conversation on one decision',
      price: { kind: 'per-unit', amount: 150, unit: 'session' },
      includes: ['60 minutes, one-on-one'],
    },
    {
      id: 'eight-week',
      name: '8-week program',
      idealFor: 'Working through one area of life or work with steady support',
      price: { kind: 'fixed', amount: 1100 },
      includes: ['8 weekly one-on-one sessions'],
      timelineWeeks: { min: 8, max: 8 },
    },
    {
      id: 'twelve-week',
      name: '12-week program',
      idealFor: 'Deeper identity work across life and work',
      price: { kind: 'fixed', amount: 1500 },
      includes: [
        '12 weekly one-on-one sessions',
        'The Complete Bundle (audiobook, eBook, and workbook)',
      ],
      timelineWeeks: { min: 12, max: 12 },
    },
  ],
  decisions: ['D-006', 'D-014', 'D-040'],
};

/** Identity in Motion: a store product, US only (D-014, D-040, D-041). */
export const IDENTITY_IN_MOTION: Offering = {
  id: 'identity-in-motion',
  name: 'Identity in Motion',
  summary:
    'A guided, four-week program for people who keep starting over with their health goals.',
  channel: 'store',
  serviceId: 'resonance-core',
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
      id: 'program',
      name: 'Identity in Motion (4 weeks)',
      storePath: STORE_DEALS,
      idealFor: 'Anyone stuck in a start-over loop with health goals',
      // PLACEHOLDER (F-014): the published price, pending confirmation.
      price: { kind: 'fixed', amount: 99 },
      timelineWeeks: { min: 4, max: 4 },
    },
  ],
  notes: [
    '$49 when added to a book pre-order, through January 15, 2027.',
    'Begins after the book is released.',
  ],
  decisions: ['D-014', 'D-040', 'D-041'],
};

/** Mentoring & Education, offered again to individuals and solopreneurs (D-004, D-040). */
export const MENTORING: Offering = {
  id: 'mentoring',
  name: 'Mentoring & Education',
  summary:
    'Individual mentoring on self-development, decision-making, and skills you want to grow.',
  channel: 'invoice',
  availability: {
    personas: {
      individual: 'available',
      solopreneur: 'available',
      organization: 'hidden',
    },
    regions: US_REGIONS,
  },
  tiers: [
    {
      id: 'single-session',
      name: 'Single session',
      idealFor: 'A focused mentoring conversation',
      price: { kind: 'per-unit', amount: 125, unit: 'session' },
    },
    {
      id: 'four-session-pack',
      name: '4-session pack',
      idealFor: 'Steady mentoring over a month or two',
      price: { kind: 'fixed', amount: 450 },
    },
  ],
  decisions: ['D-004', 'D-014', 'D-040'],
};

/** Workshops and speaking: a "let's talk" link for teams (F-005 → D-040). */
export const WORKSHOPS_SPEAKING: Offering = {
  id: 'workshops-speaking',
  name: 'Workshops & Speaking',
  summary:
    'Resonance Core Framework™ workshops and talks for your team or event.',
  channel: 'invoice',
  serviceId: 'resonance-core',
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
      id: 'engagement',
      name: 'Workshop or talk',
      idealFor: 'Teams, retreats, and events',
      price: { kind: 'quote' },
    },
  ],
  decisions: ['D-040'],
};

/** Group and leadership cohorts: coming soon for teams (D-007, D-016). */
export const RESONANCE_CORE_COHORTS: Offering = {
  id: 'resonance-core-cohorts',
  name: 'Resonance Core Framework™ Team Cohorts',
  summary:
    'Group training and leadership cohorts that align your team around shared values.',
  channel: 'invoice',
  serviceId: 'resonance-core',
  availability: {
    personas: {
      individual: 'hidden',
      solopreneur: 'hidden',
      organization: 'coming-soon',
    },
    regions: US_REGIONS,
  },
  tiers: [
    {
      id: 'cohort',
      name: 'Team cohort',
      idealFor: 'Leaders and teams',
      price: { kind: 'coming-soon' },
    },
  ],
  decisions: ['D-007', 'D-016'],
};

/** Bulk copies and Founders Pass team seats: priced in a conversation (D-008). */
export const RESONANCE_CORE_TEAMS: Offering = {
  id: 'resonance-core-teams',
  name: 'Books & Passes for Your Team',
  summary: 'Bulk copies of the book and Founders Pass seats for your team.',
  channel: 'invoice',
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
      id: 'bulk-and-seats',
      name: 'Bulk copies and team seats',
      idealFor: 'Teams reading and practicing the framework together',
      price: { kind: 'quote' },
    },
  ],
  decisions: ['D-008'],
};

/**
 * The book, workbook, audiobook, bundles, passes, and lessons, all bought on
 * the Fluxline Store (D-041). Prices: press release + RCF Preorder Terms.
 * US-only items per Preorder Terms §7.6 / §9.6 (D-015).
 */
export const RESONANCE_CORE_PRODUCTS: Offering = {
  id: 'resonance-core-products',
  name: 'The Resonance Core Framework™ Book & Passes',
  summary:
    'The book in every format, the companion workbook, bundles, and the Founders Pass.',
  channel: 'store',
  availability: {
    personas: {
      individual: 'featured',
      solopreneur: 'available',
      organization: 'available',
    },
    regions: REGIONS,
  },
  tiers: [
    {
      id: 'ebook',
      group: 'Digital editions',
      storePath: STORE_BOOK,
      name: 'eBook',
      idealFor: 'Reading on any device',
      price: preorderThenStore(34.99),
    },
    {
      id: 'audiobook',
      group: 'Digital editions',
      storePath: STORE_BOOK,
      name: 'Audiobook',
      idealFor: 'Listening, narrated by the author',
      price: preorderThenStore(34.99),
    },
    {
      id: 'workbook',
      group: 'Digital editions',
      storePath: STORE_BOOK,
      name: 'Workbook',
      idealFor: 'Writing it out: exercises, prompts, and progress tracking',
      price: preorderThenStore(19.99),
    },
    {
      id: 'ebook-workbook',
      group: 'Bundles',
      storePath: STORE_DEALS,
      name: 'eBook + Workbook',
      idealFor: 'Reading and practicing together',
      price: preorderThenStore(39.99),
    },
    {
      id: 'complete-bundle',
      group: 'Bundles',
      storePath: STORE_DEALS,
      name: 'Complete Bundle',
      idealFor: 'The audiobook, the eBook, and the workbook',
      price: preorderThenStore(69.99),
    },
    {
      id: 'everything-bundle',
      group: 'Bundles',
      storePath: STORE_DEALS,
      name: 'Everything Bundle',
      idealFor:
        'The Complete Bundle, the Companion first-year pass, and Identity in Motion',
      price: [
        {
          price: { kind: 'fixed', amount: 109.99 },
          until: PREORDER_ENDS,
          label: 'Pre-order only, through January 15, 2027',
        },
      ],
      availableUntil: PREORDER_ENDS,
      regions: US_REGIONS,
    },
    {
      id: 'companion',
      group: 'Passes & the Companion',
      storePath: STORE_DEALS,
      name: 'Companion: first-year pass',
      idealFor:
        'Ask questions about the book and get answers with chapter citations',
      // The $19.99 bundle price is pre-order pricing; $29.99 on its own is not.
      price: { kind: 'fixed', amount: 29.99 },
      regions: US_REGIONS,
    },
    {
      // PLACEHOLDER (F-017): keeps selling at $89 with no end date until the
      // owner confirms otherwise.
      id: 'founders-pass',
      notes: [
        'A one-time payment for the first year. Nothing renews automatically.',
      ],
      group: 'Passes & the Companion',
      storePath: STORE_DEALS,
      name: 'Founders Pass',
      idealFor:
        'Every digital edition, the Companion, Identity in Motion, lessons, community, and monthly group sessions',
      price: { kind: 'fixed', amount: 89 },
      includes: [
        'eBook, audiobook, and workbook',
        'Companion first-year pass',
        'Identity in Motion',
        'Lessons and training as they are released',
        'Private community and monthly group sessions',
      ],
      regions: US_REGIONS,
    },
    {
      id: 'hardcover',
      group: 'Print (coming soon)',
      storePath: STORE_BOOK,
      name: 'Hardcover',
      idealFor: 'A durable printed edition',
      price: { kind: 'coming-soon' },
    },
    {
      id: 'softcover',
      group: 'Print (coming soon)',
      storePath: STORE_BOOK,
      name: 'Softcover',
      idealFor: 'A lighter printed edition',
      price: { kind: 'coming-soon' },
    },
    {
      id: 'workbook-softcover',
      group: 'Print (coming soon)',
      storePath: STORE_BOOK,
      name: 'Workbook, printed',
      idealFor: 'A printed workbook built to be written in',
      price: { kind: 'coming-soon' },
    },
    {
      id: 'lessons',
      group: 'Lessons',
      storePath: '/',
      name: 'Lessons',
      idealFor: 'Going deeper on one part of the framework',
      price: { kind: 'pay-what-you-can' },
    },
  ],
  addOns: [
    {
      id: 'companion-with-bundle',
      name: 'Companion first-year pass, added to a bundle',
      price: [
        {
          price: { kind: 'fixed', amount: 19.99 },
          until: PREORDER_ENDS,
          label: 'Pre-order price through January 15, 2027',
        },
      ],
      tierIds: ['complete-bundle', 'ebook-workbook'],
      regions: US_REGIONS,
      availableUntil: PREORDER_ENDS,
    },
    {
      id: 'identity-in-motion-with-preorder',
      name: 'Identity in Motion, added to a pre-order',
      price: [
        {
          price: { kind: 'fixed', amount: 49 },
          until: PREORDER_ENDS,
          label: 'Pre-order price through January 15, 2027',
        },
      ],
      tierIds: [
        'ebook',
        'audiobook',
        'workbook',
        'ebook-workbook',
        'complete-bundle',
      ],
      regions: US_REGIONS,
      availableUntil: PREORDER_ENDS,
    },
  ],
  decisions: ['D-008', 'D-015', 'D-041', 'F-016', 'F-017'],
};
