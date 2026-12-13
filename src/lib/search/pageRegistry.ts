/**
 * Fluxline.pro site pages for the search index.
 *
 * Every entry REFERENCES copy that already exists — page `metadata` exports
 * and the content constants the pages render. Nothing here writes or
 * rewrites copy, so the index can never drift from the site.
 *
 * Included: services + FAQs, the Resonance Core Framework page (plus one
 * anchored entry per named concept), scrolls, cue cards, /legal/* (policies
 * and glossary) and /books. Pages whose copy lives inline in JSX (`/`,
 * `/contact`, `/content`) are indexed by their `metadata` only.
 * Excluded by design: the legal archive, /unsubscribe and /_testimonials.
 */
import type { Metadata } from 'next';

import { extractHeadings } from './markdownToText';

import { metadata as homeMeta } from '@/app/page';
import { metadata as contactMeta } from '@/app/contact/layout';
import { metadata as contentMeta } from '@/app/content/page';
import { metadata as servicesMeta } from '@/app/services/page';
import { metadata as scrollsMeta } from '@/app/services/scrolls/layout';
import { metadata as rcfMeta } from '@/app/resonance-core-framework/page';
import { metadata as cueCardsMeta } from '@/app/cue-cards/layout';
import { metadata as booksMeta } from '@/app/books/page';
import { metadata as legalMeta } from '@/app/legal/page';
import { metadata as termsMeta } from '@/app/legal/terms/page';
import { metadata as privacyMeta } from '@/app/legal/privacy-policy/page';
import { metadata as preorderMeta } from '@/app/legal/preorder-terms/page';
import { metadata as raiMeta } from '@/app/legal/responsible-ai-usage/page';
import { metadata as charterMeta } from '@/app/legal/stewardship-charter/page';
import { metadata as waiverMeta } from '@/app/legal/personal-training-waiver/page';
import { metadata as conversionMeta } from '@/app/legal/articles-of-conversion/page';
import { metadata as glossaryMeta } from '@/app/legal/glossary/page';
import { metadata as rcfGlossaryMeta } from '@/app/resonance-core-framework/glossary/page';
import { metadata as technicalMeta } from '@/app/legal/glossary/technical-terms/page';

import { SERVICE_CATEGORIES, SERVICES_SUMMARY } from '@/app/services/constants';
import { getAllScrolls } from '@/app/services/scrolls/scrollsData';
import { getAllCueCards } from '@/app/cue-cards/cueCardsData';
import {
  RCF_ONE_LINER,
  RCF_CANONICAL_PARAGRAPH,
  RCF_EXPLAINER,
  RCF_RINGS,
  DRIVE_STEPS,
  RCF_ASSUMPTIONS,
  RCF_CONCEPTS,
  RCF_FAQ,
  rcfFaqAnswerText,
} from '@/lib/resonanceCore';

import { content as termsContent } from '@/assets/legal/terms-of-use';
import { content as privacyContent } from '@/assets/legal/privacy-policy';
import { content as preorderContent } from '@/assets/legal/preorder-terms';
import { content as raiContent } from '@/assets/legal/responsible-ai-usage';
import { content as charterContent } from '@/assets/legal/stewardship-charter';
import { content as waiverContent } from '@/assets/legal/personal-training-waiver';
import { rcfGlossaryMarkdown } from '@/assets/rcf/glossary-part-1';
import { content as technicalContent } from '@/assets/legal/glossary-technical-terms';

/**
 * A page entry before the index builder normalizes it (truncation, id
 * prefixing, validation). `body` may be Markdown or HTML.
 */
export interface PageEntry {
  /** Lowercase, hyphenated; becomes `fluxline:page:<slug>`. */
  slug: string;
  path: string;
  title: string;
  excerpt: string;
  body: string;
  headings: string[];
  tags: string[];
  category: string;
  publishedDate?: string;
}

/**
 * Trailing brand suffix some `title.absolute` values carry (" | Fluxline
 * Resonance Group"). Other pages get the suffix from the layout's title
 * template, so stripping it keeps every result title consistent.
 */
