'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import FxSearchField from './FxSearchField';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { SEARCH_COPY } from '@/lib/search/copy';
import { buildSearchHref } from '@/lib/search/links';
import { disableAnalyticsBeforeNavigating } from '@/lib/analyticsExclusions';
import styles from './FxNav.module.scss';

export interface FxNavSearchProps {
  /** Controlled by FxNav so search and the phone menu are never open together. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * FxNavSearch — the header search icon and its inline panel.
 *
 * The only entry point to search: the icon opens a text box right in the
 * header (a drop-down under the icon from 1024px, a full-width panel under
 * the header below that), and Enter goes straight to `/search/?q=…`. There is
 * no landing step. The icon, a click or tap outside, or moving focus out of
 * the panel closes it. Escape closes it too, and returns focus to the icon
 * when focus was inside the panel; a dialog that handles Escape itself wins.
 * It never loads the search index.
 */
export default function FxNavSearch({ open, onOpenChange }: FxNavSearchProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const panelId = React.useId();
  const { shouldReduceMotion } = useReducedMotion();

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const focusInside = wrapRef.current?.contains(document.activeElement);
      onOpenChange(false);
      if (focusInside) buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onOpenChange]);

  const submit = (value: string) => {
    if (!value) return; // an empty query does nothing
    const href = buildSearchHref({ q: value });
    onOpenChange(false);
    setQuery('');
    // Before the push: the query must never reach Google Analytics.
    disableAnalyticsBeforeNavigating(href);
    router.push(href);
  };

  // Same as FxNavMenu: close when focus leaves for something outside.
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (open && next && !wrapRef.current?.contains(next)) onOpenChange(false);
  };

  return (
    <div ref={wrapRef} className={styles.searchWrap} onBlur={handleBlur}>
      <button
        ref={buttonRef}
        type='button'
        className={styles.prefsButton}
        aria-label={SEARCH_COPY.openLabel}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
      >
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          aria-hidden='true'
          focusable='false'
        >
          <circle cx='11' cy='11' r='7' />
          <line x1='16.5' y1='16.5' x2='21' y2='21' />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            className={styles.searchPanel}
            initial={shouldReduceMotion ? false : { opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.2,
              ease: 'easeInOut',
            }}
          >
            <FxSearchField
              value={query}
              onChange={setQuery}
              onSubmit={submit}
              label={SEARCH_COPY.fieldLabel}
              placeholder={SEARCH_COPY.placeholder}
              submitLabel={SEARCH_COPY.submitLabel}
              clearLabel={SEARCH_COPY.clearLabel}
              autoFocus
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
