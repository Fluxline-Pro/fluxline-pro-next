/**
 * Builds the search indexes at build time.
 *
 * - {@link buildFluxlineIndex}: fluxline.pro's own documents as a contract v2
 *   `search-index.json` (served at `/search-index.json`).
 * - {@link buildMergedIndex}: what the /search/ page loads: fluxline.pro plus
 *   the sibling sites' published indexes (fetched at build time in test
 *   builds; sample fixtures in local dev builds only).
 *
 * Server/build time only: the content loaders read the file system and
 * Support articles come from Sanity (or fixtures). Content comes from the
 * same loaders and slug lists the routes' `generateStaticParams` use, so the
 * index only holds what the site actually publishes.
 *
 * Every file is checked with the contract validator, so invalid data
 * (duplicate ids, bad paths, mocks in PROD) fails the build.
 */
import fs from 'fs';
import path from 'path';

import { getEnvironment, type Environment } from '@/lib/environment';
import {
  getAllBlogPostSlugs,
  getBlogPostBySlug,
} from '@/app/blog/lib/blogLoader';
import {
  getAllPortfolioSlugs,
  getPortfolioBySlug,
} from '@/app/portfolio/lib/portfolioLoader';
import {
  getAllCaseStudySlugs,
  getCaseStudyById,
} from '@/app/case-studies/lib/caseStudyLoader';
import {
  getAllPressReleaseIds,
  getPressReleaseById,
} from '@/app/press-release/lib/pressReleaseLoader';
import { getAllBookSlugs, getBookBySlug } from '@/app/books/lib/bookLoader';
import { loadSupportData, shouldUseFixtures } from '@/lib/support/data';
import { headingsOf, plainText } from '@/lib/support/content';

import { computeContentHash } from './contract/contentHash';
import {
  SEARCH_BODY_MAX,
  SEARCH_CONTRACT_VERSION,
  SEARCH_EXCERPT_MAX,
  type SearchDocument,
  type SearchIndexFile,
  type SearchSource,
} from './contract/types';
import {
  assertValidSearchIndexFile,
  validateSearchIndexFile,
} from './contract/validate';
import { isSearchEnabled } from './flags';
import {
  extractHeadings,
  markdownToText,
  truncateText,
} from './markdownToText';
import { MOCK_SIBLING_INDEXES } from './mocks';
import { getPageEntries } from './pageRegistry';
import { loadSiblingIndexes } from './siblingIndexes';
import type { SearchMergedIndex } from './types';

/** Raw fields for one fluxline.pro document, before normalization. */
export interface RawDocument {
  type: string;
  slug: string;
  path: string;
  title: string;
  /** Markdown/HTML allowed. */
  excerpt: string;
  /** Markdown/HTML allowed. Full text; capped here. */
  body: string;
  headings?: string[];
  tags?: string[];
  category?: string;
  publishedAt?: Date | string;
  updatedAt?: Date | string;
  source: SearchSource;
  mock?: true;
}

/** Case-insensitive de-duplication that keeps the first spelling. */
function uniqueStrings(values: Array<string | undefined | null>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const trimmed = value?.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}

/** `YYYY-MM-DD` for a date or date string, or undefined when unparseable. */
function isoDate(value: Date | string | undefined): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value))
    return value;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? undefined
    : date.toISOString().slice(0, 10);
}

/** Normalizes raw fields into a contract-compliant fluxline.pro document. */
export function toSearchDocument(raw: RawDocument): SearchDocument {
  const doc: SearchDocument = {
    id: `fluxline:${raw.type}:${raw.slug}`,
    site: 'fluxline',
    type: raw.type,
    title: raw.title.replace(/\s+/g, ' ').trim(),
    path: raw.path,
    excerpt: truncateText(
      markdownToText(raw.excerpt),
      SEARCH_EXCERPT_MAX,
      true
    ),
    headings: uniqueStrings(raw.headings ?? []),
    body: truncateText(markdownToText(raw.body), SEARCH_BODY_MAX),
    tags: uniqueStrings(raw.tags ?? []),
    audience: 'public',
    source: raw.source,
    // The full, uncapped source fields: changes whenever the content does.
    contentHash: computeContentHash(
      [
        raw.title,
        raw.excerpt,
        raw.body,
        ...(raw.headings ?? []),
        ...(raw.tags ?? []),
      ].join('\n')
    ),
  };
  if (raw.category?.trim()) doc.category = raw.category.trim();
  const published = isoDate(raw.publishedAt);
  if (published) doc.publishedAt = published;
  const updated = isoDate(raw.updatedAt);
  if (updated) doc.updatedAt = updated;
  if (raw.mock) doc.mock = true;
  return doc;
}