const BRAND_SUFFIX =
  /\s+[|–—-]\s+Fluxline(?:\s+Resonance\s+Group)?(?:\.pro)?\s*$/i;

/** Page title from Next `metadata` (plain string or `{ absolute | default }`). */
export function metaTitle(meta: Metadata): string {
  const { title } = meta;
  let text = '';
  if (typeof title === 'string') text = title;
  else if (title && 'absolute' in title && title.absolute)
    text = title.absolute;
  else if (title && 'default' in title && title.default) text = title.default;
  return text.replace(BRAND_SUFFIX, '').trim();
}

export function metaDescription(meta: Metadata): string {
  return meta.description ?? '';
}

function metaKeywords(meta: Metadata): string[] {
  const { keywords } = meta;
  if (!keywords) return [];
  const list = Array.isArray(keywords) ? keywords : keywords.split(',');
  return list.map((k) => k.trim()).filter(Boolean);
}

/** An entry built from a page's `metadata` alone. */
function metadataEntry(
  slug: string,
  path: string,
  meta: Metadata,
  category: string,
  body = ''
): PageEntry {
  return {
    slug,
    path,
    title: metaTitle(meta),
    excerpt: metaDescription(meta),
    body,
    headings: [],
    tags: metaKeywords(meta),
    category,
  };
}

/** An entry for a page that renders a Markdown document from src/assets/legal. */
function markdownEntry(
  slug: string,
  path: string,
  meta: Metadata,
  markdown: string,
  category: string
): PageEntry {
  return {
    ...metadataEntry(slug, path, meta, category, markdown),
    headings: extractHeadings(markdown),
  };
}

const toIsoDate = (date: Date): string | undefined =>
  Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);

