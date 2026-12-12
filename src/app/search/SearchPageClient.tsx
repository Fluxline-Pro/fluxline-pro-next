'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

import FxContainer from '@/theme/components/dsm/FxContainer';
import FxSectionHeading from '@/theme/components/dsm/FxSectionHeading';
import FxSearchField from '@/theme/components/dsm/FxSearchField';
import FxSearchResult from '@/theme/components/dsm/FxSearchResult';
import FxFilterChips from '@/theme/components/dsm/FxFilterChips';
import FxGroupLabel from '@/theme/components/dsm/FxGroupLabel';
import FxCallout from '@/theme/components/dsm/FxCallout';
import {
  LoadingSpinner,
  SpinnerSize,
} from '@/theme/components/structural/loading-spinner';

import { search } from '@/lib/search/engine';
import { loadSearchIndex } from '@/lib/search/indexClient';
import { buildSearchHref, getResultLink } from '@/lib/search/links';
import {
  SEARCH_COPY,
  SITE_LABELS,
  TYPE_FILTER_LABELS,
  typeFilterLabel,
  typeLabel,
} from '@/lib/search/copy';
import { SEARCH_TYPE_PATTERN } from '@/lib/search/contract/types';
import type { SearchDocument, SearchSite } from '@/lib/search/types';

import styles from './SearchPage.module.scss';

/** Delay between the last keystroke and updating the URL + results. */
export const SEARCH_DEBOUNCE_MS = 150;

const SITE_IDS = Object.keys(SITE_LABELS) as SearchSite[];
/** Known types first, in this order; any other type follows alphabetically. */
const KNOWN_TYPE_ORDER = Object.keys(TYPE_FILTER_LABELS);

const isSite = (value: string | null): value is SearchSite =>
  value !== null && (SITE_IDS as string[]).includes(value);
const isType = (value: string | null): value is string =>
  value !== null && SEARCH_TYPE_PATTERN.test(value);

