import {
  extractHeadings,
  markdownToText,
  truncateText,
} from './markdownToText';

describe('markdownToText', () => {
  it('handles CRLF input and joins blocks into one line', () => {
    expect(
      markdownToText('# Title\r\n\r\nFirst paragraph.\r\nSecond line.')
    ).toBe('Title First paragraph. Second line.');
  });

  it('drops fenced code blocks with their contents', () => {
    const md =
      'Before.\n\n```tsx\nconst x = <div>{y}</div>;\n```\n\n~~~\nraw\n~~~\nAfter.';
    expect(markdownToText(md)).toBe('Before. After.');
  });

  it('keeps link and image text but not their targets', () => {
    expect(
      markdownToText(
        'See [the framework](/resonance-core-framework/) and ![a chart](/x.png).'
      )
    ).toBe('See the framework and a chart.');
  });

  it('strips emphasis, strikethrough and inline code markers', () => {
    expect(
      markdownToText('**Bold**, __also__, *em*, _em_, ~~old~~ and `code`.')
    ).toBe('Bold, also, em, em, old and code.');
  });

  it('keeps snake_case identifiers intact', () => {
    expect(markdownToText('Set snake_case_value here.')).toBe(
      'Set snake_case_value here.'
    );
  });

  it('strips HTML tags, comments and script elements, closing punctuation gaps', () => {
    expect(
      markdownToText(
        '<strong>identity work</strong>, <em>narrative work</em><!-- note --><br />' +
          '<script>alert(1)</script> done.'
      )
    ).toBe('identity work, narrative work done.');
  });

  it('removes list, blockquote and task markers', () => {
    expect(
      markdownToText(
        '- one\n* two\n+ three\n1. four\n2) five\n> quoted\n- [x] task'
      )
    ).toBe('one two three four five quoted task');
  });

  it('flattens tables to their cell text', () => {
    const md = '| Table | Owner |\n| --- | :---: |\n| Users | account |';
    expect(markdownToText(md)).toBe('Table Owner Users account');
  });

  it('drops thematic breaks and setext underlines', () => {
    expect(markdownToText('One\n\n---\n\nTwo\n===\n***\nThree')).toBe(
      'One Two Three'
    );
  });

  it('decodes named and numeric entities', () => {
    expect(
      markdownToText('Tom &amp; Jerry &copy; &#8212; &#x2122; &unknown;')
    ).toBe('Tom & Jerry © — ™ &unknown;');
  });

  it('keeps out-of-range and surrogate numeric entities instead of throwing', () => {
    expect(markdownToText('a &#99999999; b &#xD800; c')).toBe(
      'a &#99999999; b &#xD800; c'
    );
  });

  it('strips encoded markup instead of turning it into literal tags', () => {
    expect(markdownToText('&lt;div&gt;hello&lt;/div&gt; world')).toBe(
      'hello world'
    );
  });

  it('keeps encoded comparison signs that are spaced like prose', () => {
    expect(markdownToText('a &lt; b and c &gt; d')).toBe('a < b and c > d');
    // Known trade-off of decoding before stripping tags: unspaced encoded
    // brackets read as a tag and their words are dropped.
    expect(markdownToText('x &lt;y and z&gt; w')).toBe('x w');
  });

  it('drops reference-link definitions and footnote markers', () => {
    expect(
      markdownToText('Text[^1] and [ref][a].\n\n[a]: https://example.com')
    ).toBe('Text and ref.');
  });

  it('returns an empty string for empty input', () => {
    expect(markdownToText('')).toBe('');
  });
});

describe('extractHeadings', () => {
  it('returns h2 and h3 text only, in order, without syntax', () => {
    const md = '# H1\n## Two **bold**\n### Three ##\n#### Four\nBody';
    expect(extractHeadings(md)).toEqual(['Two bold', 'Three']);
  });

  it('ignores headings inside fenced code blocks', () => {
    const md = '## Real\n```md\n## Not a heading\n```\n## Also real';
    expect(extractHeadings(md)).toEqual(['Real', 'Also real']);
  });

  it('handles CRLF input', () => {
    expect(extractHeadings('## One\r\n### Two\r\n')).toEqual(['One', 'Two']);
  });
});

describe('truncateText', () => {
  it('returns short text unchanged (whitespace collapsed)', () => {
    expect(truncateText('  a   b  ', 10)).toBe('a b');
  });

  it('cuts at a word boundary within the limit', () => {
    const out = truncateText('alpha beta gamma delta', 15);
    expect(out).toBe('alpha beta');
    expect(out.length).toBeLessThanOrEqual(15);
  });

  it('counts the ellipsis toward the limit', () => {
    const out = truncateText('alpha beta gamma delta epsilon', 20, true);
    expect(out.endsWith('…')).toBe(true);
    expect(out.length).toBeLessThanOrEqual(20);
  });

  it('hard-cuts when no word boundary is near the limit', () => {
    expect(truncateText('abcdefghijklmnopqrstuvwxyz', 10)).toBe('abcdefghij');
  });
});
