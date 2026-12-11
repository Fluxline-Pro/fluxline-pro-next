/**
 * Types used by the search engine and UI. Documents follow the ecosystem
 * search contract (v2): see ./contract/types.ts and docs/search/CONTRACT.md.
 */
import type {
  SearchDocument,
  SearchEnvironment,
  SearchSite,
} from './contract/types';

export type {
  SearchAudience,
  SearchDocument,
  SearchEnvironment,
  SearchIndexFile,
  SearchSite,
} from './contract/types';

/**
 * The merged index the /search/ page loads: fluxline.pro's documents plus,
 * in dev and test builds, the sibling-site fixtures. Every source file is
 * validated against the contract before it is merged.
 */
export interface SearchMergedIndex {
  contractVersion: 2;
  environment: SearchEnvironment;
  generatedAt: string;
  /** Sites whose documents are included. */
  sites: SearchSite[];
  documents: SearchDocument[];
}
