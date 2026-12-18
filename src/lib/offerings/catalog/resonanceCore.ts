import type { DatedPrice, Offering } from '../types';
import { REGIONS, US_REGIONS } from '../types';

/**
 * When pre-order pricing ends. Pre-order pricing runs through January 4, 2027
 * (23:59 Denver) and regular prices apply from January 5, 2027. Dates in
 * schedules are exclusive end dates at midnight UTC, so the window closes at
 * the start of January 5 (UTC), about 7 hours before 23:59 Denver. Dates are
 * whole days, so this is the closest boundary that is not late.
 */
export const PREORDER_ENDS = '2027-01-05';

/** Label shown on the pre-order window of every dated store price. */
const PREORDER_LABEL = 'Pre-order price through January 4, 2027';

/**
 * A store price that holds until pre-order pricing ends, then moves to the
 * regular price.
 *
 * Store figures here are kept as data for the plan engine. This site never
 * displays them: store items always read "See price on the Fluxline Store"
 * with a link (`describeItemPrice`).
 */
const preorderThenRegular = (
  preorder: number,
  regular: number
): readonly DatedPrice[] => [
  {
    price: { kind: 'fixed', amount: preorder },
    until: PREORDER_ENDS,
    label: PREORDER_LABEL,
  },
  { price: { kind: 'fixed', amount: regular }, from: PREORDER_ENDS },
];

/** Date the audiobooks become available (Volume 1 release day). */
export const AUDIOBOOKS_AVAILABLE = '2026-12-21';

/**
 * Editions sold outside the Fluxline Store, on Amazon and other retailers.
 * Informational: they are not plan items, and the Fluxline Store does not
 * sell them.
 */
export interface RetailEdition {
  id: string;
  name: string;
  /** Retail price in US dollars. */
  amount: number;
  seller: string;
  /** The retail listing, when one is live. */
  url?: string;
  live: boolean;
}

const KINDLE_URL = 'https://www.amazon.com/dp/B0HVDX7BK4';
const PRINT_URL = 'https://www.amazon.com/dp/B0HVGC27ZY';
const HARDCOVER_URL = 'https://www.amazon.com/dp/B0HVGN29FL';
const AUDIOBOOK_URL = 'https://www.amazon.com/dp/B0HWGKS154';
/** Barnes & Noble book id 1152253593; the EAN picks the edition. */
const BN_URL = (ean: string) =>
  `https://www.barnesandnoble.com/w/resonance-core-framework/1152253593?ean=${ean}`;

export const RETAIL_EDITIONS: readonly RetailEdition[] = [
  {
    id: 'kindle',
    name: 'Kindle eBook',
    amount: 12.99,
    seller: 'Amazon',
    url: KINDLE_URL,
    live: true,
  },
  {
    // Shares the Kindle listing once live; it is not live yet.
    id: 'softcover-bw',
    name: 'Softcover (black and white)',
    amount: 34.99,
    seller: 'Amazon (KDP)',
    live: false,
  },
  {
    id: 'softcover-color',
    name: 'Softcover (color)',
    amount: 89.99,
    seller: 'Amazon (IngramSpark)',
    url: PRINT_URL,
    live: true,
  },
  {
    id: 'hardcover-color',
    name: 'Hardcover (color)',
    amount: 109.99,
    seller: 'Amazon (IngramSpark)',
    url: HARDCOVER_URL,
    live: true,
  },
  {
    id: 'audiobook',
    name: 'Audiobook',
    amount: 29.99,
    seller: 'Amazon (Audible)',
    url: AUDIOBOOK_URL,
    live: true,
  },
  {
    id: 'softcover-color-bn',
    name: 'Softcover (color), Barnes & Noble',
    amount: 89.99,
    seller: 'Barnes & Noble',
    url: BN_URL('9798994406304'),
    live: true,
  },
  {
    id: 'hardcover-color-bn',
    name: 'Hardcover (color), Barnes & Noble',
    amount: 109.99,
    seller: 'Barnes & Noble',
    url: BN_URL('9798994406311'),
    live: true,
  },
];

