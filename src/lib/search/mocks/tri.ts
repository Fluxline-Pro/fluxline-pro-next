/**
 * MOCK index for TheResonantIdentity.com.
 *
 * Sources: page URLs and one-line descriptions are public/llms.txt and
 * resonanceCore.ts (TRI_START_HERE_URL, TRI_FRAMEWORK_URL); the podcast text
 * is PODCAST_BLURB; the library entry is from the TRI launch press release
 * (its `/library/` path is a placeholder).
 */
import { PODCAST_BLURB, RCF_CONCEPTS } from '@/lib/resonanceCore';
import { mockDocument, mockIndex } from './mockDocument';

export const TRI_MOCK_INDEX = mockIndex('tri', [
  mockDocument('tri', {
    type: 'page',
    slug: 'home',
    path: '/',
    title: 'The Resonant Identity Podcast',
    excerpt: 'The framework in conversation, weekly.',
    body: PODCAST_BLURB,
    tags: ['podcast', 'The Resonant Identity', 'TRI'],
  }),
  mockDocument('tri', {
    type: 'page',
    slug: 'start-here',
    path: '/start-here/',
    title: 'Start here',
    excerpt: 'Where new listeners of The Resonant Identity podcast begin.',
    tags: ['podcast', 'TRI'],
  }),
  mockDocument('tri', {
    type: 'page',
    slug: 'framework',
    path: '/framework/',
    title: 'The framework on the podcast',
    excerpt: 'Each RCF concept with the episodes that explore it.',
    headings: RCF_CONCEPTS.map((concept) => concept.name),
    tags: ['podcast', 'The Resonance Core Framework'],
  }),
  mockDocument('tri', {
    type: 'page',
    slug: 'library',
    path: '/library/',
    title: 'The TRI Library',
    excerpt:
      'A unified home for all TRI content: companion articles for every episode, interactive demos and worksheet challenges.',
    tags: ['TRI', 'library', 'worksheets'],
  }),
]);
