/**
 * Answers ⇄ a compact, URL-safe string, so a plan can live in a link.
 * Links are untrusted input: decoding rebuilds the answers
 * through the question definitions, keeping only values the questions offer.
 */

import { OFFERINGS, type CommitmentTerm } from '../offerings';
import {
  ABOUT_QUESTIONS,
  ALL_QUESTIONS,
  activeQuestions,
  type FlowAnswers,
} from './flow';
import type { PlanItem, PlanSelection } from './types';

const VERSION = 'v1';

/**
 * JSON with every non-ASCII character escaped (\uXXXX), so it's plain ASCII
 * and safe for btoa. Answers are question ids and option values, which are
 * ASCII anyway; this is a guarantee, not a conversion.
 */
function asciiJson(value: unknown): string {
  return JSON.stringify(value).replace(
    /[\u0080-\uffff]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`
  );
}

function toBase64Url(ascii: string): string {
  return btoa(ascii).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  return atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
}

/** Encodes answers for a URL (only questions that have answers are kept). */
export function encodeAnswers(answers: FlowAnswers): string {
  const compact: Record<string, unknown> = {};
  for (const q of ALL_QUESTIONS) {
    const value = q.get(answers);
    if (value === undefined || (Array.isArray(value) && value.length === 0))
      continue;
    compact[q.id] = value;
  }
  return `${VERSION}.${toBase64Url(asciiJson(compact))}`;
}

/**
 * Decodes answers from a URL value. Returns undefined for anything that isn't
 * a valid link; drops individual values the questions don't offer.
 */
export function decodeAnswers(
  encoded: string | null | undefined
): FlowAnswers | undefined {
  if (!encoded) return undefined;
  const [version, payload] = encoded.split('.', 2);
  if (version !== VERSION || !payload) return undefined;

  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(payload));
  } catch {
    return undefined;
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const values = raw as Record<string, unknown>;

  // About-you questions first: the persona decides which areas exist.
  const ordered = [
    ...ABOUT_QUESTIONS,
    ...ALL_QUESTIONS.filter((q) => !ABOUT_QUESTIONS.includes(q)),
  ];

  let answers: FlowAnswers = {};
  for (const q of ordered) {
    const value = values[q.id];
    // Keep only answers to questions that would be asked, given the answers
    // so far: the right persona and region, and a follow-up needs its gate.
    if (value === undefined) continue;
    if (
      q.area === 'about'
        ? !q.applies(answers)
        : !activeQuestions(answers).includes(q)
    )
      continue;
    switch (q.kind) {
      case 'single': {
        const allowed = q.options(answers).map((o) => o.value);
        if (typeof value === 'string' && allowed.includes(value)) {
          answers = q.set(answers, value);
        }
        break;
      }
      case 'multi': {
        if (!Array.isArray(value)) break;
        const allowed = new Set(q.options(answers).map((o) => o.value));
        const kept = [
          ...new Set(
            value.filter(
              (v): v is string => typeof v === 'string' && allowed.has(v)
            )
          ),
        ];
        if (kept.length) answers = q.set(answers, kept);
        break;
      }
      case 'number': {
        if (typeof value !== 'number' || !Number.isFinite(value)) break;
        answers = q.set(
          answers,
          Math.min(q.max, Math.max(q.min, Math.round(value)))
        );
        break;
      }
    }
  }
  return answers;
}

/* ------------------------------------------------------------------ */
/* The plan itself: items, choices, rush, and promo code               */
/* ------------------------------------------------------------------ */

type CompactItem = {
  o: string;
  t?: string;
  m?: string;
  q?: number;
  u?: number;
  d?: number;
  a?: [string, number?][];
  s?: 'r' | 's' | 'v';
};

const SOURCES = { recommended: 'r', suggested: 's', visitor: 'v' } as const;
const SOURCE_FROM = { r: 'recommended', s: 'suggested', v: 'visitor' } as const;

/** Encodes a plan for a URL. */
export function encodeSelection(selection: PlanSelection): string {
  const compact = {
    i: selection.items.map((item): CompactItem => {
      const c: CompactItem = { o: item.offeringId };
      if (item.tierId) c.t = item.tierId;
      if (item.term) c.m = item.term;
      if (item.quantity !== undefined) c.q = item.quantity;
      if (item.users !== undefined) c.u = item.users;
      if (item.devices !== undefined) c.d = item.devices;
      if (item.addOns?.length) {
        c.a = item.addOns.map((a) =>
          a.quantity !== undefined ? [a.id, a.quantity] : [a.id]
        );
      }
      c.s = SOURCES[item.source];
      return c;
    }),
    ...(selection.rush ? { r: 1 } : {}),
    ...(selection.promoCode?.trim()
      ? { c: selection.promoCode.trim().toUpperCase() }
      : {}),
  };
  return `${VERSION}.${toBase64Url(asciiJson(compact))}`;
}

const TERMS: CommitmentTerm[] = [
  'month-to-month',
  '3-month',
  '6-month',
  '12-month',
];
const int = (v: unknown, min: number, max: number): number | undefined =>
  typeof v === 'number' && Number.isFinite(v)
    ? Math.min(max, Math.max(min, Math.round(v)))
    : undefined;

/**
 * Decodes a plan from a URL value. Unknown offerings, tiers, terms, and
 * add-ons are dropped; numbers are clamped. Availability for the visitor is
 * checked later by the estimate (which explains anything it removes).
 */
export function decodeSelection(
  encoded: string | null | undefined
): PlanSelection | undefined {
  if (!encoded) return undefined;
  const [version, payload] = encoded.split('.', 2);
  if (version !== VERSION || !payload) return undefined;
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(payload));
  } catch {
    return undefined;
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const value = raw as { i?: unknown; r?: unknown; c?: unknown };
  if (!Array.isArray(value.i)) return undefined;

  const items: PlanItem[] = [];
  for (const entry of value.i.slice(0, 40)) {
    if (!entry || typeof entry !== 'object') continue;
    const c = entry as Record<string, unknown>;
    const offering = OFFERINGS.find((o) => o.id === c.o);
    if (!offering) continue;
    const item: PlanItem = {
      offeringId: offering.id,
      // Own keys only: link data must not reach built-ins like "constructor".
      source:
        typeof c.s === 'string' && Object.hasOwn(SOURCE_FROM, c.s)
          ? SOURCE_FROM[c.s as keyof typeof SOURCE_FROM]
          : 'visitor',
    };
    if (typeof c.t === 'string') {
      if (!offering.tiers.some((t) => t.id === c.t)) continue;
      item.tierId = c.t;
    }
    if (typeof c.m === 'string' && TERMS.includes(c.m as CommitmentTerm)) {
      item.term = c.m as CommitmentTerm;
    }
    const q = int(c.q, 1, 99);
    if (q !== undefined) item.quantity = q;
    const u = int(c.u, 1, 500);
    if (u !== undefined) item.users = u;
    const d = int(c.d, 1, 500);
    if (d !== undefined) item.devices = d;
    if (Array.isArray(c.a)) {
      const addOns = c.a
        .filter(
          (a): a is unknown[] => Array.isArray(a) && typeof a[0] === 'string'
        )
        .filter((a) => offering.addOns?.some((x) => x.id === a[0]))
        .map((a) => {
          const qty = int(a[1], 1, 500);
          return qty !== undefined
            ? { id: a[0] as string, quantity: qty }
            : { id: a[0] as string };
        });
      if (addOns.length) item.addOns = addOns;
    }
    if (!item.tierId && !item.addOns?.length) continue;
    items.push(item);
  }

  const selection: PlanSelection = { items };
  if (value.r === 1) selection.rush = true;
  const code =
    typeof value.c === 'string' ? value.c.trim().toUpperCase() : undefined;
  if (code && /^[A-Z0-9]{1,32}$/.test(code)) selection.promoCode = code;
  return selection;
}
