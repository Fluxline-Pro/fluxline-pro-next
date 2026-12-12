/**
 * Mock sibling-site indexes: contract compliance, members-only records and
 * copy sourced from the repo.
 */
import { RCF_CONCEPTS } from '@/lib/resonanceCore';
import { validateSearchIndexFile } from '../contract/validate';
import { MOCK_SIBLING_INDEXES } from '.';
import { CMS_MOCK_INDEX } from './cms';
import { STORE_MOCK_INDEX } from './store';

const allDocuments = MOCK_SIBLING_INDEXES.flatMap((index) => index.documents);

describe('mock sibling indexes', () => {
  it('cover the four sibling sites, one index each', () => {
    expect(MOCK_SIBLING_INDEXES.map((index) => index.site)).toEqual([
      'store',
      'cms',
      'terencewaters',
      'tri',
    ]);
  });

  it.each(MOCK_SIBLING_INDEXES.map((index) => [index.site, index] as const))(
    '%s follows the index contract',
    (site, index) => {
      expect(index.documents.length).toBeGreaterThan(0);
      expect(
        validateSearchIndexFile(index, { targetEnvironment: 'test' }).errors
      ).toEqual([]);
      for (const doc of index.documents) {
        expect(doc.site).toBe(site);
        expect(doc.mock).toBe(true);
        expect(doc.excerpt.trim()).not.toBe('');
      }
    }
  );

  it('keeps ids unique across all sibling sites', () => {
    const ids = allDocuments.map((doc) => doc.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('uses only the content types each site publishes', () => {
    const types = (site: string) =>
      new Set(
        allDocuments.filter((doc) => doc.site === site).map((doc) => doc.type)
      );
    expect([...types('store')]).toEqual(['product']);
    expect([...types('cms')].sort()).toEqual(['course', 'guide', 'lesson']);
    expect([...types('terencewaters')]).toEqual(['page']);
    expect([...types('tri')]).toEqual(['page']);
  });

  it('is rejected for a PROD build', () => {
    for (const index of MOCK_SIBLING_INDEXES) {
      expect(
        validateSearchIndexFile(index, { targetEnvironment: 'prod' }).valid
      ).toBe(false);
    }
  });
});

describe('members-only LMS content', () => {
  const gated = CMS_MOCK_INDEX.documents.filter(
    (doc) => doc.audience === 'members'
  );

  it('includes members-only lessons carrying public metadata only', () => {
    expect(gated.length).toBeGreaterThan(0);
    for (const doc of gated) {
      expect(doc.body).toBe('');
      expect(doc.title).not.toBe('');
      expect(doc.excerpt).not.toBe('');
    }
  });

  it('gates nothing outside the LMS', () => {
    const others = allDocuments.filter((doc) => doc.site !== 'cms');
    expect(others.every((doc) => doc.audience === 'public')).toBe(true);
  });
});

describe('copy comes from the repo', () => {
  it('uses the canonical concept summaries for LMS lessons', () => {
    for (const concept of RCF_CONCEPTS) {
      const lesson = CMS_MOCK_INDEX.documents.find(
        (doc) => doc.id === `cms:lesson:${concept.id}`
      );
      expect(lesson?.title).toBe(concept.name);
      expect(lesson?.excerpt).toBe(concept.summary);
    }
  });

  it('links the store book page and never quotes a price', () => {
    expect(STORE_MOCK_INDEX.documents.some((doc) => doc.path === '/book')).toBe(
      true
    );
    for (const doc of STORE_MOCK_INDEX.documents) {
      expect(`${doc.title} ${doc.excerpt} ${doc.body}`).not.toMatch(/\$\s?\d/);
    }
  });
});
