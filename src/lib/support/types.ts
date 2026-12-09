/**
 * Shapes for the public Support Center (fluxline.pro/support).
 *
 * The content comes from the `supportArticle` / `supportCategory` Sanity types
 * (fluxline-pro-cms). Only `audience == "external"` articles are ever loaded
 * here: this site is a static export, so anything loaded ends up public.
 */

export type Audience = 'external' | 'internal';

/** A Portable Text block as Sanity returns it (flat; lists are not nested). */
export interface PortableBlock {
  _type: string;
  _key?: string;
  [field: string]: unknown;
}

export interface SupportCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** A Lucide icon name from the supported set (see CategoryIcon). */
  icon: string;
  order: number;
  /** Public articles in this category, counted locally from loaded articles. */
  articleCount: number;
}

export interface SupportArticleSummary {
  id: string;
  title: string;
  slug: string;
  summary: string;
  categorySlug: string;
  categoryName: string;
  /** Authored "last updated" date, YYYY-MM-DD. Not Sanity's _updatedAt. */
  updatedAt: string;
  featuredOrder: number | null;
  popularity: number | null;
  href: string;
}

export interface SupportArticle extends SupportArticleSummary {
  body: PortableBlock[];
  readMinutes: number;
  related: SupportArticleSummary[];
}

export interface SupportData {
  categories: SupportCategory[];
  articles: SupportArticle[];
}

/** One entry of /support/search-index.json. */
export interface SearchEntry {
  id: string;
  title: string;
  summary: string;
  categoryName: string;
  href: string;
  /** Plain text of the body, lower-cased by the matcher, never rendered. */
  text: string;
}
