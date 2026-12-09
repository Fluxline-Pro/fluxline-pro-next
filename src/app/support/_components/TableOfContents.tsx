import React from 'react';
import type { Heading } from '@/lib/support/content';
import s from './support.module.scss';

function Links({ headings }: { headings: Heading[] }) {
  return (
    <nav className={s.toc} aria-label='Table of contents'>
      {headings.map((h) => (
        <a key={h.id} href={`#${h.id}`}>
          {h.text}
        </a>
      ))}
    </nav>
  );
}

/** Sticky rail on desktop. Anchor links only, no scripting. */
export function TocRail({ headings }: { headings: Heading[] }) {
  return (
    <aside className={s.rail} aria-label='On this page'>
      <p className={s.tocTitle}>On This Page</p>
      <Links headings={headings} />
    </aside>
  );
}

/** Native disclosure on mobile, hidden at desktop widths where the rail shows. */
export function TocDisclosure({ headings }: { headings: Heading[] }) {
  return (
    <details className={`${s.tocMobile} ${s.mt}`}>
      <summary>
        On This Page <span aria-hidden='true'>▾</span>
      </summary>
      <Links headings={headings} />
    </details>
  );
}
