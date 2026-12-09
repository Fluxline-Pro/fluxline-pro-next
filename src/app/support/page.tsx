import React from 'react';
import type { Metadata } from 'next';
import FxCallout from '@/theme/components/dsm/FxCallout';
import FxCard from '@/theme/components/dsm/FxCard';
import FxContainer from '@/theme/components/dsm/FxContainer';
import FxSectionHeading from '@/theme/components/dsm/FxSectionHeading';
import { loadSupportData } from '@/lib/support/data';
import { orderPopular } from '@/lib/support/popular';
import CategoryIcon from './_components/CategoryIcon';
import { ArticleRow } from './_components/ArticleRow';
import StillNeedHelp from './_components/StillNeedHelp';
import SupportSearch from './_components/SupportSearch';
import s from './_components/support.module.scss';

export const metadata: Metadata = {
  title: 'Support',
  description:
    'Quick answers to common questions about your Fluxline account and services. Search the help center or browse by topic.',
  alternates: { canonical: '/support' },
  openGraph: {
    title: 'Support - Fluxline Resonance Group',
    description:
      'Quick answers to common questions about your Fluxline account and services.',
    url: 'https://www.fluxline.pro/support',
    siteName: 'Fluxline Resonance Group',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

const articleCount = (n: number) => `${n} ${n === 1 ? 'article' : 'articles'}`;

export default async function SupportHomePage() {
  const { categories, articles } = await loadSupportData();
  const popular = orderPopular(articles);
  const suggestions = popular.slice(0, 3).map((a) => a.title);

  return (
    <main id='main-content' tabIndex={-1} className={s.root}>
      <div className={s.top}>
        <FxContainer>
          <FxSectionHeading
            as='h1'
            kicker='Support'
            title='How Can We Help?'
            lede='Quick answers to common questions about your Fluxline account and services.'
          />
          {articles.length > 0 ? (
            <SupportSearch indexUrl='/support/search-index.json' suggestions={suggestions} />
          ) : (
            <div className={s.search}>
              <FxCallout tone='info' title='Articles Are on the Way'>
                We are still writing the help center. In the meantime, email us at the bottom of
                this page and we will help directly.
              </FxCallout>
            </div>
          )}
        </FxContainer>
      </div>

      {categories.length > 0 && (
        <FxContainer style={{ paddingBottom: 'var(--fx-space-xxxxl)' }}>
          <section aria-labelledby='support-topics'>
            <div id='support-topics'>
              <FxSectionHeading kicker='Topics' title='Browse By Topic' />
            </div>
            <ul className={s.cats}>
              {categories.map((c) => (
                <li key={c.id}>
                  <FxCard variant='raised' interactive href={`/support/${c.slug}/`} style={{ height: '100%' }}>
                    <div className={s.cat}>
                      <span className={s.ico}>
                        <CategoryIcon name={c.icon} />
                      </span>
                      <h3 className={s.catName}>{c.name}</h3>
                      <p className={s.catDesc}>{c.description}</p>
                      <span className={s.meta} style={{ marginTop: 'auto' }}>
                        {articleCount(c.articleCount)}
                      </span>
                    </div>
                  </FxCard>
                </li>
              ))}
            </ul>
          </section>
        </FxContainer>
      )}

      {popular.length > 0 && (
        <section className={`${s.alt} ${s.sec}`} aria-labelledby='support-popular'>
          <FxContainer>
            <div id='support-popular'>
              <FxSectionHeading kicker='Popular' title='Popular Articles' />
            </div>
            <ul className={s.stack}>
              {popular.map((a) => (
                <li key={a.id}>
                  <ArticleRow article={a} />
                </li>
              ))}
            </ul>
          </FxContainer>
        </section>
      )}

      <div className={s.sec}>
        <FxContainer>
          <StillNeedHelp />
        </FxContainer>
      </div>
    </main>
  );
}
