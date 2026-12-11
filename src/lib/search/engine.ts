/**
 * Ecosystem search engine: pure TypeScript, no dependencies.
 *
 * Ranking is a BM25F-style score over five weighted fields (title 6,
 * tags and category 4, headings 3, excerpt 2, body 1), with:
 *   - prefix matching on the word still being typed (type-ahead, only when
 *     the caller says the user is typing: see `SearchOptions.prefix`),
 *   - a coverage factor (documents matching more of the query rank higher),
 *   - an exact-phrase boost,
 *   - recency only as a tie-break.
 * Filters narrow by site and content type; facet counts let the UI
 * show only the chips that have results.
 *
 * Prepared indexes are memoized per documents array, so repeated searches over
 * the same array (every keystroke) reuse the work.
 */
import {
  STOP_WORDS,
  analyzeQuery,
  stem,
  tokenSpans,
  type TokenSpan,
} from './normalize';
import type { SearchDocument, SearchSite } from './types';

export const FIELD_WEIGHTS = {
  title: 6,
  tags: 4,
  headings: 3,
  excerpt: 2,
  body: 1,
} as const;

type Field = keyof typeof FIELD_WEIGHTS;
const FIELDS = Object.keys(FIELD_WEIGHTS) as Field[];

/** BM25 saturation and per-field length normalization. */
const K1 = 1.2;
const LENGTH_NORMALIZATION: Record<Field, number> = {
  title: 0.3,
  tags: 0.3,
  headings: 0.5,
  excerpt: 0.5,
  body: 0.75,
};

/** A prefix expansion ("accessib" → "accessibility") counts a little less than an exact word. */
const PREFIX_WEIGHT = 0.7;

/** Multiplier added when the whole query appears verbatim in a field. */
const PHRASE_BOOST: Record<Field, number> = {
  title: 1,
  tags: 0.6,
  headings: 0.6,
  excerpt: 0.6,
  body: 0.3,
};

/** Target snippet length in characters. */
export const SNIPPET_LENGTH = 160;
/** Characters of context kept before the first highlighted word. */
const SNIPPET_LEAD = 40;
export const DEFAULT_LIMIT = 50;

/** `[start, end)` character offsets into the string they accompany. */
export type HighlightRange = [start: number, end: number];

export interface SearchSnippet {
  text: string;
  highlights: HighlightRange[];
}

export interface SearchHit {
  doc: SearchDocument;
  score: number;
  titleHighlights: HighlightRange[];
  snippet: SearchSnippet;
}

export interface SearchFacets {
  site: Partial<Record<SearchSite, number>>;
  /** Keyed by content type; types are open-ended (see the contract). */
  type: Record<string, number>;
}

export interface SearchResults {
  hits: SearchHit[];
  /** Matches after filters, before `limit`. */
  total: number;
  /** Site counts honour the type filter; type counts honour the site filter. */
  facets: SearchFacets;
}

export interface SearchOptions {
  site?: SearchSite;
  type?: string;
  limit?: number;
  /**
   * Whether the last word may also match as a prefix (type-ahead). Pass
   * `true` only while the user is typing; a submitted query or one opened
   * from a URL is matched as finished words. Defaults to `false`.
   */
  prefix?: boolean;
}

interface PreparedDoc {
  doc: SearchDocument;
  /** term → occurrences per field, in FIELDS order. */
  termFrequencies: Map<string, number[]>;
  lengths: number[];
  /** Per-field BM25 length normalization (filled once averages are known). */
  norms: number[];
  /** Word spans of title/excerpt/body, computed on first use (snippets). */
  spans: Partial<Record<'title' | 'excerpt' | 'body', TokenSpan[]>>;
  /** Folded words per field, space-padded, for phrase matching. */
  phraseText: string[];
  /** Published time in ms, 0 when unknown (tie-break only). */
  time: number;
}

interface PreparedIndex {
  docs: PreparedDoc[];
  /** term → number of documents containing it. */
  documentFrequency: Map<string, number>;
  /** Every unstemmed word in the index → its stem (for prefix matching). */
  vocabulary: Map<string, string>;
}

