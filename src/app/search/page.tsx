import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SearchPageClient from './SearchPageClient';
import { SEARCH_COPY } from '@/lib/search/copy';
import { isSearchEnabled } from '@/lib/search/flags';

/**
 * /search/ — ecosystem search results.
 *
 * Static shell + client-side search over `/search/ecosystem-index.json`.
 * Results pages are not indexed by search engines (noindex, follow) and the
 * route is not in the sitemap; the header search icon is its only entry
 * point. In an environment where search is off, the route renders as not found.
 */
export const metadata: Metadata = {
  title: SEARCH_COPY.title,
  description: SEARCH_COPY.subhead,
  robots: { index: false, follow: true },
  alternates: { canonical: '/search' },
};

export default function SearchPage() {
  if (!isSearchEnabled()) notFound();
  return <SearchPageClient />;
}
