import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import FxChip from '@/theme/components/dsm/FxChip';
import FxContainer from '@/theme/components/dsm/FxContainer';
import FxSectionHeading from '@/theme/components/dsm/FxSectionHeading';
import { formatDate, headingsOf } from '@/lib/support/content';
import {
  EXPORT_PLACEHOLDER,
  loadSupportData,
  withExportFallback,
} from '@/lib/support/data';
import ArticleBody from '../../_components/ArticleBody';
import { RelatedCard } from '../../_components/ArticleRow';
import Breadcrumb from '../../_components/Breadcrumb';
import HelpfulWidget from '../../_components/HelpfulWidget';
import StillNeedHelp from '../../_components/StillNeedHelp';
import { TocDisclosure, TocRail } from '../../_components/TableOfContents';
import s from '../../_components/support.module.scss';

type Params = { category: string; slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  const { articles } = await loadSupportData();
  return withExportFallback(
    articles.map((a) => ({ category: a.categorySlug, slug: a.slug })),
    { category: EXPORT_PLACEHOLDER, slug: EXPORT_PLACEHOLDER }
  );
}

async function findArticle(params: Promise<Params>) {
  const { category, slug } = await params;
  const { articles } = await loadSupportData();
  return articles.find((a) => a.categorySlug === category && a.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const article = await findArticle(params);
  if (!article) return { title: 'Support', robots: { index: false, follow: false } };
  return {
    title: `${article.title} - Support`,
    description: article.summary,
    alternates: { canonical: article.href.replace(/\/$/, '') },
    robots: { index: true, follow: true },
  };
}

export default async function SupportArticlePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const article = await findArticle(params);
  if (!article) notFound();

  const headings = headingsOf(article.body);
  const hasToc = headings.length >= 2;

  return (
    <main id='main-content' tabIndex={-1} className={s.root}>
      <FxContainer>
        <Breadcrumb
          backHref={`/support/${article.categorySlug}/`}
          crumbs={[
            { label: 'Support', href: '/support/' },
            { label: article.categoryName, href: `/support/${article.categorySlug}/` },
            { label: article.title },
          ]}
        />

        <div className={`${s.art} ${hasToc ? s.hasRail : ''}`}>
          {hasToc && <TocRail headings={headings} />}

          <article>
            <header>
              <div className={s.badges}>
                <FxChip kind='badge'>{article.categoryName}</FxChip>
              </div>
              <div style={{ marginTop: 'var(--fx-space-s)' }}>
                <FxSectionHeading as='h1' title={article.title} lede={article.summary} />
              </div>
              <div className={s.headMeta}>
                <span className={s.meta}>
                  Last updated <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                </span>
                <span className={s.meta} aria-hidden='true'>
                  ·
                </span>
                <span className={s.meta}>{article.readMinutes} min read</span>
              </div>
            </header>

            {hasToc && <TocDisclosure headings={headings} />}

            <ArticleBody blocks={article.body} />

            <HelpfulWidget />

            {article.related.length > 0 && (
              <section style={{ marginTop: 'var(--fx-space-xxxl)' }} aria-labelledby='support-related'>
                <div id='support-related'>
                  <FxSectionHeading as='h2' kicker='Keep Reading' title='Related Articles' />
                </div>
                <ul className={s.rel}>
                  {article.related.map((r) => (
                    <li key={r.id}>
                      <RelatedCard article={r} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        </div>

        <div className={s.sec}>
          <StillNeedHelp />
        </div>
      </FxContainer>
    </main>
  );
}
