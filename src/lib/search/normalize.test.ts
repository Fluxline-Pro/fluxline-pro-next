import fs from 'fs';
import path from 'path';
import {
  STOP_WORDS,
  analyzeQuery,
  foldText,
  stem,
  tokenSpans,
  tokenize,
} from './normalize';

describe('foldText', () => {
  it('lowercases ASCII text', () => {
    expect(foldText('DRIVE Model')).toBe('drive model');
  });

  it('strips diacritics and expands compatibility characters', () => {
    expect(foldText('Résonance Café')).toBe('resonance cafe');
    expect(foldText('ﬁne')).toBe('fine');
  });
});

describe('tokenSpans', () => {
  it('returns folded words with offsets into the ORIGINAL text, and their stems', () => {
    const text = 'Résumé — Framework™ models';
    const spans = tokenSpans(text);
    expect(spans.map((s) => s.token)).toEqual([
      'resume',
      'framework',
      'models',
    ]);
    expect(spans.map((s) => text.slice(s.start, s.end))).toEqual([
      'Résumé',
      'Framework',
      'models',
    ]);
    expect(spans[2].stem).toBe('model');
  });

  it('returns nothing for text without letters or digits', () => {
    expect(tokenSpans('— … ™ !')).toEqual([]);
  });
});

describe('tokenize', () => {
  it('splits on punctuation and never fuses symbols into words', () => {
    expect(tokenize('Next.js 16')).toEqual(['next', 'js', '16']);
    expect(tokenize('The Resonance Core Framework™')).toEqual([
      'the',
      'resonance',
      'core',
      'framework',
    ]);
  });
});

describe('stem', () => {
  it.each([
    // plurals
    ['models', 'model'],
    ['stories', 'story'],
    ['classes', 'class'],
    ['boxes', 'box'],
    ['watches', 'watch'],
    ['wishes', 'wish'],
    // words that only look plural
    ['class', 'class'],
    ['focus', 'focus'],
    ['analysis', 'analysis'],
    // -ing
    ['coaching', 'coach'],
    ['building', 'build'],
    ['running', 'run'],
    ['falling', 'fall'],
    ['thing', 'thing'],
    ['string', 'string'],
    // -ed / -ied
    ['aligned', 'align'],
    ['planned', 'plan'],
    ['applied', 'apply'],
    ['need', 'need'],
    ['shred', 'shred'],
    // short words and numbers are untouched
    ['bus', 'bus'],
    ['2025s', '2025s'],
    // -eed words are not past tenses, and short bases are kept
    ['speed', 'speed'],
    ['proceed', 'proceed'],
    ['embed', 'embed'],
  ])('%s → %s', (word, expected) => {
    expect(stem(word)).toBe(expected);
  });

  // Plural queries used to miss ("buildings" → 0 results).
  it.each([
    ['buildings', 'building', 'build'],
    ['meetings', 'meeting', 'meet'],
    ['feelings', 'feeling', 'feel'],
    ['speeds', 'speed'],
    ['needs', 'needed', 'need'],
    ['embedding', 'embedded', 'embed'],
    ['proceedings', 'proceeding', 'proceed'],
    ['studies', 'studied', 'study'],
  ])('puts %s and its family on one key', (...family) => {
    expect(new Set(family.map(stem)).size).toBe(1);
  });

  it('is idempotent over every word in the blog content', () => {
    const postsDir = path.join(process.cwd(), 'public', 'blog', 'posts');
    const words = new Set<string>();
    for (const slug of fs.readdirSync(postsDir)) {
      const markdownDir = path.join(postsDir, slug, 'markdown');
      if (!fs.existsSync(markdownDir)) continue;
      for (const file of fs.readdirSync(markdownDir)) {
        const text = fs.readFileSync(path.join(markdownDir, file), 'utf8');
        for (const token of tokenize(text)) words.add(token);
      }
    }
    expect(words.size).toBeGreaterThan(1000);
    const unstable = [...words].filter((w) => stem(stem(w)) !== stem(w));
    expect(unstable).toEqual([]);
  });
});

describe('analyzeQuery', () => {
  it('returns unique stemmed terms without stop words', () => {
    expect(analyzeQuery('The models and the model').terms).toEqual(['model']);
  });

  it('treats the last word as a prefix while the user is still typing', () => {
    expect(analyzeQuery('design sys').prefix).toBe('sys');
    expect(analyzeQuery('accessib').prefix).toBe('accessib');
  });

  it('does not treat a finished word as a prefix', () => {
    expect(analyzeQuery('design sys ').prefix).toBeNull();
    expect(analyzeQuery('design.').prefix).toBeNull();
  });

  it('never uses stop words or words under 3 letters as a prefix', () => {
    expect(analyzeQuery('window of').prefix).toBeNull();
    expect(analyzeQuery('drive m').prefix).toBeNull();
    expect(analyzeQuery('ai').prefix).toBeNull();
    expect(analyzeQuery('art').prefix).toBe('art');
  });

  it('keeps every word, stop words included, for phrase matching', () => {
    expect(analyzeQuery('Window of Choice').phrase).toEqual([
      'window',
      'of',
      'choice',
    ]);
  });

  it('yields nothing for empty or stop-word-only queries', () => {
    expect(analyzeQuery('')).toEqual({ terms: [], prefix: null, phrase: [] });
    expect(analyzeQuery('the and of').terms).toEqual([]);
  });

  it('exposes the stop-word list', () => {
    expect(STOP_WORDS.has('the')).toBe(true);
    expect(STOP_WORDS.has('drive')).toBe(false);
  });
});

describe('stem: termination', () => {
  it('settles however many suffixes are stacked', () => {
    const word = 'editededededed';
    expect(stem(stem(word))).toBe(stem(word));
  });
});
