import { buildMergedIndex } from '@/lib/search/buildIndex';

/**
 * The index the /search/ page fetches, written at export time to
 * `out/search/ecosystem-index.json`: fluxline.pro's documents plus the
 * sibling sites' published indexes (fetched at build time in test builds;
 * sample fixtures in dev builds). Empty while search is off (PROD).
 */
export const dynamic = 'force-static';

export async function GET() {
  return Response.json(await buildMergedIndex());
}
