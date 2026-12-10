import { createClient, type SanityClient } from '@sanity/client';

/**
 * Read-only Sanity client for the build.
 *
 * These variables are read at build time on the server only. They are
 * deliberately NOT NEXT_PUBLIC_*: the optional read token must never reach the
 * browser or `out/`.
 */
export interface SanityConfig {
  projectId: string;
  dataset: string;
  apiVersion: string;
  token?: string;
}

export function readSanityConfig(
  env: NodeJS.ProcessEnv = process.env
): SanityConfig | null {
  const projectId = env.SANITY_PROJECT_ID?.trim();
  if (!projectId) return null;
  return {
    projectId,
    dataset: env.SANITY_DATASET?.trim() || 'production',
    apiVersion: env.SANITY_API_VERSION?.trim() || '2024-01-01',
    token: env.SANITY_READ_TOKEN?.trim() || undefined,
  };
}

export function createSanityClient(config: SanityConfig): SanityClient {
  return createClient({
    projectId: config.projectId,
    dataset: config.dataset,
    apiVersion: config.apiVersion,
    token: config.token,
    // Builds want fresh content, and the CDN does not serve token requests.
    useCdn: false,
    perspective: 'published',
  });
}
