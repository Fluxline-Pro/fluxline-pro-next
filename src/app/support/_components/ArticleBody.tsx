import React from 'react';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import FxCallout from '@/theme/components/dsm/FxCallout';
import { headingsOf } from '@/lib/support/content';
import type { PortableBlock } from '@/lib/support/types';
import s from './support.module.scss';

const CALLOUT_TONE = { tip: 'success', headsUp: 'warning', important: 'info' } as const;
const CALLOUT_TITLE = { tip: 'Tip', headsUp: 'Heads-up', important: 'Important' } as const;
type CalloutKind = keyof typeof CALLOUT_TONE;

/** Only web, mail and site-relative links. Anything else (javascript:, data:) becomes a dead link. */
export function safeHref(href: unknown): string {
  if (typeof href !== 'string') return '#';
  const value = href.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value;
  // Site-relative only: not "//host" and not "/\host" (browsers read \ as /).
  if (value.startsWith('/') && !/^\/[/\\]/.test(value)) return value;
  if (value.startsWith('#')) return value;
  return '#';
}

const inlineMarks: PortableTextComponents['marks'] = {
  code: ({ children }) => <code className={s.code}>{children}</code>,
  link: ({ children, value }) => <a href={safeHref(value?.href)}>{children}</a>,
};

/** Callouts hold a few lines of text only. */
const calloutComponents: PortableTextComponents = {
  block: { normal: ({ children }) => <p>{children}</p> },
  marks: inlineMarks,
};

/**
 * Renders the article body. Sanity returns portable text flat (each list item
 * is its own block); @portabletext/react groups consecutive list blocks into
 * one list, so a run of numbered items is one set of numbered steps.
 */
export default function ArticleBody({ blocks }: { blocks: PortableBlock[] }) {
  const ids = new Map(headingsOf(blocks).map((h) => [h.key, h.id]));

  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => <p>{children}</p>,
      h2: ({ children, value }) => <h2 id={ids.get(value._key ?? '')}>{children}</h2>,
      h3: ({ children }) => <h3>{children}</h3>,
    },
    list: {
      number: ({ children }) => <ol className={s.steps}>{children}</ol>,
      bullet: ({ children }) => <ul className={s.bul}>{children}</ul>,
    },
    listItem: {
      number: ({ children }) => (
        <li>
          <span>{children}</span>
        </li>
      ),
      bullet: ({ children }) => (
        <li>
          <span>{children}</span>
        </li>
      ),
    },
    marks: inlineMarks,
    types: {
      supportCallout: ({ value }) => {
        const kind: CalloutKind = Object.hasOwn(CALLOUT_TONE, value.kind) ? value.kind : 'tip';
        return (
          <div>
            <FxCallout tone={CALLOUT_TONE[kind]} title={CALLOUT_TITLE[kind]}>
              <PortableText value={value.body ?? []} components={calloutComponents} />
            </FxCallout>
          </div>
        );
      },
      image: ({ value }) => {
        if (typeof value.url !== 'string' || !value.url) return null;
        return (
          <figure className={s.fig}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, images.unoptimized */}
            <img src={value.url} alt={typeof value.alt === 'string' ? value.alt : ''} loading='lazy' decoding='async' />
            {value.caption ? <figcaption>{value.caption}</figcaption> : null}
          </figure>
        );
      },
    },
  };

  return (
    <div className={s.body}>
      <PortableText value={blocks as never} components={components} />
    </div>
  );
}