function fieldText(doc: SearchDocument, field: Field): string {
  switch (field) {
    case 'title':
      return doc.title;
    case 'tags':
      // The category is searched with the tags (same weight).
      return [...doc.tags, doc.category ?? ''].filter(Boolean).join(' \n ');
    case 'headings':
      return doc.headings.join(' \n ');
    case 'excerpt':
      return doc.excerpt;
    case 'body':
      return doc.body;
  }
}

function prepare(documents: SearchDocument[]): PreparedIndex {
  const documentFrequency = new Map<string, number>();
  const vocabulary = new Map<string, string>();
  const totals = FIELDS.map(() => 0);

  const docs = documents.map((doc): PreparedDoc => {
    const termFrequencies = new Map<string, number[]>();
    const lengths: number[] = [];
    const phraseText: string[] = [];

    FIELDS.forEach((field, f) => {
      // One tokenization pass per field feeds phrases, vocabulary and terms.
      const spans = tokenSpans(fieldText(doc, field));
      phraseText.push(` ${spans.map((span) => span.token).join(' ')} `);

      const terms: string[] = [];
      for (const span of spans) {
        vocabulary.set(span.token, span.stem);
        if (!STOP_WORDS.has(span.token)) terms.push(span.stem);
      }
      lengths.push(terms.length);
      totals[f] += terms.length;
      for (const term of terms) {
        let counts = termFrequencies.get(term);
        if (!counts) {
          counts = FIELDS.map(() => 0);
          termFrequencies.set(term, counts);
        }
        counts[f] += 1;
      }
    });

    for (const term of termFrequencies.keys()) {
      documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
    }

    const date = doc.publishedAt ?? doc.updatedAt;
    const time = date ? Date.parse(date) : NaN;
    return {
      doc,
      termFrequencies,
      lengths,
      norms: [],
      spans: {},
      phraseText,
      time: Number.isNaN(time) ? 0 : time,
    };
  });

  const averageLengths = totals.map((total) =>
    docs.length ? total / docs.length : 0
  );
  for (const prepared of docs) {
    prepared.norms = FIELDS.map((field, f) => {
      const b = LENGTH_NORMALIZATION[field];
      return 1 - b + (b * prepared.lengths[f]) / (averageLengths[f] || 1);
    });
  }
  return { docs, documentFrequency, vocabulary };
}

const preparedCache = new WeakMap<SearchDocument[], PreparedIndex>();

/** Prepares (or reuses) the index for a documents array. */
function getPrepared(documents: SearchDocument[]): PreparedIndex {
  let prepared = preparedCache.get(documents);
  if (!prepared) {
    prepared = prepare(documents);
    preparedCache.set(documents, prepared);
  }
  return prepared;
}

/** One query word: its exact stem plus, for the word being typed, prefix expansions. */
interface Clause {
  key: string;
  alternatives: Array<{ term: string; weight: number; idf: number }>;
}

function buildClauses(
  query: string,
  index: PreparedIndex,
  allowPrefix: boolean
) {
  const analysis = analyzeQuery(query);
  const analyzed = allowPrefix ? analysis : { ...analysis, prefix: null };
  const clauses: Clause[] = analyzed.terms.map((term) => ({
    key: term,
    alternatives: [
      { term, weight: 1, idf: inverseDocumentFrequency(index, term) },
    ],
  }));

  // The prefix is the last, non-stop word, so its stem is always one of the
  // clauses: widen that clause with every indexed word the prefix starts.
  const { prefix } = analyzed;
  const prefixStem = prefix ? stem(prefix) : null;
  for (const clause of clauses) {
    if (!prefix || clause.key !== prefixStem) continue;
    const known = new Set(clause.alternatives.map((a) => a.term));
    for (const [word, wordStem] of index.vocabulary) {
      if (word.startsWith(prefix) && !known.has(wordStem)) {
        known.add(wordStem);
        clause.alternatives.push({
          term: wordStem,
          weight: PREFIX_WEIGHT,
          idf: inverseDocumentFrequency(index, wordStem),
        });
      }
    }
  }

  return { clauses, analyzed };
}

const WEIGHTS = FIELDS.map((field) => FIELD_WEIGHTS[field]);

