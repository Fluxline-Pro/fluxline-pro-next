import { getEnvironment } from '@/lib/environment';
import { readMinutes } from './content';
import { FIXTURE_ARTICLES, FIXTURE_CATEGORIES } from './fixtures';
import { supportArticlesQuery, supportCategoriesQuery } from './queries';
import { createSanityClient, readSanityConfig } from './sanity';
import type {
  PortableBlock,
  SupportArticle,
  SupportArticleSummary,
  SupportCategory,
  SupportData,
} from './types';

export interface RawCategory {
  id: string;
  name?: string;
  slug?: string;
  description?: string;
  icon?: string;
  order?: number;
}

export interface RawArticle {
  id: string;
  audience?: unknown;
  title?: string;
  slug?: string;
  summary?: string;
  updatedAt?: string;
  featuredOrder?: number | null;
  popularity?: number | null;
  categorySlug?: string;
  categoryName?: string;
  related?: ({ id?: string; audience?: unknown } | null)[] | null;
  body?: PortableBlock[] | null;
}

export const RELATED_COUNT = 3;

/**
 * The one gate between Sanity and the static build. The GROQ already filters on
 * audience, and this repeats it: an article that is not explicitly `external`
 * (including a missing or unexpected value) is never public.
 */
export function isPublicArticle(article: { audience?: unknown }): boolean {
  return article.audience === 'external';
}

const hrefFor = (categorySlug: string, slug: string) =>
  `/support/${categorySlug}/${slug}/`;

const newestFirst = (a: SupportArticleSummary, b: SupportArticleSummary) =>
  b.updatedAt.localeCompare(a.updatedAt) || a.title.localeCompare(b.title);

function toSummary(a: RawArticle): SupportArticleSummary {
  return {
    id: a.id,
    title: a.title as string,
    slug: a.slug as string,
    summary: a.summary ?? '',
    categorySlug: a.categorySlug as string,
    categoryName: a.categoryName ?? '',
    updatedAt: a.updatedAt ?? '',
    featuredOrder: typeof a.featuredOrder === 'number' ? a.featuredOrder : null,
    popularity: typeof a.popularity === 'number' ? a.popularity : null,
    href: hrefFor(a.categorySlug as string, a.slug as string),
  };
}

/** Turns raw Sanity rows into the public data the pages use. Pure, so it is testable. */
export function buildSupportData(
  rawCategories: RawCategory[],
  rawArticles: RawArticle[]
): SupportData {
  const validCategories = new Set(
    rawCategories.filter((c) => c.slug && c.name).map((c) => c.slug as string)
  );
  const publicArticles = rawArticles.filter(
    (a) =>
      isPublicArticle(a) &&
      a.title &&
      a.slug &&
      a.categorySlug &&
      validCategories.has(a.categorySlug)
  );
  const summaries = publicArticles.map(toSummary);
  const byId = new Map(summaries.map((s) => [s.id, s]));

  const categories: SupportCategory[] = rawCategories
    .filter((c) => c.slug && c.name)
    .map((c) => ({
      id: c.id,
      name: c.name as string,
      slug: c.slug as string,
      description: c.description ?? '',
      icon: c.icon ?? '',
      order: typeof c.order === 'number' ? c.order : 0,
      articleCount: summaries.filter((s) => s.categorySlug === c.slug).length,
    }))
    .filter((c) => c.articleCount > 0)
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

  const categorySlugs = new Set(categories.map((c) => c.slug));

  const articles: SupportArticle[] = publicArticles
    .filter((a) => categorySlugs.has(a.categorySlug as string))
    .map((raw) => {
      const summary = toSummary(raw);
      const chosen: SupportArticleSummary[] = [];
      for (const ref of raw.related ?? []) {
        const hit = ref?.id ? byId.get(ref.id) : undefined;
        if (hit && hit.id !== summary.id && !chosen.includes(hit)) chosen.push(hit);
      }
      if (chosen.length < RELATED_COUNT) {
        const fill = summaries
          .filter(
            (s) =>
              s.id !== summary.id &&
              s.categorySlug === summary.categorySlug &&
              !chosen.includes(s)
          )
          .sort(newestFirst);
        chosen.push(...fill);
      }
      const body = Array.isArray(raw.body) ? raw.body : [];
      return {
        ...summary,
        body,
        readMinutes: readMinutes(body),
        related: chosen.slice(0, RELATED_COUNT),
      };
    });

  return { categories, articles };
}

/**
 * Fixtures are for local previews and tests only, and never in a production
 * build. Exported so the search index can flag fixture articles as mock data.
 */
export function shouldUseFixtures(): boolean {
  return process.env.SUPPORT_USE_FIXTURES === '1' && getEnvironment() !== 'prod';
}

async function fetchSupportData(): Promise<SupportData> {
  if (shouldUseFixtures()) {
    return buildSupportData(FIXTURE_CATEGORIES, FIXTURE_ARTICLES);
  }

  const config = readSanityConfig();
  if (!config) {
    console.warn(
      '[support] SANITY_PROJECT_ID is not set: building the Support Center with no articles.'
    );
    return { categories: [], articles: [] };
  }

  try {
    const client = createSanityClient(config);
    const [categories, articles] = await Promise.all([
      client.fetch<RawCategory[]>(supportCategoriesQuery),
      client.fetch<RawArticle[]>(supportArticlesQuery),
    ]);
    return buildSupportData(categories ?? [], articles ?? []);
  } catch (error) {
    // Sanity is configured but failed. Fail the build instead of publishing an
    // empty help center over a good one.
    throw new Error(
      `[support] Could not load support articles from Sanity: ${(error as Error).message}`
    );
  }
}

let cached: Promise<SupportData> | null = null;

/** Loads the public support content once per build. */
export function loadSupportData(): Promise<SupportData> {
  cached ??= fetchSupportData();
  return cached;
}

/** Clears the per-build cache. For tests. */
export function resetSupportDataCache(): void {
  cached = null;
}

/**
 * Static export needs at least one param per dynamic route. With no articles
 * published (or Sanity not configured), a single placeholder keeps the build
 * passing; its page 404s and it is never linked or put in the sitemap.
 */
export const EXPORT_PLACEHOLDER = 'placeholder';

export function withExportFallback<T extends Record<string, string>>(
  params: T[],
  placeholder: T
): T[] {
  return params.length > 0 ? params : [placeholder];
}
