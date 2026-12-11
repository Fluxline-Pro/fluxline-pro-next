/**
 * Builds a MOCK sibling-site search document.
 *
 * The four sibling sites (store, cms, TerenceWaters.com,
 * TheResonantIdentity.com) don't publish search indexes yet, so dev and test
 * builds use fixture indexes in the same contract. Copy comes from text
 * already in this repo wherever it exists. Every record is flagged
 * `mock: true`, and the contract validator rejects them in PROD builds.
 *
 * Build time only (computes content hashes with node:crypto).
 */
import { computeContentHash } from '../contract/contentHash';
import {
  SEARCH_BODY_MAX,
  SEARCH_CONTRACT_VERSION,
  SEARCH_EXCERPT_MAX,
  type SearchAudience,
  type SearchDocument,
  type SearchIndexFile,
  type SearchSite,
  type SearchSourceSystem,
} from '../contract/types';
import { markdownToText, truncateText } from '../markdownToText';

/** The source system each sibling site's real index will report. */
const SOURCE_SYSTEM: Record<
  Exclude<SearchSite, 'fluxline'>,
  SearchSourceSystem
> = {
  store: 'catalog',
  cms: 'sanity',
  terencewaters: 'markdown',
  tri: 'markdown',
};

export interface MockDocumentInput {
  type: string;
  slug: string;
  path: string;
  title: string;
  excerpt: string;
  body?: string;
  headings?: string[];
  tags?: string[];
  category?: string;
  /** Members-only content carries metadata only: its body is dropped. */
  audience?: SearchAudience;
}

export function mockDocument(
  site: Exclude<SearchSite, 'fluxline'>,
  input: MockDocumentInput
): SearchDocument {
  const audience = input.audience ?? 'public';
  const fullBody = markdownToText(input.body ?? '');
  const doc: SearchDocument = {
    id: `${site}:${input.type}:${input.slug}`,
    site,
    type: input.type,
    title: input.title,
    path: input.path,
    excerpt: truncateText(
      markdownToText(input.excerpt),
      SEARCH_EXCERPT_MAX,
      true
    ),
    headings: input.headings ?? [],
    body: audience === 'members' ? '' : truncateText(fullBody, SEARCH_BODY_MAX),
    tags: input.tags ?? [],
    audience,
    source: { system: SOURCE_SYSTEM[site], ref: `mock:${input.slug}` },
    contentHash: computeContentHash(
      [input.title, input.excerpt, input.body ?? ''].join('\n')
    ),
    mock: true,
  };
  if (input.category) doc.category = input.category;
  return doc;
}

/** Wraps mock documents as a sibling site's index file (a test build's output). */
export function mockIndex(
  site: Exclude<SearchSite, 'fluxline'>,
  documents: SearchDocument[]
): SearchIndexFile {
  return {
    contractVersion: SEARCH_CONTRACT_VERSION,
    site,
    environment: 'test',
    generatedAt: '2026-12-01T00:00:00.000Z',
    documents,
  };
}