/** Repo-relative path of a content item's Markdown file (`public/<section>/posts/<slug>/markdown/*.md`). */
function markdownRef(section: string, slug: string): string {
  const dir = path.join('public', section, 'posts', slug, 'markdown');
  try {
    const file = fs
      .readdirSync(path.join(process.cwd(), dir))
      .find((name) => name.endsWith('.md'));
    if (file) return `${dir}/${file}`.replace(/\\/g, '/');
  } catch {
    // Fall through to the folder.
  }
  return dir.replace(/\\/g, '/');
}

const markdownSource = (section: string, slug: string): SearchSource => ({
  system: 'markdown',
  ref: markdownRef(section, slug),
});

/** Blog posts, portfolio, case studies, press releases and books. */
export function getMarkdownDocuments(): SearchDocument[] {
  const raws: RawDocument[] = [];

  for (const slug of getAllBlogPostSlugs()) {
    const post = getBlogPostBySlug(slug);
    if (!post) continue;
    raws.push({
      type: 'blog-post',
      slug,
      path: `/blog/${slug}/`,
      title: post.title,
      excerpt: post.excerpt,
      body: post.content,
      headings: extractHeadings(post.content),
      tags: post.tags,
      category: post.category,
      publishedAt: post.publishedDate,
      source: markdownSource('blog', slug),
    });
  }

  for (const slug of getAllPortfolioSlugs()) {
    const project = getPortfolioBySlug(slug);
    if (!project) continue;
    raws.push({
      type: 'portfolio',
      slug,
      path: `/portfolio/${slug}/`,
      title: project.title,
      excerpt: project.shortDescription,
      body: [project.longDescription ?? '', project.content].join('\n\n'),
      headings: extractHeadings(project.content),
      tags: [...project.tags, ...project.technologies],
      category: project.category,
      publishedAt: project.publishedDate,
      source: markdownSource('portfolio', slug),
    });
  }

  for (const id of getAllCaseStudySlugs()) {
    const study = getCaseStudyById(id);
    if (!study) continue;
    const content =
      study.content ??
      [study.challenge, study.solution, study.results].join('\n\n');
    raws.push({
      type: 'case-study',
      slug: id,
      path: `/case-studies/${id}/`,
      title: study.title,
      excerpt: study.description,
      body: content,
      headings: extractHeadings(content),
      tags: [...study.services, ...study.technologies, study.client],
      category: study.industry,
      publishedAt: study.publishedDate,
      source: markdownSource('case-studies', id),
    });
  }

  for (const id of getAllPressReleaseIds()) {
    const release = getPressReleaseById(id);
    if (!release) continue;
    raws.push({
      type: 'press-release',
      slug: id,
      path: `/press-release/${id}/`,
      title: release.title,
      excerpt: release.description || release.subtitle || '',
      body: [release.subtitle ?? '', release.content].join('\n\n'),
      headings: extractHeadings(release.content),
      tags: release.tags,
      category: release.category,
      publishedAt: release.publishedDate,
      source: markdownSource('press-release', id),
    });
  }

  for (const slug of getAllBookSlugs()) {
    const book = getBookBySlug(slug);
    if (!book) continue;
    raws.push({
      type: 'book',
      slug,
      path: `/books/${slug}/`,
      title: book.subtitle ? `${book.title}: ${book.subtitle}` : book.title,
      excerpt: book.excerpt || book.description,
      body: [book.description, book.content].join('\n\n'),
      headings: extractHeadings(book.content),
      tags: book.tags,
      category: book.category,
      publishedAt: book.publishedDate,
      source: markdownSource('books', slug),
    });
  }

  return raws.map(toSearchDocument);
}

/** fluxline.pro site pages (metadata and the copy constants the pages render). */
export function getPageDocuments(): SearchDocument[] {
  return getPageEntries().map((entry) =>
    toSearchDocument({
      type: 'page',
      slug: entry.slug,
      path: entry.path,
      title: entry.title,
      excerpt: entry.excerpt,
      body: entry.body,
      headings: entry.headings,
      tags: entry.tags,
      category: entry.category,
      publishedAt: entry.publishedDate,
      source: {
        system: 'markdown',
        ref: `src/lib/search/pageRegistry.ts#${entry.slug}`,
      },
    })
  );
}

