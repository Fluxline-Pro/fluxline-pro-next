import { test, expect, type Page } from '@playwright/test';

/**
 * Ecosystem search — end-to-end checks against the built static export.
 * Like smoke.spec.ts, these run on `out/` served by `yarn serve:static`: run
 * `yarn build` first.
 *
 * Search is on in every build (dev, test and PROD). CI builds without
 * NEXT_PUBLIC_ENVIRONMENT, which is PROD, so CI exercises search against the
 * PROD sibling sites' published indexes. If a build ever has search off, the
 * `search on` blocks skip themselves.
 */

const CONSENT = JSON.stringify({
  state: {
    consent: {
      status: 'rejected',
      analytics: false,
      adStorage: false,
      adUserData: false,
      adPersonalization: false,
    },
  },
  version: 0,
});

test.beforeEach(async ({ page, baseURL }) => {
  // A returning visitor (no consent banner over the page), and no third-party
  // requests (fonts, ads), so the checks only depend on the site itself.
  await page.addInitScript((consent) => {
    window.localStorage.setItem('fluxline.consent', consent);
  }, CONSENT);
  await page.route(
    (url) => !url.href.startsWith(baseURL ?? 'http://localhost:3100'),
    (route) => route.abort()
  );
});

interface IndexDocument {
  site: string;
  path: string;
  mock?: boolean;
}

/** Whether this build has search on: the merged index has documents. */
async function searchEnabled(
  request: import('@playwright/test').APIRequestContext
): Promise<boolean> {
  const response = await request.get('/search/ecosystem-index.json');
  if (!response.ok()) return false;
  const index = (await response.json()) as { documents: IndexDocument[] };
  return index.documents.length > 0;
}

// Only reachable in a build where the search flag is off (none today; kept so
// switching search off in an environment is still covered).
test.describe('search off (flag off in this build)', () => {
  test.beforeEach(async ({ request }) => {
    test.skip(await searchEnabled(request), 'search is on in this build');
  });

  test('no header search icon, and both index files are empty', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    await expect(
      page.locator('header button[aria-label="Search"]')
    ).toHaveCount(0);
    for (const url of ['/search-index.json', '/search/ecosystem-index.json']) {
      const index = await (await request.get(url)).json();
      expect(index.documents).toEqual([]);
    }
  });

  test('/search/ is not a search page', async ({ page }) => {
    await page.goto('/search/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Search' })
    ).toHaveCount(0);
    await expect(page.getByRole('searchbox')).toHaveCount(0);
  });
});

/** Result cards on /search/. */
const results = (page: Page) =>
  page.locator('ol > li').filter({ has: page.locator('h2') });

async function openHeaderSearch(page: Page) {
  await page.locator('header button[aria-label="Search"]').click();
  const box = page.locator('header input[type="search"]');
  await expect(box).toBeFocused();
  return box;
}

