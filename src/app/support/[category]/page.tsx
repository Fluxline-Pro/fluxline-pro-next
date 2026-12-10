import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import FxContainer from '@/theme/components/dsm/FxContainer';
import FxSectionHeading from '@/theme/components/dsm/FxSectionHeading';
import {
  EXPORT_PLACEHOLDER,
  loadSupportData,
  withExportFallback,
} from '@/lib/support/data';
import { ArticleRow } from '../_components/ArticleRow';
import Breadcrumb from '../_components/Breadcrumb';
import StillNeedHelp from '../_components/StillNeedHelp';
import s from '../_components/support.module.scss';

type Params = { category: string };

export async function generateStaticParams(): Promise<Params[]> {
  const { categories } = await loadSupportData();
  return withExportFallback(
    categories.map((c) => ({ category: c.slug })),
    { category: EXPORT_PLACEHOLDER }
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { category } = await params;
  const { categories } = await loadSupportData();
  const found = categories.find((c) => c.slug === category);
  if (!found) return { title: 'Support', robots: { index: false, follow: false } };
  return {
    title: `${found.name} - Support`,
    description: found.description || `Support articles about ${found.name}.`,
    alternates: { canonical: `/support/${found.slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function SupportCategoryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { category } = await params;
  const { categories, articles } = await loadSupportData();
  const found = categories.find((c) => c.slug === category);
  if (!found) notFound();

  const inCategory = articles
    .filter((a) => a.categorySlug === found.slug)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.title.localeCompare(b.title));

  return (
    <main id='main-content' tabIndex={-1} className={s.root}>
      <FxContainer>
        <Breadcrumb
          backHref='/support/'
          crumbs={[{ label: 'Support', href: '/support/' }, { label: found.name }]}
        />
        <section style={{ padding: 'var(--fx-space-l) 0 var(--fx-space-xxxl)' }}>
          <FxSectionHeading as='h1' kicker='Category' title={found.name} lede={found.description} />
          <p className={s.meta} style={{ marginTop: 'var(--fx-space-m)' }}>
            {inCategory.length} {inCategory.length === 1 ? 'article' : 'articles'}
          </p>
          <ul className={s.stack}>
            {inCategory.map((a) => (
              <li key={a.id}>
                <ArticleRow article={a} as='h2' />
              </li>
            ))}
          </ul>
        </section>
        <div className={s.sec}>
          <StillNeedHelp />
        </div>
      </FxContainer>
    </main>
  );
}
