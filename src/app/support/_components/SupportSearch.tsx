'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FxCallout from '@/theme/components/dsm/FxCallout';
import FxChip from '@/theme/components/dsm/FxChip';
import { searchEntries } from '@/lib/support/search';
import type { SearchEntry } from '@/lib/support/types';
import s from './support.module.scss';

const RESULTS_ID = 'support-results';
const optionId = (i: number) => `support-opt-${i}`;

/**
 * Search box for the help center. The index is a static JSON file fetched the
 * first time the field gets focus, so the page itself stays static. Built from
 * public articles only. Combobox pattern: arrow keys move through results,
 * Enter opens one, Escape clears.
 */
export default function SupportSearch({
  indexUrl,
  suggestions,
}: {
  indexUrl: string;
  suggestions: string[];
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const [entries, setEntries] = React.useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const loading = React.useRef(false);

  const loadIndex = React.useCallback(() => {
    if (entries || loading.current) return;
    loading.current = true;
    fetch(indexUrl)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<SearchEntry[]>;
      })
      .then((data) => {
        setFailed(false);
        setEntries(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setFailed(true);
        loading.current = false;
      });
  }, [entries, indexUrl]);

  const trimmed = query.trim();
  const results = React.useMemo(
    () => (entries && trimmed ? searchEntries(entries, trimmed) : []),
    [entries, trimmed]
  );
  const hasResults = results.length > 0;
  const noResults = Boolean(entries && trimmed && results.length === 0);

  let status = '';
  if (trimmed) {
    if (failed) status = 'Search is not available right now. Browse the topics below.';
    else if (!entries) status = 'Searching…';
    else if (hasResults)
      status = `${results.length} ${results.length === 1 ? 'article' : 'articles'} found. Use the up and down arrow keys to move through them.`;
    else status = `No articles found for “${trimmed}”.`;
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && hasResults) {
      event.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (event.key === 'ArrowUp' && hasResults) {
      event.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (event.key === 'Enter' && active >= 0 && results[active]) {
      event.preventDefault();
      router.push(results[active].href);
    } else if (event.key === 'Escape' && query) {
      event.preventDefault();
      setQuery('');
      setActive(-1);
    }
  };

  const pick = (suggestion: string) => {
    loadIndex();
    setQuery(suggestion);
    setActive(-1);
  };

  return (
    <div className={s.search}>
      <label className={s.label} htmlFor='support-search'>
        Search the help center
      </label>
      <input
        id='support-search'
        className={s.input}
        type='search'
        role='combobox'
        aria-autocomplete='list'
        aria-expanded={hasResults}
        aria-controls={RESULTS_ID}
        aria-activedescendant={active >= 0 && hasResults ? optionId(active) : undefined}
        autoComplete='off'
        placeholder='Type a question or a few words'
        value={query}
        onFocus={loadIndex}
        onChange={(e) => {
          loadIndex();
          setQuery(e.target.value);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
      />
      <p className={s.status} role='status' aria-live='polite'>
        {status}
      </p>

      {hasResults && (
        <ul id={RESULTS_ID} className={s.results} role='listbox' aria-label='Search results'>
          {results.map((r, i) => (
            <li key={r.id} role='presentation'>
              <Link
                role='option'
                id={optionId(i)}
                aria-selected={i === active}
                tabIndex={-1}
                href={r.href}
                className={`${s.opt} ${i === active ? s.active : ''}`}
              >
                <div className={s.optTop}>
                  <FxChip kind='badge'>{r.categoryName}</FxChip>
                  <span className={s.rowTitle}>{r.title}</span>
                </div>
                <p className={s.rowSum} style={{ marginTop: 6 }}>
                  {r.summary}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {noResults && (
        <div className={s.mt}>
          <FxCallout tone='info' title='No Articles Found'>
            Check the spelling, try fewer words, or browse a topic below. You can also email us at
            the bottom of this page.
          </FxCallout>
        </div>
      )}

      {!trimmed && suggestions.length > 0 && (
        <>
          <p className={s.hint}>Not sure where to start? Try one of these.</p>
          <div className={s.sugg}>
            {suggestions.map((g) => (
              <FxChip key={g} kind='filter' onClick={() => pick(g)}>
                {g}
              </FxChip>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