function inverseDocumentFrequency(index: PreparedIndex, term: string): number {
  const n = index.docs.length;
  const df = index.documentFrequency.get(term) ?? 0;
  return Math.log(1 + (n - df + 0.5) / (df + 0.5));
}

function termScore(doc: PreparedDoc, term: string, idf: number): number {
  const counts = doc.termFrequencies.get(term);
  if (!counts) return 0;

  let weighted = 0;
  for (let f = 0; f < counts.length; f += 1) {
    if (counts[f]) weighted += (WEIGHTS[f] * counts[f]) / doc.norms[f];
  }
  return (idf * weighted * (K1 + 1)) / (weighted + K1);
}

function phraseMultiplier(
  doc: PreparedDoc,
  phrase: string[],
  prefixMode: boolean
): number {
  if (phrase.length < 2) return 1;
  const needle = ` ${phrase.join(' ')}${prefixMode ? '' : ' '}`;
  let best = 0;
  FIELDS.forEach((field, f) => {
    if (doc.phraseText[f].includes(needle))
      best = Math.max(best, PHRASE_BOOST[field]);
  });
  return 1 + best;
}

/** Decides whether a word in displayed text should be highlighted. */
type SpanMatcher = (span: TokenSpan) => string | null;

function makeMatcher(clauses: Clause[], prefix: string | null): SpanMatcher {
  const exact = new Map<string, string>();
  for (const clause of clauses) {
    for (const alt of clause.alternatives)
      if (alt.weight === 1) exact.set(alt.term, clause.key);
  }
  const prefixKey = prefix ? stem(prefix) : null;
  return (span) => {
    const hit = exact.get(span.stem);
    if (hit) return hit;
    if (prefix && prefixKey && span.token.startsWith(prefix)) return prefixKey;
    return null;
  };
}

/** Cached word spans of a displayed field. */
function spansOf(
  prepared: PreparedDoc,
  field: 'title' | 'excerpt' | 'body'
): TokenSpan[] {
  let spans = prepared.spans[field];
  if (!spans) {
    spans = tokenSpans(prepared.doc[field]);
    prepared.spans[field] = spans;
  }
  return spans;
}

function highlightsFor(
  spans: TokenSpan[],
  matcher: SpanMatcher
): HighlightRange[] {
  return spans
    .filter((span) => matcher(span) !== null)
    .map((span): HighlightRange => [span.start, span.end]);
}

/** Word-boundary truncation for snippets with no highlighted word. */
function leadSnippet(text: string): SearchSnippet {
  if (text.length <= SNIPPET_LENGTH) return { text, highlights: [] };
  let cut = text.slice(0, SNIPPET_LENGTH - 1);
  const space = cut.lastIndexOf(' ');
  if (space > SNIPPET_LENGTH / 2) cut = cut.slice(0, space);
  return { text: `${cut.replace(/[\s,;:.\-–—]+$/, '')}…`, highlights: [] };
}

/**
 * A ~160-character window of `text` around the densest cluster of matches,
 * cut on word boundaries, with `…` marking removed text and highlight ranges
 * relative to the returned string.
 */
function windowSnippet(
  text: string,
  spans: TokenSpan[],
  matched: Array<{ span: TokenSpan; key: string }>
): SearchSnippet {
  if (text.length <= SNIPPET_LENGTH) {
    return {
      text,
      highlights: matched.map(({ span }) => [span.start, span.end]),
    };
  }

  // Pick the anchor whose window covers the most distinct query words.
  let best = { start: 0, distinct: -1, count: -1 };
  for (const { span } of matched) {
    const start = Math.max(0, span.start - SNIPPET_LEAD);
    const inWindow = matched.filter(
      (m) => m.span.start >= start && m.span.end <= start + SNIPPET_LENGTH
    );
    const distinct = new Set(inWindow.map((m) => m.key)).size;
    if (
      distinct > best.distinct ||
      (distinct === best.distinct && inWindow.length > best.count)
    ) {
      best = { start, distinct, count: inWindow.length };
    }
  }

  // Snap to word boundaries: start at a word, end after a word.
  let start = best.start;
  if (start > 0) {
    // The anchor word itself ends after `start`, so a word is always found.
    start = (spans.find((s) => s.end > start) as TokenSpan).start;
  }
  let end = Math.min(text.length, start + SNIPPET_LENGTH);
  if (end < text.length) {
    const lastWord = [...spans].reverse().find((s) => s.end <= end);
    if (lastWord && lastWord.end > start) end = lastWord.end;
  }

  const lead = start > 0 ? '…' : '';
  const tail = end < text.length ? '…' : '';
  const highlights = matched
    .filter(({ span }) => span.start >= start && span.end <= end)
    .map(
      ({ span }): HighlightRange => [
        span.start - start + lead.length,
        span.end - start + lead.length,
      ]
    );

  return { text: `${lead}${text.slice(start, end)}${tail}`, highlights };
}

