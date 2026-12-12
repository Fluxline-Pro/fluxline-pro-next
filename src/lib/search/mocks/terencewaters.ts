/**
 * MOCK index for TerenceWaters.com.
 *
 * Sources: page URLs and one-line descriptions are public/llms.txt ("Related
 * sites"); the framework summary is RCF_CANONICAL_PARAGRAPH, which
 * resonanceCore.ts notes also appears on terencewaters.com.
 */
import { RCF_CANONICAL_PARAGRAPH, RCF_TRADEMARK } from '@/lib/resonanceCore';
import { mockDocument, mockIndex } from './mockDocument';

export const TERENCEWATERS_MOCK_INDEX = mockIndex('terencewaters', [
  mockDocument('terencewaters', {
    type: 'page',
    slug: 'home',
    path: '/',
    title: 'Terence Waters',
    excerpt: `Founder of Fluxline and author of ${RCF_TRADEMARK}.`,
    tags: ['Terence Waters', 'author', 'founder'],
  }),
  mockDocument('terencewaters', {
    type: 'page',
    slug: 'about',
    path: '/about/',
    title: 'About Terence Waters',
    excerpt: `CEO, Founder, and Main Architect of Fluxline Resonance Group, and author of ${RCF_TRADEMARK}.`,
    tags: ['Terence Waters', 'about'],
  }),
  mockDocument('terencewaters', {
    type: 'page',
    slug: 'resonance-core-framework',
    path: '/resonance-core-framework/',
    title: `${RCF_TRADEMARK} on TerenceWaters.com`,
    excerpt: 'The author’s summary of the framework.',
    body: RCF_CANONICAL_PARAGRAPH,
    tags: ['The Resonance Core Framework'],
  }),
]);
