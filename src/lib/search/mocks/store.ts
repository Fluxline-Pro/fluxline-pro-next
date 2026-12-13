/**
 * MOCK index for store.fluxline.pro.
 *
 * Sources: `/book` and `/deals` are linked from the RCF pre-order press
 * release; product names and descriptions are RCF_OFFERINGS (books/constants.ts,
 * which mirrors the storefront catalog) and the press release's pre-order
 * list. Product paths other than /book/ and /deals/ are placeholders.
 * Prices are deliberately left out of the mock.
 */
import { RCF_LEDE, RCF_OFFERINGS } from '@/app/books/constants';
import { RCF_ONE_LINER, RCF_TRADEMARK } from '@/lib/resonanceCore';
import { slugify } from '@/utils/slug';
import { mockDocument, mockIndex } from './mockDocument';

const product = (name: string, body: string, category: string) =>
  mockDocument('store', {
    type: 'product',
    slug: slugify(name),
    path: `/products/${slugify(name)}`,
    title: name,
    excerpt: body,
    body,
    category,
    tags: ['The Resonance Core Framework'],
  });

export const STORE_MOCK_INDEX = mockIndex('store', [
  mockDocument('store', {
    type: 'product',
    slug: 'book',
    path: '/book',
    title: RCF_TRADEMARK,
    excerpt: RCF_LEDE,
    body: `${RCF_ONE_LINER} The book runs 31 chapters in three parts: The Self, The Outward Reach, and Systemic Architecture & Legacy.`,
    category: 'The book',
    tags: ['The Resonance Core Framework', 'book', 'pre-order'],
  }),
  mockDocument('store', {
    type: 'product',
    slug: 'deals',
    path: '/deals',
    title: 'Pre-order deals',
    excerpt:
      'Every pre-order option for The Resonance Core Framework™, listed side by side.',
    body: 'The pre-order options are led by the RCF Founders Pass, a founding-member pass covering every current and future digital offering.',
    category: 'Bundles',
    tags: ['pre-order', 'bundles'],
  }),
  ...RCF_OFFERINGS.flatMap((group) =>
    group.items
      .filter((item) => !item.href) // Amazon editions are not sold by the store
      .map((item) => product(item.name, item.body, group.group))
  ),
  product(
    'RCF Founders Pass',
    'Every current and future digital offering in one pass: the audiobook, eBook and workbook, the RCF AI Companion, Identity in Motion, and lessons and training as they ship.',
    'Passes'
  ),
  product(
    'RCF AI Companion: First-Year Pass',
    'An AI chatbot for the book. Ask it a question and get a short answer with chapter citations.',
    'Passes'
  ),
  product(
    'Identity in Motion',
    'A guided, individualized 4-week program to stop starting over. It begins after the book’s release.',
    'Programs'
  ),
]);
