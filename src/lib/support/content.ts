import type { PortableBlock } from './types';

/** Reading speed used for the "N min read" line. */
export const WORDS_PER_MINUTE = 200;

/** Plain text of the portable text blocks: block text, callout text and image captions. */
export function plainText(blocks: PortableBlock[] | null | undefined): string {
  if (!Array.isArray(blocks)) return '';
  const parts: string[] = [];
  for (const block of blocks) {
    if (block._type === 'block') {
      parts.push(spansText(block.children));
    } else if (block._type === 'supportCallout') {
      parts.push(plainText(block.body as PortableBlock[]));
    } else if (block._type === 'image' && typeof block.caption === 'string') {
      parts.push(block.caption);
    }
  }
  return parts.filter(Boolean).join('\n');
}

function spansText(children: unknown): string {
  if (!Array.isArray(children)) return '';
  return children
    .map((c) => (c && typeof (c as { text?: unknown }).text === 'string' ? (c as { text: string }).text : ''))
    .join('');
}

/** Whole minutes to read the body, never less than 1. */
export function readMinutes(blocks: PortableBlock[] | null | undefined): number {
  const words = plainText(blocks).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export interface Heading {
  id: string;
  text: string;
  /** The block's _key, so the renderer can look up the id. */
  key: string;
}

/**
 * Level-2 headings in order, each with a unique, URL-safe id. Duplicate or
 * empty heading text still gets a distinct id.
 */
export function headingsOf(blocks: PortableBlock[] | null | undefined): Heading[] {
  if (!Array.isArray(blocks)) return [];
  const used = new Set<string>();
  const out: Heading[] = [];
  blocks.forEach((block, index) => {
    if (block._type !== 'block' || block.style !== 'h2') return;
    const text = spansText(block.children).trim();
    if (!text) return;
    const base =
      text
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'section';
    let id = base;
    for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
    used.add(id);
    out.push({ id, text, key: block._key ?? String(index) });
  });
  return out;
}

/** "Oct 9, 2026" for a YYYY-MM-DD date, independent of the build machine's time zone. */
export function formatDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(date);
}
