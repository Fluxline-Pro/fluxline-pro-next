/**
 * Text normalization for ecosystem search.
 *
 * The same pipeline runs over indexed text (engine.ts, via tokenSpans) and
 * over queries (analyzeQuery) so they meet in the middle: fold (lowercase +
 * strip diacritics) → tokenize → drop stop words → light suffix folding
 * ("stem"). Hand-rolled on purpose: no dependencies.
 */

/** Common English words that carry no search meaning on their own. */
export const STOP_WORDS: ReadonlySet<string> = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'but',
  'by',
  'for',
  'from',
  'has',
  'have',
  'how',
  'i',
  'if',
  'in',
  'into',
  'is',
  'it',
  'its',
  'me',
  'my',
  'of',
  'on',
  'or',
  'our',
  's',
  'so',
  'that',
  'the',
  'their',
  'them',
  'then',
  'there',
  'these',
  'they',
  'this',
  'to',
  'us',
  'was',
  'we',
  'were',
  'what',
  'when',
  'where',
  'which',
  'who',
  'why',
  'will',
  'with',
  'you',
  'your',
]);

const ASCII = /^[\x00-\x7f]*$/;

/** Lowercases and strips diacritics/compatibility forms ("Résumé™" → "resumetm"). */
export function foldText(text: string): string {
  // Fast path: most indexed text is ASCII, where folding is just lowercasing.
  if (ASCII.test(text)) return text.toLowerCase();
  return text
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase();
}

/** A word in the original text and where it sits. */
export interface TokenSpan {
  /** Folded form of the word. */
  token: string;
  /** Offset of the word in the ORIGINAL (unfolded) text. */
  start: number;
  end: number;
  /** {@link stem} of `token`. */
  stem: string;
}

const WORD = /[\p{L}\p{N}]+/gu;

/** Words of `text` with their original offsets (used for highlighting). */
export function tokenSpans(text: string): TokenSpan[] {
  const spans: TokenSpan[] = [];
  for (const match of text.matchAll(WORD)) {
    const start = Number(match.index); // always set by matchAll
    const folded = foldText(match[0]);
    // Folding can split a compatibility character into several words' worth of
    // letters; keep only the letters and digits.
    const token = folded.replace(/[^\p{L}\p{N}]+/gu, '');
    if (token)
      spans.push({
        token,
        start,
        end: start + match[0].length,
        stem: stem(token),
      });
  }
  return spans;
}

/**
 * Folded words of `text`, in order (stop words included). Words are split on
 * the ORIGINAL text before folding, so a symbol such as ™ never fuses into a
 * word ("Framework™" → "framework", not "frameworktm").
 */
export function tokenize(text: string): string[] {
  return tokenSpans(text).map((span) => span.token);
}

const VOWEL = /[aeiouy]/;
const DOUBLE_CONSONANT = /([b-df-hj-np-tv-z])\1$/;

/** Undoes consonant doubling left behind by -ing/-ed ("runn" → "run"). */
function undouble(stemmed: string): string {
  return DOUBLE_CONSONANT.test(stemmed) && !/(ll|ss|zz|ff)$/.test(stemmed)
    ? stemmed.slice(0, -1)
    : stemmed;
}

/** Plural forms: "studies" → "study", "boxes" → "box", "models" → "model". */
function stripPlural(token: string): string {
  if (token.endsWith('ies') && token.length > 4)
    return `${token.slice(0, -3)}y`;
  if (token.endsWith('sses')) return token.slice(0, -2);
  if (/(x|z|ch|sh)es$/.test(token)) return token.slice(0, -2);
  if (token.endsWith('s') && !/(ss|us|is)$/.test(token))
    return token.slice(0, -1);
  return token;
}

/** -ing / -ed forms: "coaching" → "coach", "aligned" → "align", "running" → "run". */
function stripVerbal(token: string): string {
  if (token.endsWith('ing') && token.length > 5) {
    const base = token.slice(0, -3);
    if (base.length >= 3 && VOWEL.test(base)) return undouble(base);
  }
  if (token.endsWith('ied') && token.length > 4)
    return `${token.slice(0, -3)}y`;
  // "-eed" words ("speed", "proceed", "need") are not past tenses.
  if (token.endsWith('ed') && !token.endsWith('eed')) {
    const base = token.slice(0, -2);
    if (base.length >= 4 && VOWEL.test(base)) return undouble(base);
  }
  return token;
}

/** One pass: the plural rule, then the -ing/-ed rule on what is left. */
function stemOnce(token: string): string {
  if (token.length <= 3 || /\d/.test(token)) return token;
  return stripVerbal(stripPlural(token));
}

/**
 * Light, predictable suffix folding: plural and -ing/-ed forms only, so
 * "buildings" ≈ "building" ≈ "build" and "meetings" ≈ "meeting" ≈ "meet".
 *
 * Idempotent (`stem(stem(w)) === stem(w)`): passes repeat until the word stops
 * changing, so every inflection of a word family lands on the same key. It
 * never touches words of 3 letters or fewer, and only strips -ing/-ed when a
 * long enough stem with a vowel remains.
 */
export function stem(token: string): string {
  // Each pass that changes the word shortens it, so this always ends.
  let current = token;
  let next = stemOnce(current);
  while (next !== current) {
    current = next;
    next = stemOnce(current);
  }
  return current;
}

/** Shortest word that expands as a type-ahead prefix ("ai" and "hr" stay exact). */
export const MIN_PREFIX_LENGTH = 3;

export interface AnalyzedQuery {
  /** Unique stemmed terms, in query order (stop words removed). */
  terms: string[];
  /**
   * The unstemmed last word when the query does not end in whitespace — the
   * word the user is still typing — so it can also match as a prefix.
   */
  prefix: string | null;
  /** Folded words of the whole query (stop words kept), for phrase matching. */
  phrase: string[];
}

/** Query-side analysis. An empty or stop-word-only query yields no terms. */
export function analyzeQuery(query: string): AnalyzedQuery {
  const phrase = tokenize(query);
  const terms: string[] = [];
  for (const token of phrase) {
    if (STOP_WORDS.has(token)) continue;
    const stemmed = stem(token);
    if (!terms.includes(stemmed)) terms.push(stemmed);
  }

  const last = phrase[phrase.length - 1];
  const stillTyping = /[\p{L}\p{N}]$/u.test(query);
  const prefix =
    stillTyping &&
    last &&
    !STOP_WORDS.has(last) &&
    last.length >= MIN_PREFIX_LENGTH
      ? last
      : null;

  return { terms, prefix, phrase };
}