/** Strips a leading `/`, trailing `/`, and maps the rest to a slug. */
const pathSlug = (path: string): string =>
  path.replace(/^\/|\/$/g, '').replace(/[/#]+/g, '-') || 'home';

function servicePages(): PageEntry[] {
  return SERVICE_CATEGORIES.map((service) => {
    const faqs = service.faqs ?? [];
    const path = `${service.path.replace(/\/$/, '')}/`;
    return {
      slug: pathSlug(path),
      path,
      title: service.title,
      excerpt: service.description,
      body: [
        service.summary,
        ...faqs.map((faq) => `${faq.question} ${faq.answer}`),
      ].join('\n\n'),
      headings: faqs.map((faq) => faq.question),
      tags: [],
      category: 'Services',
    };
  });
}

function resonanceCoreFrameworkPages(): PageEntry[] {
  const path = '/resonance-core-framework/';
  const framework: PageEntry = {
    ...metadataEntry(pathSlug(path), path, rcfMeta, 'Framework'),
    body: [
      RCF_ONE_LINER,
      RCF_CANONICAL_PARAGRAPH,
      ...RCF_EXPLAINER.map((e) => `${e.heading}. ${e.body}`),
      ...RCF_RINGS.map((r) => `${r.title}. ${r.body}`),
      ...DRIVE_STEPS.map((d) => `${d.step}: ${d.title}. ${d.body}`),
      ...RCF_ASSUMPTIONS.map((a) => `${a.heading} ${a.body}`),
      ...RCF_FAQ.map((f) => `${f.question} ${rcfFaqAnswerText(f)}`),
    ].join('\n\n'),
    headings: [
      ...RCF_EXPLAINER.map((e) => e.heading),
      ...RCF_CONCEPTS.map((c) => c.name),
      ...RCF_FAQ.map((f) => f.question),
    ],
  };

  // One result per named concept, linking to its anchor on the page.
  const concepts: PageEntry[] = RCF_CONCEPTS.map((concept) => ({
    slug: `resonance-core-framework-${concept.id}`,
    path: `${path}#${concept.id}`,
    title: concept.name,
    excerpt: concept.summary,
    body: concept.body,
    headings: [],
    tags: [],
    category: 'Framework',
  }));

  return [framework, ...concepts];
}

function scrollPages(): PageEntry[] {
  const scrolls = getAllScrolls();
  const listing = metadataEntry(
    'services-scrolls',
    '/services/scrolls/',
    scrollsMeta,
    'Scrolls',
    scrolls.map((s) => `${s.title}. ${s.description}`).join('\n\n')
  );
  const details: PageEntry[] = scrolls.map((scroll) => ({
    slug: `services-scrolls-${scroll.id}`,
    path: `/services/scrolls/${scroll.id}/`,
    title: scroll.title,
    excerpt: scroll.description,
    body: scroll.seoMetadata.description,
    headings: [],
    tags: scroll.tags,
    category: 'Scrolls',
    publishedDate: toIsoDate(scroll.publishedDate),
  }));
  return [listing, ...details];
}

function cueCardsPage(): PageEntry {
  const cards = getAllCueCards();
  return {
    ...metadataEntry(
      'cue-cards',
      '/cue-cards/',
      cueCardsMeta,
      'Cue Cards',
      cards
        .map((c) => `${c.title}. ${c.mantra} ${c.action}. ${c.overlay}`)
        .join('\n\n')
    ),
    headings: cards.map((c) => c.title),
  };
}

function legalPages(): PageEntry[] {
  return [
    metadataEntry('legal', '/legal/', legalMeta, 'Legal'),
    markdownEntry(
      'legal-terms',
      '/legal/terms/',
      termsMeta,
      termsContent,
      'Legal'
    ),
    markdownEntry(
      'legal-privacy-policy',
      '/legal/privacy-policy/',
      privacyMeta,
      privacyContent,
      'Legal'
    ),
    markdownEntry(
      'legal-preorder-terms',
      '/legal/preorder-terms/',
      preorderMeta,
      preorderContent,
      'Legal'
    ),
    markdownEntry(
      'legal-responsible-ai-usage',
      '/legal/responsible-ai-usage/',
      raiMeta,
      raiContent,
      'Legal'
    ),
    markdownEntry(
      'legal-stewardship-charter',
      '/legal/stewardship-charter/',
      charterMeta,
      charterContent,
      'Legal'
    ),
    markdownEntry(
      'legal-personal-training-waiver',
      '/legal/personal-training-waiver/',
      waiverMeta,
      waiverContent,
      'Legal'
    ),
    // Renders PDFs only — metadata is all there is to index.
    metadataEntry(
      'legal-articles-of-conversion',
      '/legal/articles-of-conversion/',
      conversionMeta,
      'Legal'
    ),
    metadataEntry(
      'legal-glossary',
      '/legal/glossary/',
      glossaryMeta,
      'Glossary'
    ),
    markdownEntry(
      'resonance-core-framework-glossary',
      '/resonance-core-framework/glossary/',
      rcfGlossaryMeta,
      rcfGlossaryMarkdown(),
      'Glossary'
    ),
    markdownEntry(
      'legal-glossary-technical-terms',
      '/legal/glossary/technical-terms/',
      technicalMeta,
      technicalContent,
      'Glossary'
    ),
  ];
}

/** Every Fluxline.pro page in the search index. */
export function getPageEntries(): PageEntry[] {
  return [
    // Copy inline in JSX — metadata only.
    metadataEntry('home', '/', homeMeta, 'Home'),
    metadataEntry('contact', '/contact/', contactMeta, 'Contact'),
    metadataEntry('content', '/content/', contentMeta, 'Content'),
    // Services
    metadataEntry(
      'services',
      '/services/',
      servicesMeta,
      'Services',
      SERVICES_SUMMARY
    ),
    ...servicePages(),
    ...scrollPages(),
    // The Resonance Core Framework
    ...resonanceCoreFrameworkPages(),
    cueCardsPage(),
    metadataEntry('books', '/books/', booksMeta, 'Books'),
    ...legalPages(),
  ];
}
