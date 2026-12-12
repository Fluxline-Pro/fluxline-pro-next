/**
 * Markdown → plain text for the search index.
 *
 * Hand-rolled on purpose (no new dependencies). It only has to produce
 * searchable words, not faithful rendering, so it favours dropping noise:
 * fenced code, HTML tags, link targets, table syntax and emphasis markers all
 * go; the readable text stays. Input may use CRLF (this repo's content does).
 */

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '©',
  reg: '®',
  trade: '™',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
};

function decodeEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (match, entity: string) => {
      if (entity[0] === '#') {
        const code =
          entity[1].toLowerCase() === 'x'
            ? parseInt(entity.slice(2), 16)
            : parseInt(entity.slice(1), 10);
        // Only real Unicode scalar values: an out-of-range or surrogate code
        // would throw (and fail the build) or produce broken text.
        const valid =
          Number.isFinite(code) &&
          code > 0 &&
          code <= 0x10ffff &&
          (code < 0xd800 || code > 0xdfff);
        return valid ? String.fromCodePoint(code) : match;
      }
      return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    }
  );
}

/** Removes inline Markdown/HTML syntax from a single line, keeping its text. */
function stripInline(line: string): string {
  return (
    line
      // Images: keep alt text. Links: keep link text.
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      // Reference-style links and footnote markers.
      .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
      .replace(/\[\^[^\]]+\]/g, '')
      // Autolinks <https://…> and bare HTML tags.
      .replace(/<(https?:[^>\s]+)>/g, '$1')
      .replace(/<\/?[a-zA-Z][^>]*>/g, ' ')
      // Inline code: keep the code text, drop the backticks.
      .replace(/`([^`]*)`/g, '$1')
      // Emphasis / strikethrough markers. Underscores only at word edges so
      // snake_case identifiers survive.
      .replace(/(\*\*|__|~~)(.+?)\1/g, '$2')
      .replace(/\*([^*\s][^*]*?)\*/g, '$1')
      .replace(/(^|[\s(])_([^_\s][^_]*?)_(?=[\s).,;:!?]|$)/g, '$1$2')
      .replace(/[*]{2,}|~~/g, '')
  );
}

/**
 * Converts Markdown (with optional inline HTML) to a single line of plain
 * text: paragraphs, list items, table cells and headings are joined with
 * spaces; fenced code blocks, HTML comments, link targets and syntax are
 * removed; entities are decoded before markup is stripped.
 */
export function markdownToText(markdown: string): string {
  const withoutBlocks = markdown
    .replace(/\r\n?/g, '\n')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    // Fenced code blocks (``` or ~~~), including their contents.
    .replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, ' ')
    // <script>/<style> elements, including their contents.
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ');

  const lines = withoutBlocks.split('\n').map((raw) => {
    // Decode entities first, so encoded markup (&lt;div&gt;) is stripped like
    // real markup instead of surviving as literal tags.
    let line = decodeEntities(raw).trim();
    // Thematic breaks and setext underlines.
    if (/^([-*_=])(\s*\1){2,}$/.test(line)) return '';
    // Table delimiter rows: | --- | :---: |
    if (/^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(line)) return '';
    line = line
      .replace(/^#{1,6}\s+/, '') // ATX heading marker
      .replace(/\s+#+\s*$/, '') // closing heading hashes
      .replace(/^(>\s*)+/, '') // blockquotes
      .replace(/^([-*+]|\d+[.)])\s+(\[[ xX]\]\s+)?/, '') // list items / task boxes
      .replace(/^\[[^\]]+\]:\s+\S+.*$/, ''); // reference-link definitions
    // Table rows: keep cell text.
    if (line.startsWith('|'))
      line = line.replace(/^\||\|$/g, '').replace(/\s*\|\s*/g, ' ');
    return stripInline(line);
  });

  return (
    lines
      .join(' ')
      .replace(/\s+/g, ' ')
      // Tags replaced by spaces can leave "word , word" — close those gaps.
      .replace(/\s+([,.;:!?)\]])/g, '$1')
      .replace(/([(\[])\s+/g, '$1')
      .trim()
  );
}

/**
 * The text of every h2 and h3 ATX heading (`## …`, `### …`), in order, with
 * inline syntax removed. Headings inside fenced code blocks are ignored.
 */
export function extractHeadings(markdown: string): string[] {
  const headings: string[] = [];
  let fence: string | null = null;

  for (const raw of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    const fenceMatch = raw.match(/^[ \t]*(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (fence === null) fence = fenceMatch[1];
      else if (
        fenceMatch[1][0] === fence[0] &&
        fenceMatch[1].length >= fence.length
      )
        fence = null;
      continue;
    }
    if (fence !== null) continue;

    const heading = raw.match(
      /^[ \t]{0,3}#{2,3}[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/
    );
    if (heading) {
      const text = decodeEntities(stripInline(heading[1]))
        .replace(/\s+/g, ' ')
        .trim();
      if (text) headings.push(text);
    }
  }

  return headings;
}

/**
 * Shortens text to at most `max` characters, cutting at the last word boundary
 * when one exists in the second half of the window (otherwise a hard cut). Adds `…` only when `ellipsis` is
 * set (the ellipsis counts toward `max`).
 */
export function truncateText(
  text: string,
  max: number,
  ellipsis = false
): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;

  const limit = ellipsis ? max - 1 : max;
  let cut = clean.slice(0, limit);
  const lastSpace = cut.lastIndexOf(' ');
  if (lastSpace >= limit * 0.5) cut = cut.slice(0, lastSpace);
  cut = cut.replace(/[\s,;:.\-–—]+$/, '');

  return ellipsis ? `${cut}…` : cut;
}
