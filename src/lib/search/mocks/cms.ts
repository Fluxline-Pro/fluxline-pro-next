/**
 * MOCK index for cms.fluxline.pro, the LMS (courses, lessons, guides).
 *
 * Sources: lesson titles and text are the named concepts in RCF_CONCEPTS
 * (src/lib/resonanceCore.ts); the DRIVE guide is DRIVE_STEPS; course copy is
 * RCF_OFFERINGS ("Individual lessons", "Membership") and the pre-order press
 * release (Identity in Motion). All paths are placeholders until the CMS
 * publishes its own index.
 *
 * Three lessons are members-only: they carry public
 * metadata only, never body text.
 */
import { RCF_OFFERINGS } from '@/app/books/constants';
import {
  DRIVE_STEPS,
  RCF_CONCEPTS,
  RCF_ONE_LINER,
  RCF_TRADEMARK,
} from '@/lib/resonanceCore';
import { mockDocument, mockIndex } from './mockDocument';

const GATED_LESSONS = new Set([
  'dii-protocol',
  'decision-alignment-score',
  'identity-alignment-loop',
]);
const CATEGORY = 'The Resonance Core Framework';

const beyondTheBook =
  RCF_OFFERINGS.find((group) => group.group === 'Beyond the book')?.items ?? [];
const offering = (name: string) =>
  beyondTheBook.find((item) => item.name === name)?.body ?? '';

export const CMS_MOCK_INDEX = mockIndex('cms', [
  mockDocument('cms', {
    type: 'course',
    slug: 'resonance-core-framework-lessons',
    path: '/courses/resonance-core-framework/',
    title: `${RCF_TRADEMARK}: Lessons`,
    excerpt: offering('Individual lessons'),
    body: `${RCF_ONE_LINER} ${offering('Lesson bundles')} ${offering('Membership')}`,
    headings: RCF_CONCEPTS.map((concept) => concept.name),
    category: CATEGORY,
    tags: ['course', 'lessons'],
  }),
  mockDocument('cms', {
    type: 'course',
    slug: 'identity-in-motion',
    path: '/courses/identity-in-motion/',
    title: 'Identity in Motion',
    excerpt: 'A guided, individualized 4-week program to stop starting over.',
    body: 'A guided, individualized 4-week program to stop starting over. It begins after the book’s release.',
    category: CATEGORY,
    tags: ['course', 'program'],
  }),
  ...RCF_CONCEPTS.map((concept) =>
    mockDocument('cms', {
      type: 'lesson',
      slug: concept.id,
      path: `/lessons/${concept.id}/`,
      title: concept.name,
      excerpt: concept.summary,
      body: concept.body,
      category: CATEGORY,
      tags: ['lesson'],
      audience: GATED_LESSONS.has(concept.id) ? 'members' : 'public',
    })
  ),
  mockDocument('cms', {
    type: 'guide',
    slug: 'drive-model',
    path: '/guides/drive-model/',
    title: 'The DRIVE Model',
    excerpt:
      RCF_CONCEPTS.find((concept) => concept.id === 'drive-system')?.summary ??
      'The DRIVE Model',
    body: DRIVE_STEPS.map(
      (step) => `${step.step}: ${step.title}. ${step.body}`
    ).join(' '),
    headings: DRIVE_STEPS.map((step) => step.step),
    category: CATEGORY,
    tags: ['guide', 'DRIVE'],
  }),
]);
