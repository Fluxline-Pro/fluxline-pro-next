'use client';

import React from 'react';
import Link from 'next/link';
import type { HighlightRange } from '@/lib/search/engine';
import FxCard from './FxCard';
import FxChip from './FxChip';
import styles from './FxSearchResult.module.scss';

export interface FxSearchResultProps {
  title: string;
  titleHighlights?: HighlightRange[];
  href: string;
  /** Opens in a new tab (another site in the ecosystem). */
  external?: boolean;
  /** Screen-reader note appended to external links, e.g. "(opens in a new tab)". */
  newTabNote?: string;
  /** Location shown under the result, e.g. `fluxline.pro/blog/x/`. */
  displayUrl: string;
  siteLabel: string;
  typeLabel: string;
  /** Shown as a gold badge for members-only content, e.g. "Members". */
  accessLabel?: string;
  snippet?: string;
  snippetHighlights?: HighlightRange[];
  /** Heading level of the title within the page outline. */
  headingLevel?: 'h2' | 'h3';
  className?: string;
}

/** Renders `text` with `<mark>` around each range. Ranges must be sorted and non-overlapping. */
export function HighlightedText({
  text,
  ranges = [],
}: {
  text: string;
  ranges?: HighlightRange[];
}) {
  if (!ranges.length) return <>{text}</>;

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach(([start, end], i) => {
    if (start < cursor || end <= start || end > text.length) return;
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <mark key={i} className={styles.mark}>
        {text.slice(start, end)}
      </mark>
    );
    cursor = end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

/**
 * FxSearchResult — one search hit (DSM).
 *
 * A raised FxCard whose title link is stretched over the whole card, so the
 * card is clickable while the link's accessible name stays the title. Fluxline
 * results navigate in the same tab; other sites open in a new tab with a
 * visible ↗ and a screen-reader note. Styles: FxSearchResult.module.scss.
 */
export default function FxSearchResult({
  title,
  titleHighlights,
  href,
  external = false,
  newTabNote,
  displayUrl,
  siteLabel,
  typeLabel,
  accessLabel,
  snippet,
  snippetHighlights,
  headingLevel = 'h2',
  className,
}: FxSearchResultProps) {
  const Heading = headingLevel;

  const linkContent = (
    <>
      <HighlightedText text={title} ranges={titleHighlights} />
      {external && (
        <>
          <svg
            className={styles.externalIcon}
            width='14'
            height='14'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
            aria-hidden='true'
            focusable='false'
          >
            <path d='M7 17 17 7' />
            <path d='M8 7h9v9' />
          </svg>
          {newTabNote && (
            <span className={styles.visuallyHidden}> {newTabNote}</span>
          )}
        </>
      )}
    </>
  );

  return (
    <FxCard
      variant='raised'
      interactive
      className={[styles.card, className].filter(Boolean).join(' ')}
    >
      <div className={styles.meta}>
        <FxChip kind='badge'>{siteLabel}</FxChip>
        <FxChip kind='tag'>{typeLabel}</FxChip>
        {accessLabel && (
          <FxChip kind='badge' tone='gold'>
            {accessLabel}
          </FxChip>
        )}
      </div>
      <Heading className={styles.title}>
        {external ? (
          <a
            href={href}
            target='_blank'
            rel='noopener noreferrer'
            className={styles.link}
          >
            {linkContent}
          </a>
        ) : (
          <Link href={href} prefetch={false} className={styles.link}>
            {linkContent}
          </Link>
        )}
      </Heading>
      {snippet && (
        <p className={styles.snippet}>
          <HighlightedText text={snippet} ranges={snippetHighlights} />
        </p>
      )}
      <p className={styles.url}>{displayUrl}</p>
    </FxCard>
  );
}
