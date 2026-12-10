jest.mock('@/lib/environment', () => ({ isProduction: () => true }));
jest.mock('@/lib/support/data', () => ({ loadSupportData: jest.fn() }));

import { loadSupportData } from '@/lib/support/data';
import sitemap from './sitemap';

const load = loadSupportData as jest.Mock;
const supportUrls = async () =>
  (await sitemap()).map((e) => e.url).filter((u) => u.includes('/support'));

describe('sitemap support routes', () => {
  it('lists nothing while the help center is empty', async () => {
    load.mockResolvedValue({ categories: [], articles: [] });
    expect(await supportUrls()).toEqual([]);
  });

  it('lists the home, each category and each public article without trailing slashes', async () => {
    load.mockResolvedValue({
      categories: [{ slug: 'account' }],
      articles: [{ href: '/support/account/reset-password/', updatedAt: '2026-10-09' }],
    });
    expect(await supportUrls()).toEqual([
      'https://www.fluxline.pro/support',
      'https://www.fluxline.pro/support/account',
      'https://www.fluxline.pro/support/account/reset-password',
    ]);
  });
});
