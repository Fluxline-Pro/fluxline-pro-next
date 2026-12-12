import { buildFluxlineIndex } from '@/lib/search/buildIndex';

/**
 * fluxline.pro's search index in the ecosystem search contract (v2),
 * written at export time to `out/search-index.json`. Other tools read this
 * file; the /search/ page loads the merged index instead.
 *
 * Contract: docs/search/CONTRACT.md. Empty while search is off (PROD).
 */
export const dynamic = 'force-static';

export async function GET() {
  return Response.json(await buildFluxlineIndex());
}