/**
 * Public Support Center articles (the same list `/support` publishes). When
 * the build uses the sample articles, they are flagged as mock data.
 */
export async function getSupportDocuments(): Promise<SearchDocument[]> {
  const { articles } = await loadSupportData();
  const mock = shouldUseFixtures() ? (true as const) : undefined;
  return articles.map((article) =>
    toSearchDocument({
      type: 'support-article',
      slug: article.slug,
      path: article.href,
      title: article.title,
      excerpt: article.summary,
      body: plainText(article.body),
      headings: headingsOf(article.body).map((heading) => heading.text),
      category: article.categoryName,
      updatedAt: article.updatedAt,
      source: { system: 'sanity', ref: article.id },
      mock,
    })
  );
}

/** Every fluxline.pro document (pages, Markdown content, Support articles). */
export async function buildFluxlineDocuments(): Promise<SearchDocument[]> {
  return [
    ...getPageDocuments(),
    ...getMarkdownDocuments(),
    ...(await getSupportDocuments()),
  ];
}

export interface BuildSearchOptions {
  now?: Date;
  environment?: Environment;
}

export interface BuildMergedIndexOptions extends BuildSearchOptions {
  /**
   * Sibling-site files to merge in place of the default source (sample
   * fixtures in dev builds, fetched files in test and PROD builds). Used by tests.
   */
  siblingIndexes?: SearchIndexFile[];
  /** Warning sink for left-out sites; defaults to `console.warn`. */
  warn?: (message: string) => void;
}

/**
 * fluxline.pro's own `search-index.json` (contract v2). Empty only in an
 * environment where the search feature flag is off.
 */
export async function buildFluxlineIndex({
  now = new Date(),
  environment = getEnvironment(),
}: BuildSearchOptions = {}): Promise<SearchIndexFile> {
  const file: SearchIndexFile = {
    contractVersion: SEARCH_CONTRACT_VERSION,
    site: 'fluxline',
    environment,
    generatedAt: now.toISOString(),
    documents: isSearchEnabled(environment)
      ? await buildFluxlineDocuments()
      : [],
  };
  assertValidSearchIndexFile(file, { targetEnvironment: environment });
  return file;
}

/**
 * The index the /search/ page loads: fluxline.pro's file plus the sibling
 * sites' files. Test builds fetch the siblings' published
 * `/search-index.json` (PROD builds fetch the PROD files, and never use sample
 * fixtures); dev builds use the sample fixtures; an environment where the
 * search feature flag is off is empty. A sibling file that is missing,
 * invalid or collides with an id already merged is left out with a warning;
 * fluxline.pro's own file is validated strictly and fails the build.
 */
export async function buildMergedIndex({
  now = new Date(),
  environment = getEnvironment(),
  siblingIndexes,
  warn = console.warn,
}: BuildMergedIndexOptions = {}): Promise<SearchMergedIndex> {
  const merged: SearchMergedIndex = {
    contractVersion: SEARCH_CONTRACT_VERSION,
    environment,
    generatedAt: now.toISOString(),
    sites: [],
    documents: [],
  };
  if (!isSearchEnabled(environment)) return merged;

  // Start the sibling fetches first so they overlap with building our own file
  // (the route has a 60 s static generation limit).
  const siblingsPending = siblingIndexes
    ? Promise.resolve(siblingIndexes)
    : environment === 'dev'
      ? Promise.resolve(MOCK_SIBLING_INDEXES)
      : loadSiblingIndexes(environment, { warn }).then((r) => r.files);
  const own = await buildFluxlineIndex({ now, environment });
  const siblings = await siblingsPending;

  const seen = new Set<string>();
  const add = (file: SearchIndexFile) => {
    merged.sites.push(file.site);
    for (const doc of file.documents) {
      seen.add(doc.id);
      merged.documents.push(doc);
    }
  };

  assertValidSearchIndexFile(own, { targetEnvironment: environment });
  add(own);

  for (const file of siblings) {
    const { valid } = validateSearchIndexFile(file, {
      targetEnvironment: environment,
    });
    const clash = valid
      ? file.documents.find((doc) => seen.has(doc.id))
      : undefined;
    if (!valid || clash) {
      warn(
        `[search] ${file.site}: left out of the merged index. ${
          !valid ? 'Invalid file.' : `Duplicate id "${clash?.id}" across sites.`
        }`
      );
      continue;
    }
    add(file);
  }
  return merged;
}