function orderTypes(types: string[]): string[] {
  const rank = (type: string) => {
    const index = KNOWN_TYPE_ORDER.indexOf(type);
    return index === -1 ? KNOWN_TYPE_ORDER.length : index;
  };
  return [...types].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

/** The filters in the address bar right now (not as of the last render). */
function currentFilters(): { site?: SearchSite; type?: string } {
  const params = new URLSearchParams(window.location.search);
  const site = params.get('site');
  const type = params.get('type');
  return {
    site: isSite(site) ? site : undefined,
    type: isType(type) ? type : undefined,
  };
}

/**
 * Updates the URL without a navigation. Next.js syncs `useSearchParams` with
 * native history calls, so results follow the URL with no server round trip
 * and typing never adds history entries.
 */
function replaceUrl(href: string) {
  window.history.replaceState(null, '', href);
}

type IndexState =
  | { status: 'loading' }
  | { status: 'ready'; documents: SearchDocument[] }
  | { status: 'error' };

/** One row of filter chips. Hidden when fewer than two options have results. */
function FilterRow<T extends string>({
  label,
  ids,
  labelOf,
  counts,
  selected,
  onSelect,
}: {
  label: string;
  ids: T[];
  labelOf: (id: T) => string;
  counts: Partial<Record<T, number>>;
  selected: T | undefined;
  onSelect: (id: T | undefined) => void;
}) {
  const available = ids.filter((id) => counts[id] || id === selected);
  if (available.length < 2 && !selected) return null;

  const options = [SEARCH_COPY.allOption, ...available.map(labelOf)];
  return (
    <div role='group' aria-label={label} className={styles.filterGroup}>
      <FxGroupLabel>{label}</FxGroupLabel>
      <FxFilterChips
        options={options}
        value={selected ? labelOf(selected) : SEARCH_COPY.allOption}
        onChange={(option) =>
          onSelect(available.find((id) => labelOf(id) === option))
        }
      />
    </div>
  );
}

function SearchExperience() {
  const params = useSearchParams();
  const urlQuery = (params.get('q') ?? '').trim();
  const siteParam = params.get('site');
  const typeParam = params.get('type');
  const site = isSite(siteParam) ? siteParam : undefined;
  const type = isType(typeParam) ? typeParam : undefined;

  const [input, setInput] = React.useState(urlQuery);
  // Keep the text box in step with the URL (back/forward, header submits),
  // without overwriting what the user is typing while a commit is pending.
  const [syncedQuery, setSyncedQuery] = React.useState(urlQuery);
  const [pendingQuery, setPendingQuery] = React.useState<string | null>(null);
  // The last word is matched as a prefix only while the user is typing it
  // here. A submitted query, or one opened from a link, matches whole words.
  const [typing, setTyping] = React.useState(false);
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    if (urlQuery !== pendingQuery) {
      setInput(urlQuery);
      setTyping(false);
    }
    setPendingQuery(null);
  }

  const [index, setIndex] = React.useState<IndexState>({ status: 'loading' });
  React.useEffect(() => {
    let active = true;
    loadSearchIndex().then(
      (documents) => active && setIndex({ status: 'ready', documents }),
      () => active && setIndex({ status: 'error' })
    );
    return () => {
      active = false;
    };
  }, []);

  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  // Filters are read from the address bar when the debounce fires, so a chip
  // clicked while a keystroke is pending is not undone.
  const commit = (value: string, live: boolean) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const q = value.trim();
    setPendingQuery(q);
    setTyping(live);
    replaceUrl(buildSearchHref({ q, ...currentFilters() }));
  };

  const handleChange = (value: string) => {
    setInput(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(value, true), SEARCH_DEBOUNCE_MS);
  };

  const handleSubmit = (value: string) => commit(value, false);

  const setFilter = (next: { site?: SearchSite; type?: string }) => {
    // Flush a pending keystroke so the text typed so far is kept.
    const q = timer.current
      ? input.trim()
      : (new URLSearchParams(window.location.search).get('q') ?? '').trim();
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
      setPendingQuery(q);
    }
    replaceUrl(buildSearchHref({ q, ...currentFilters(), ...next }));
  };

  const results = React.useMemo(
    () =>
      index.status === 'ready' && urlQuery
        ? search(index.documents, urlQuery, { site, type, prefix: typing })
        : null,
    [index, urlQuery, site, type, typing]
  );
  const typeIds = React.useMemo(
    () => orderTypes(Object.keys(results?.facets.type ?? {})),
    [results]
  );

  return (
    <>
      <FxSearchField
        value={input}
        onChange={handleChange}
        onSubmit={handleSubmit}
        label={SEARCH_COPY.fieldLabel}
        placeholder={SEARCH_COPY.placeholder}
        submitLabel={SEARCH_COPY.submitLabel}
        clearLabel={SEARCH_COPY.clearLabel}
        autoFocus={!urlQuery}
        className={styles.field}
      />

      {!urlQuery ? (
        <p className={styles.prompt}>{SEARCH_COPY.directPrompt}</p>
      ) : index.status === 'loading' ? (
        <LoadingSpinner
          size={SpinnerSize.medium}
          label={SEARCH_COPY.loading}
          showLabel
          className={styles.loading}
        />
      ) : index.status === 'error' || !results ? (
        <div className={styles.error} role='alert'>
          <FxCallout tone='warning'>{SEARCH_COPY.loadError}</FxCallout>
        </div>
      ) : (
        <>
          <div className={styles.filters}>
            <FilterRow
              label={SEARCH_COPY.siteFilterLabel}
              ids={SITE_IDS}
              labelOf={(id) => SITE_LABELS[id]}
              counts={results.facets.site}
              selected={site}
              onSelect={(id) => setFilter({ site: id })}
            />
            <FilterRow
              label={SEARCH_COPY.typeFilterLabel}
              ids={typeIds}
              labelOf={typeFilterLabel}
              counts={results.facets.type}
              selected={type}
              onSelect={(id) => setFilter({ type: id })}
            />
          </div>

          {/* Always present for screen readers; hidden visually when the
              empty state below already says there are no results. */}
          <p
            className={results.total ? styles.count : styles.visuallyHidden}
            role='status'
          >
            {SEARCH_COPY.resultCount(results.total, urlQuery)}
          </p>

          {results.hits.length ? (
            <ol className={styles.results}>
              {results.hits.map(({ doc, titleHighlights, snippet }) => {
                const link = getResultLink(doc);
                return (
                  <li key={doc.id} className={styles.result}>
                    <FxSearchResult
                      title={doc.title}
                      titleHighlights={titleHighlights}
                      href={link.href}
                      external={link.external}
                      newTabNote={SEARCH_COPY.newTabNote}
                      displayUrl={link.displayUrl}
                      siteLabel={SITE_LABELS[doc.site]}
                      typeLabel={typeLabel(doc.type)}
                      accessLabel={
                        doc.audience === 'members'
                          ? SEARCH_COPY.membersLabel
                          : undefined
                      }
                      snippet={snippet.text}
                      snippetHighlights={snippet.highlights}
                    />
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className={styles.empty}>
              <h2 className={styles.emptyTitle}>
                {SEARCH_COPY.noResultsTitle(urlQuery)}
              </h2>
              <p className={styles.emptyHint}>{SEARCH_COPY.noResultsHint}</p>
            </div>
          )}
        </>
      )}
    </>
  );
}

/**
 * The /search/ results page. Reached from the header search icon; opened
 * directly it shows just the search bar. Search runs in the browser, so with
 * JavaScript off the page says so instead of loading forever.
 */
export default function SearchPageClient() {
  return (
    <FxContainer as='section' className={`fx-c ${styles.container}`}>
      <div className={styles.page}>
        <header className={styles.header}>
          <FxSectionHeading
            as='h1'
            kicker={SEARCH_COPY.kicker}
            title={SEARCH_COPY.title}
            subhead={SEARCH_COPY.subhead}
          />
        </header>
        {/* useSearchParams needs a Suspense boundary in a static export. */}
        <Suspense
          fallback={
            <>
              <noscript>
                <p className={styles.prompt}>{SEARCH_COPY.needsJavaScript}</p>
              </noscript>
              <LoadingSpinner
                size={SpinnerSize.medium}
                label={SEARCH_COPY.loading}
                className={styles.loading}
              />
            </>
          }
        >
          <SearchExperience />
        </Suspense>
      </div>
    </FxContainer>
  );
}