/** The Volume 1 audiobook costs more on Audible, INaudio, and ACX. */
export const VOLUME_1_AUDIOBOOK_RETAIL_AMOUNT = 29.99;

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
        'The Complete Bundle (audiobook series, series eBook, and workbook)',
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
    '$49 when added to a book pre-order, through January 4, 2027.',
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
      id: 'ebook-volume-1',
      group: 'Digital editions',
      storePath: STORE_BOOK,
      name: 'Volume 1 eBook',
      idealFor: 'Volume 1 on any device; released December 21, 2026',
      // $14.99 on Fluxline in both windows. EPUB retailers sell it for $19.99.
      price: { kind: 'fixed', amount: 14.99 },
    },
    {
      id: 'ebook',
      group: 'Digital editions',
      storePath: STORE_BOOK,
      name: 'Series eBook (Volumes 1-3)',
      idealFor: 'Reading the whole series on any device',
      price: preorderThenRegular(44.99, 49.99),
    },
    {
      id: 'audiobook-volume-1',
      group: 'Digital editions',
      storePath: STORE_BOOK,
      name: 'Volume 1 audiobook',
      idealFor: 'Listening to Volume 1, narrated by the author',
      price: { kind: 'fixed', amount: 24.99 },
      notes: [
        'Available December 21, 2026.',
        'Sold direct on Fluxline only. It costs more on Audible, INaudio, and ACX.',
      ],
    },
    {
      id: 'audiobook',
      group: 'Digital editions',
      storePath: STORE_BOOK,
      name: 'Audiobook Series (Volumes 1-3)',
      idealFor: 'Listening to the whole series, narrated by the author',
      price: { kind: 'fixed', amount: 49.99 },
      notes: ['Available December 21, 2026, sold direct on Fluxline.'],
    },
    {
      id: 'workbook',
      group: 'Digital editions',
      storePath: STORE_BOOK,
      name: 'Workbook',
      idealFor: 'Writing it out: exercises, prompts, and progress tracking',
      price: preorderThenRegular(19.99, 39.99),
    },
    {
      id: 'ebook-workbook',
      group: 'Bundles',
      storePath: STORE_DEALS,
      name: 'Series eBook + Workbook',
      idealFor: 'Reading and practicing together',
      price: preorderThenRegular(54.99, 64.99),
    },
    {
      id: 'complete-bundle',
      group: 'Bundles',
      storePath: STORE_DEALS,
      name: 'Complete Bundle',
      idealFor: 'The audiobook series, the series eBook, and the workbook',
      price: preorderThenRegular(79.99, 99.99),
      badges: ['MOST POPULAR', 'BEST VALUE'],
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
      id: 'founders-pass',
      notes: [
        'A one-time $89 payment for the first year. Renewal is optional at $99; nothing renews automatically.',
        'Limited to 20 seats. Available in the United States only.',
        'The community group, cohort sessions, and CMS content start in mid-February 2027.',
      ],
      group: 'Passes & the Companion',
      storePath: STORE_DEALS,
      name: 'Founders Pass',
      idealFor:
        'Every digital edition, the Companion, Identity in Motion, lessons, community, and cohort sessions',
      price: { kind: 'fixed', amount: 89 },
      includes: [
        'eBook, audiobook, and workbook',
        'Companion first-year pass',
        'Identity in Motion',
        'Lessons and training as they are released',
        'Private community and cohort sessions, starting mid-February 2027',
      ],
      regions: US_REGIONS,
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
          label: PREORDER_LABEL,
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
          label: PREORDER_LABEL,
        },
      ],
      tierIds: [
        'ebook-volume-1',
        'ebook',
        'audiobook-volume-1',
        'audiobook',
        'workbook',
        'ebook-workbook',
        'complete-bundle',
      ],
      regions: US_REGIONS,
      availableUntil: PREORDER_ENDS,
    },
  ],
  decisions: ['D-008', 'D-015', 'D-041'],
};