function buildSnippet(
  prepared: PreparedDoc,
  matcher: SpanMatcher
): SearchSnippet {
  const { doc } = prepared;
  for (const field of ['body', 'excerpt'] as const) {
    const text = doc[field];
    if (!text) continue;
    const spans = spansOf(prepared, field);
    const matched: Array<{ span: TokenSpan; key: string }> = [];
    for (const span of spans) {
      const key = matcher(span);
      if (key) matched.push({ span, key });
    }
    if (matched.length) return windowSnippet(text, spans, matched);
  }
  return leadSnippet(doc.excerpt || doc.body);
}

function increment<K extends string>(
  counts: Partial<Record<K, number>>,
  key: K
): void {
  // Own keys only: a type named like an Object.prototype member must not collide.
  counts[key] = (Object.hasOwn(counts, key) ? (counts[key] as number) : 0) + 1;
}

/**
 * Searches `documents` for `query`.
 *
 * Returns no hits for an empty or stop-word-only query. A document matches
 * when at least one query word (or the prefix being typed) matches any field.
 */
export function search(
  documents: SearchDocument[],
  query: string,
  options: SearchOptions = {}
): SearchResults {
  const empty: SearchResults = {
    hits: [],
    total: 0,
    facets: { site: {}, type: {} },
  };
  const index = getPrepared(documents);
  const { clauses, analyzed } = buildClauses(
    query,
    index,
    options.prefix ?? false
  );
  if (!clauses.length) return empty;

  const scored: Array<{ prepared: PreparedDoc; score: number }> = [];
  for (const prepared of index.docs) {
    let total = 0;
    let matchedClauses = 0;
    for (const clause of clauses) {
      let best = 0;
      for (const alt of clause.alternatives) {
        best = Math.max(
          best,
          alt.weight * termScore(prepared, alt.term, alt.idf)
        );
      }
      if (best > 0) {
        matchedClauses += 1;
        total += best;
      }
    }
    if (!matchedClauses) continue;

    const coverage = matchedClauses / clauses.length;
    const score =
      total *
      coverage *
      phraseMultiplier(prepared, analyzed.phrase, analyzed.prefix !== null);
    scored.push({ prepared, score });
  }

  const facets: SearchFacets = { site: {}, type: {} };
  for (const { prepared } of scored) {
    const { site, type } = prepared.doc;
    if (!options.type || type === options.type) increment(facets.site, site);
    if (!options.site || site === options.site) increment(facets.type, type);
  }

  const filtered = scored.filter(
    ({ prepared: { doc } }) =>
      (!options.site || doc.site === options.site) &&
      (!options.type || doc.type === options.type)
  );

  filtered.sort(
    (a, b) =>
      b.score - a.score ||
      b.prepared.time - a.prepared.time ||
      a.prepared.doc.title.localeCompare(b.prepared.doc.title)
  );

  const matcher = makeMatcher(clauses, analyzed.prefix);
  const limit = options.limit ?? DEFAULT_LIMIT;
  const hits = filtered.slice(0, limit).map(
    ({ prepared, score }): SearchHit => ({
      doc: prepared.doc,
      score,
      titleHighlights: highlightsFor(spansOf(prepared, 'title'), matcher),
      snippet: buildSnippet(prepared, matcher),
    })
  );

  return { hits, total: filtered.length, facets };
}
