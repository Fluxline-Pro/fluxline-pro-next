import React from 'react';
import FxCard from '@/theme/components/dsm/FxCard';
import FxChip from '@/theme/components/dsm/FxChip';
import type { SupportArticleSummary } from '@/lib/support/types';
import s from './support.module.scss';

/** A full-width article row: title, summary and a chevron. */
export function ArticleRow({
  article,
  as: Heading = 'h3',
}: {
  article: SupportArticleSummary;
  as?: 'h2' | 'h3';
}) {
  return (
    <FxCard variant='raised' interactive href={article.href} padding='16px 20px'>
      <div className={s.row}>
        <div className={s.rowMain}>
          <Heading className={s.rowTitle}>{article.title}</Heading>
          <p className={s.rowSum}>{article.summary}</p>
        </div>
        <span className={s.rowGo} aria-hidden='true'>
          ›
        </span>
      </div>
    </FxCard>
  );
}

/** A compact related-article card with its category badge. */
export function RelatedCard({ article }: { article: SupportArticleSummary }) {
  return (
    <FxCard
      variant='raised'
      interactive
      href={article.href}
      padding='16px 20px'
      style={{ height: '100%' }}
    >
      <div className={s.rowMain}>
        <FxChip kind='badge'>{article.categoryName}</FxChip>
        <h3 className={s.rowTitle}>{article.title}</h3>
        <p className={s.rowSum}>{article.summary}</p>
      </div>
    </FxCard>
  );
}
