import { RETAIL_EDITIONS } from '@/lib/offerings';

/**
 * Book-specific content for `/books`.
 *
 * The framework itself is described in `src/lib/resonanceCore.ts` and explained
 * at `/resonance-core`; this file only covers the publications built on it.
 *
 * Purchase lives on store.fluxline.pro — nothing here should describe prices or
 * checkout. The offerings below mirror the storefront catalog
 * (fluxline-pro-storefront-app, src/lib/catalog/catalog.ts) so the two stay
 * recognisably the same product set.
 */

/** Where purchase actually happens once the book ships. */
export const STOREFRONT_URL = 'https://store.fluxline.pro';

/**
 * Slug of the RCF book.
 *
 * `RCF_OFFERINGS` below describes that title specifically — its workbook, its
 * bundles, its lesson library. The `/books/[slug]` route is generic, so it
 * checks against this before rendering any of it; every other book falls back
 * to a neutral storefront hand-off.
 */
export const RCF_BOOK_SLUG = 'resonance-core-framework';

/** Lede under the page heading. */
export const RCF_LEDE =
  'The book and companion workbook that put The Resonance Core Framework™ in your hands. Volume 1 releases December 21, 2026.';

const retailUrl = (id: string) => RETAIL_EDITIONS.find((e) => e.id === id)?.url;
const KINDLE_URL = retailUrl('kindle');
const PRINT_URL = retailUrl('softcover-color');
const HARDCOVER_URL = retailUrl('hardcover-color');
const AUDIOBOOK_AMAZON_URL = retailUrl('audiobook');
const PRINT_BN_URL = retailUrl('softcover-color-bn');
const HARDCOVER_BN_URL = retailUrl('hardcover-color-bn');

/**
 * What is offered alongside the book. Formats and dates follow the storefront
 * catalog; prices live there, never here.
 */
export const RCF_OFFERINGS: {
  group: string;
  items: { name: string; body: string; note?: string; href?: string }[];
}[] = [
  {
    group: 'The book',
    items: [
      {
        name: 'Volume 1 eBook',
        body: 'Volume 1, released December 21, 2026. Read online, hosted on Fluxline: searchable, resumable, and available on every device you sign in from.',
      },
      {
        name: 'Series eBook (Volumes 1-3)',
        body: 'The whole series as one eBook, hosted on Fluxline.',
      },
      {
        name: 'Audiobook',
        body: 'Narrated by the author, for reading with your hands full. Available December 21, 2026, as the Volume 1 audiobook or the Audiobook Series (Volumes 1-3).',
        note: 'Sold direct on Fluxline.',
      },
      {
        name: 'Audiobook, Amazon',
        body: 'Volume 1 narrated by the author, on Amazon.',
        note: 'Sold and delivered through Amazon.',
        href: AUDIOBOOK_AMAZON_URL,
      },
      {
        name: 'Kindle',
        body: 'Volume 1 on Amazon Kindle, available now.',
        note: 'Sold and delivered through Amazon.',
        href: KINDLE_URL,
      },
      {
        name: 'Softcover (color)',
        body: 'The full text in a lighter, more portable color softcover.',
        note: 'Available on Amazon and Barnes & Noble.',
        href: PRINT_URL,
      },
      {
        name: 'Softcover (color), Barnes & Noble',
        body: 'The color softcover at Barnes & Noble.',
        href: PRINT_BN_URL,
      },
      {
        name: 'Hardcover (color)',
        body: 'The full framework in a durable color hardcover edition.',
        note: 'Available on Amazon and Barnes & Noble.',
        href: HARDCOVER_URL,
      },
      {
        name: 'Hardcover (color), Barnes & Noble',
        body: 'The color hardcover at Barnes & Noble.',
        href: HARDCOVER_BN_URL,
      },
      {
        name: 'Softcover (black and white)',
        body: 'A lower-cost black-and-white softcover.',
        note: 'Coming soon on Amazon. It is not available yet.',
      },
    ],
  },
  {
    group: 'The companion workbook',
    items: [
      {
        name: 'Workbook — eBook',
        body: 'Self-assessments, guided exercises, reflection prompts, action plans, and progress tracking, hosted on Fluxline and readable alongside the book.',
      },
      {
        name: 'Workbook — Printed',
        body: 'A printed workbook built to be written in.',
        note: 'Coming soon.',
      },
    ],
  },
  {
    group: 'Bundles',
    items: [
      {
        name: 'Series eBook + Workbook',
        body: 'The series eBook and the workbook eBook as one digital bundle, with instant access to both.',
      },
      {
        name: 'Complete Bundle',
        body: 'The audiobook series, the series eBook, and the workbook in one bundle.',
        note: 'Most popular and best value.',
      },
    ],
  },
  {
    group: 'Beyond the book',
    items: [
      {
        name: 'Individual lessons',
        body: 'Standalone lessons that go deeper on a single part of the framework. Offered pay-what-you-can — you choose the amount.',
      },
      {
        name: 'Lesson bundles',
        body: 'Curated sets of lessons grouped by topic, also pay-what-you-can.',
      },
      {
        name: 'Membership',
        body: 'Full access to every lesson and all supporting content, monthly or annually. Cancel anytime.',
      },
    ],
  },
];
