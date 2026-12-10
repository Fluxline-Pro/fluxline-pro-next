import { loadSupportData } from '@/lib/support/data';
import { buildSearchIndex } from '@/lib/support/search';

// Required for Next.js static export (output: 'export'): written once at build
// time to out/support/search-index.json. Built from public articles only.
export const dynamic = 'force-static';

export async function GET() {
  const { articles } = await loadSupportData();
  return Response.json(buildSearchIndex(articles));
}