test.describe('search page', () => {
  test.beforeEach(async ({ request }) => {
    test.skip(!(await searchEnabled(request)), 'search is off in this build');
  });

  test('opened directly, shows just the search bar and a prompt', async ({
    page,
  }) => {
    const response = await page.goto('/search/');
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Search' })
    ).toBeVisible();
    // The header panel is closed, so the page's field is the only search box.
    await expect(page.getByRole('searchbox')).toBeVisible();
    await expect(
      page.getByText('Type a word or phrase to search.')
    ).toBeVisible();
  });

  test('is not indexed by search engines and not in the sitemap', async ({
    page,
    request,
  }) => {
    await page.goto('/search/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/
    );
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).not.toContain('/search');
  });

  test('typing shows ranked results and keeps the query in the URL', async ({
    page,
  }) => {
    await page.goto('/search/');
    await page.getByRole('searchbox').fill('window of choice');
    await expect(page).toHaveURL(/\/search\/\?q=window\+of\+choice$/);
    // Other sites' live results can rank first, so check that the Fluxline.pro
    // page is among the results and not that it is the first one.
    await expect(
      results(page)
        .filter({ has: page.locator('h2', { hasText: 'Window of Choice' }) })
        .first()
    ).toBeVisible();
  });

  test('type chips filter the results and update the URL', async ({ page }) => {
    await page.goto('/search/?q=drive%20model');
    await expect(results(page).first()).toBeVisible();
    await page
      .getByRole('group', { name: 'Type' })
      .getByRole('button', { name: 'Blog' })
      .click();
    await expect(page).toHaveURL(/type=blog-post/);
    // Every remaining result is a blog post.
    const total = await results(page).count();
    expect(total).toBeGreaterThan(0);
    await expect(results(page).filter({ hasText: 'Blog Post' })).toHaveCount(
      total
    );
  });

  test('Fluxline.pro results open in the same tab', async ({ page }) => {
    await page.goto('/search/?q=resonance');
    await expect(results(page).first()).toBeVisible();
    const internal = page.locator('ol > li h2 a[href^="/"]');
    expect(await internal.count()).toBeGreaterThan(0);
    for (const link of await internal.all()) {
      await expect(link).not.toHaveAttribute('target', /.+/);
      expect(await link.getAttribute('href')).toMatch(/\/(#[a-z0-9-]+)?$/);
    }
  });

  test('other sites open in a new tab, safely', async ({ page, request }) => {
    const index = await (
      await request.get('/search/ecosystem-index.json')
    ).json();
    // Sibling sites are merged in at build time, so only when they publish.
    test.skip(
      !index.documents.some((doc: IndexDocument) => doc.site !== 'fluxline'),
      'no sibling-site index was available at build time'
    );

    await page.goto('/search/?q=resonance%20core%20framework');
    await expect(results(page).first()).toBeVisible();
    const external = page.locator('ol > li h2 a[target="_blank"]');
    expect(await external.count()).toBeGreaterThan(0);
    for (const link of await external.all()) {
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(await link.getAttribute('href')).toMatch(/^https:\/\//);
      await expect(link).toContainText('(opens in a new tab)');
    }
  });

  test('every Fluxline.pro result path is a page in the export', async ({
    request,
  }) => {
    const index = await (await request.get('/search-index.json')).json();
    const paths = new Set<string>(
      index.documents.map((doc: IndexDocument) => doc.path.split('#')[0])
    );
    expect(paths.size).toBeGreaterThan(0);
    const missing: string[] = [];
    for (const path of paths) {
      const response = await request.get(path, { maxRedirects: 0 });
      if (response.status() !== 200)
        missing.push(`${path} (${response.status()})`);
    }
    expect(missing).toEqual([]);
  });

  test('a link to a finished word does not match it as a prefix', async ({
    page,
  }) => {
    await page.goto('/search/?q=somat');
    await expect(
      page.getByRole('heading', { name: 'No results for “somat”.' })
    ).toBeVisible();
  });

  test('the index only loads on the results page', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('index.json')) requests.push(request.url());
    });
    await page.goto('/');
    await page.goto('/blog/');
    await openHeaderSearch(page);
    await page.keyboard.type('drive');
    expect(requests).toHaveLength(0);
  });
});

test.describe('header search', () => {
  test.beforeEach(async ({ request }) => {
    test.skip(!(await searchEnabled(request)), 'search is off in this build');
  });

  test('no page links to /search/: the header icon is the only entry point', async ({
    page,
  }) => {
    for (const path of ['/', '/blog/', '/content/']) {
      await page.goto(path);
      await expect(page.locator('a[href^="/search"]')).toHaveCount(0);
      await expect(
        page.locator('header button[aria-label="Search"]')
      ).toBeVisible();
    }
  });

  test('icon → type → Enter lands on the results', async ({ page }) => {
    await page.goto('/blog/');
    const box = await openHeaderSearch(page);
    await box.fill('window of choice');
    await box.press('Enter');
    await expect(page).toHaveURL(/\/search\/\?q=window\+of\+choice$/);
    await expect(results(page).first()).toBeVisible();
    await expect(page.locator('header input[type="search"]')).toHaveCount(0);
  });

  test('keyboard: Escape closes the panel and returns focus to the icon', async ({
    page,
  }) => {
    await page.goto('/');
    const icon = page.locator('header button[aria-label="Search"]');
    await icon.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('header input[type="search"]')).toBeFocused();
    await expect(icon).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('header input[type="search"]')).toHaveCount(0);
    await expect(icon).toBeFocused();
  });

  test.describe('on a phone', () => {
    test.use({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });

    test('icon → type → Enter lands on the results', async ({ page }) => {
      await page.goto('/');
      const box = await openHeaderSearch(page);
      await box.fill('drive model');
      await box.press('Enter');
      await expect(page).toHaveURL(/\/search\/\?q=drive\+model$/);
      await expect(results(page).first()).toBeVisible();
    });
  });
});
