/**
 * Mock sibling-site indexes, merged into the Fluxline.pro index in dev/test
 * builds only. Replace each with the site's
 * real `/search-index.json` when it publishes one.
 */
import type { SearchIndexFile } from '../contract/types';
import { CMS_MOCK_INDEX } from './cms';
import { STORE_MOCK_INDEX } from './store';
import { TERENCEWATERS_MOCK_INDEX } from './terencewaters';
import { TRI_MOCK_INDEX } from './tri';

export const MOCK_SIBLING_INDEXES: SearchIndexFile[] = [
  STORE_MOCK_INDEX,
  CMS_MOCK_INDEX,
  TERENCEWATERS_MOCK_INDEX,
  TRI_MOCK_INDEX,
];
