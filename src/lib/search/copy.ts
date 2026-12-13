/**
 * Every user-facing string of the ecosystem search, in one place. Copy edits
 * are a change to this file only.
 */
import type { SearchSite } from './types';

export const SEARCH_COPY = {
  kicker: 'Fluxline Ecosystem',
  title: 'Search',
  subhead:
    'Search across Fluxline.pro, store.fluxline.pro, cms.fluxline.pro, TerenceWaters.com, and TheResonantIdentity.com.',

  fieldLabel: 'Search the Fluxline ecosystem',
  placeholder: 'Search…',
  submitLabel: 'Search',
  clearLabel: 'Clear search',
  /** Accessible name of the header search icon. */
  openLabel: 'Search',

  /** Shown when /search/ is opened directly with no query. */
  directPrompt: 'Type a word or phrase to search.',
  loading: 'Loading search…',
  loadError: 'Search is unavailable right now. Please try again later.',
  /** Shown on /search/ when JavaScript is off: search runs in the browser. */
  needsJavaScript:
    'Search needs JavaScript. Turn it on in your browser to search.',
  noResultsTitle: (query: string) => `No results for “${query}”.`,
  noResultsHint: 'Try fewer or different words.',
  resultCount: (count: number, query: string) =>
    `${count} ${count === 1 ? 'result' : 'results'} for “${query}”`,

  siteFilterLabel: 'Site',
  typeFilterLabel: 'Type',
  allOption: 'All',

  /** Badge on members-only results (`audience: 'members'`). */
  membersLabel: 'Members',

  /** Screen-reader note on links that open another site in a new tab. */
  newTabNote: '(opens in a new tab)',
} as const;

/** Site chip / badge labels. */
export const SITE_LABELS: Record<SearchSite, string> = {
  fluxline: 'Fluxline.pro',
  store: 'store.fluxline.pro',
  cms: 'cms.fluxline.pro',
  terencewaters: 'TerenceWaters.com',
  tri: 'TheResonantIdentity.com',
};

/** Type filter chip labels (plural), keyed by contract type. */
export const TYPE_FILTER_LABELS: Record<string, string> = {
  page: 'Pages',
  'blog-post': 'Blog',
  portfolio: 'Portfolio',
  'case-study': 'Case Studies',
  'press-release': 'Press Releases',
  book: 'Books',
  'support-article': 'Support',
  product: 'Products',
  course: 'Courses',
  lesson: 'Lessons',
  guide: 'Guides',
};

/** Type tag on a single result (singular), keyed by contract type. */
export const TYPE_LABELS: Record<string, string> = {
  page: 'Page',
  'blog-post': 'Blog Post',
  portfolio: 'Portfolio',
  'case-study': 'Case Study',
  'press-release': 'Press Release',
  book: 'Book',
  'support-article': 'Support Article',
  product: 'Product',
  course: 'Course',
  lesson: 'Lesson',
  guide: 'Guide',
};

/**
 * Readable label for a type with no entry above (the contract keeps types
 * open): `video-series` becomes `Video Series`.
 */
function fallbackTypeLabel(type: string): string {
  return type
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function typeLabel(type: string): string {
  return Object.hasOwn(TYPE_LABELS, type)
    ? TYPE_LABELS[type]
    : fallbackTypeLabel(type);
}

export function typeFilterLabel(type: string): string {
  return Object.hasOwn(TYPE_FILTER_LABELS, type)
    ? TYPE_FILTER_LABELS[type]
    : fallbackTypeLabel(type);
}
