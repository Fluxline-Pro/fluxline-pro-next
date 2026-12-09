import React from 'react';
import Link from 'next/link';
import FxButton from '@/theme/components/dsm/FxButton';
import s from './support.module.scss';

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Back pill plus breadcrumb, as the DSM asks of every subpage. The last crumb
 * is the current page and is not a link.
 */
export default function Breadcrumb({
  crumbs,
  backHref,
}: {
  crumbs: Crumb[];
  backHref: string;
}) {
  return (
    <div className={s.crumbsRow}>
      <FxButton variant='outline' size='sm' href={backHref} style={{ minHeight: 44 }}>
        ← Back
      </FxButton>
      <nav className={s.crumbs} aria-label='Breadcrumb'>
        <ol>
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={`${c.label}-${i}`}>
                {last || !c.href ? (
                  <span aria-current={last ? 'page' : undefined}>{c.label}</span>
                ) : (
                  <Link href={c.href}>{c.label}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
