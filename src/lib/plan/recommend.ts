/**
 * Build Your Plan: answers → a starting plan, following the guided
 * question flow. Only recommends what the
 * visitor can actually buy (persona, region, date); "on request", "let's talk",
 * and "coming soon" items are never recommended, except team wellness, which
 * the visitor asked for directly.
 */

import {
  getOffering,
  isRecommendable,
  offeringStatus,
  tierStatus,
  type OfferingId,
  type Persona,
  type Region,
} from '../offerings';
import type {
  AreaId,
  BodyAnswers,
  BrandWebAnswers,
  IdentityAnswers,
  PlanAddOn,
  PlanAnswers,
  PlanItem,
  PlanSelection,
  StrategyAnswers,
  TeamSize,
  TechAnswers,
} from './types';

/** Area order per persona (question tree, "Area order by persona"). */
export const AREA_ORDER: Record<Persona, AreaId[]> = {
  individual: ['body', 'identity', 'brand-web'],
  solopreneur: ['brand-web', 'tech', 'strategy', 'identity', 'body'],
  organization: ['tech', 'strategy', 'brand-web', 'body'],
};

/**
 * Areas a visitor is asked about, given who and where they are (D-003, D-010,
 * D-014, D-015). Outside the US: brand & web, strategy, and identity, where
 * identity leads only to the book's digital editions (the one Resonance Core
 * product sold abroad).
 */
export function areasFor(persona: Persona, region: Region): AreaId[] {
  return AREA_ORDER[persona].filter((area) => {
    if (region !== 'international') return true;
    return area === 'brand-web' || area === 'strategy' || area === 'identity';
  });
}

/** A typical user count per team size, when the visitor didn't give one. */
const TYPICAL_USERS: Record<TeamSize, number> = {
  '2-10': 5,
  '11-50': 20,
  '51-250': 100,
  '250+': 250,
};

const engaged = (v: 'yes' | 'no' | 'not-sure' | undefined) =>
  v === 'yes' || v === 'not-sure';

type Ctx = { persona: Persona; region: Region; at: Date };

function item(
  ctx: Ctx,
  offeringId: OfferingId,
  tierId: string | undefined,
  extra: Partial<PlanItem> = {}
): PlanItem | undefined {
  const offering = getOffering(offeringId);
  const status = offeringStatus(offering, ctx.persona, ctx.region);
  if (!isRecommendable(status)) return undefined;
  if (tierId) {
    const tier = offering.tiers.find((t) => t.id === tierId);
    if (
      !tier ||
      !isRecommendable(
        tierStatus(offering, tier, ctx.persona, ctx.region, ctx.at)
      )
    ) {
      return undefined;
    }
  }
  return {
    offeringId,
    ...(tierId ? { tierId } : {}),
    ...extra,
    source: 'recommended',
  };
}

function brand(a: BrandWebAnswers, ctx: Ctx): PlanItem[] {
  if (a.need !== 'brand' && a.need !== 'both') return [];
  const needs = a.designNeeds ?? [];
  const tierId =
    needs.includes('website-design') && needs.includes('app-design')
      ? 'premium'
      : a.hasLogo === 'refresh' ||
          needs.includes('custom-artwork') ||
          (needs.includes('style-guide') && a.hasGuidelines !== 'yes')
        ? 'signature'
        : 'starter';
  const addOns: PlanAddOn[] = [];
  if (tierId !== 'premium') {
    if (needs.includes('website-design')) addOns.push({ id: 'website-design' });
    if (needs.includes('app-design')) addOns.push({ id: 'app-design' });
  }
  if (needs.includes('social')) addOns.push({ id: 'social-templates' });
  if (needs.includes('print')) addOns.push({ id: 'print-piece' });
  const design = item(ctx, 'design', tierId, addOns.length ? { addOns } : {});
  return design ? [design] : [];
}

function website(a: BrandWebAnswers, ctx: Ctx): PlanItem[] {
  if (a.need !== 'website' && a.need !== 'both') return [];
  const tierId =
    a.siteType === 'full' || a.siteType === 'store'
      ? 'signature'
      : a.siteType === 'web-app'
        ? 'premium'
        : a.siteType === 'not-sure' && ctx.persona === 'organization'
          ? 'signature'
          : 'starter';
  const features = a.features ?? [];
  const addOns: PlanAddOn[] = [];
  if (a.siteType === 'store') addOns.push({ id: 'online-store' });
  if (
    tierId === 'starter' &&
    (features.includes('blog') || a.updates === 'me')
  ) {
    addOns.push({ id: 'blog-editor' });
  }
  if (features.includes('booking')) addOns.push({ id: 'booking' });
  if (features.includes('payments') && a.siteType !== 'store')
    addOns.push({ id: 'payments' });
  if (features.includes('client-login')) addOns.push({ id: 'client-login' });
  if (features.includes('forms')) addOns.push({ id: 'forms' });
  if (features.includes('connect-tools'))
    addOns.push({ id: 'tool-connection', quantity: 1 });
  if (a.hasWebsite === 'improve' || a.hasWebsite === 'replace')
    addOns.push({ id: 'content-move' });
  const dev = item(ctx, 'development', tierId, addOns.length ? { addOns } : {});
  return dev ? [dev] : [];
}

function tech(a: TechAnswers, ctx: Ctx, teamSize?: TeamSize): PlanItem[] {
  if (!engaged(a.need)) return [];
  const situation = a.situation ?? [];
  const users =
    a.users ??
    (ctx.persona === 'solopreneur'
      ? 1
      : teamSize
        ? TYPICAL_USERS[teamSize]
        : 5);
  const compliance = (a.compliance ?? []).filter((c) => c !== 'none');

  // Only a one-time fix: prepaid hours, not a plan.
  if (situation.length === 1 && situation[0] === 'one-time') {
    const hours = item(ctx, 'it-hours', 'block-5');
    return hours ? [hours] : [];
  }

  const wantsPlan =
    situation.includes('monthly') ||
    situation.includes('security') ||
    a.azure === 'yes' ||
    (a.need === 'yes' && situation.length === 0);
  const brandNew =
    situation.includes('setup') &&
    (a.platform === 'nothing' || a.platform === undefined) &&
    users <= 3;
  const start: PlanAddOn = { id: brandNew ? 'email-setup' : 'assessment' };
  const addOns: PlanAddOn[] = [start];
  if (situation.includes('move')) addOns.push({ id: 'one-time-project' });

  const tierId = !wantsPlan
    ? undefined
    : users >= 21
      ? 'premium'
      : situation.includes('security') || compliance.length > 0
        ? 'signature'
        : 'starter';

  const out: PlanItem[] = [];
  const it = item(ctx, 'it-support', tierId, {
    users,
    ...(a.devices ? { devices: a.devices } : {}),
    addOns,
  });
  if (it) out.push(it);
  if (it?.tierId && a.azure === 'yes') {
    const azure = item(ctx, 'azure-management', 'essentials');
    if (azure) out.push(azure);
  }
  return out;
}

function strategy(a: StrategyAnswers, ctx: Ctx): PlanItem[] {
  if (!engaged(a.need)) return [];
  const out: PlanItem[] = [];
  const audit = item(ctx, 'consulting', 'discovery-audit');
  if (audit) out.push(audit);
  if (a.friction?.includes('processes')) {
    const docs = item(ctx, 'consulting', 'process-documentation');
    if (docs) out.push(docs);
  }
  return out;
}

/** Book format from "How do you like to take things in?" */
export function bookTier(formats: IdentityAnswers['formats']): string {
  const f = new Set(formats ?? []);
  if (f.size === 0 || f.size === 3 || (f.has('listen') && f.size > 1))
    return 'complete-bundle';
  if (f.has('read') && f.has('write')) return 'ebook-workbook';
  if (f.has('listen')) return 'audiobook';
  if (f.has('write')) return 'workbook';
  return 'ebook';
}

function identity(a: IdentityAnswers, ctx: Ctx): PlanItem[] {
  if (!engaged(a.stuck) && !engaged(a.clarity)) return [];
  const book = () => {
    const tierId = a.community ? 'founders-pass' : bookTier(a.formats);
    return (
      item(ctx, 'resonance-core-products', tierId) ??
      item(ctx, 'resonance-core-products', bookTier(a.formats))
    );
  };
  let chosen: PlanItem | undefined;
  switch (a.style) {
    case 'guided':
      chosen =
        a.healthFocus === 'yes' || a.healthFocus === 'partly'
          ? item(ctx, 'identity-in-motion', 'program')
          : item(ctx, 'resonance-core-coaching', 'eight-week');
      break;
    case 'coach':
      chosen = item(
        ctx,
        'resonance-core-coaching',
        a.stuck === 'yes' && a.clarity === 'yes' ? 'twelve-week' : 'eight-week'
      );
      break;
    case 'mentoring':
      chosen = item(ctx, 'mentoring', 'four-session-pack');
      break;
    default:
      chosen = book();
  }
  // Outside the US, guided work falls back to the book (D-014, D-015).
  const result = chosen ?? book();
  return result ? [result] : [];
}

function body(a: BodyAnswers, ctx: Ctx): PlanItem[] {
  if (!engaged(a.need)) return [];
  const local = ctx.region === 'wasatch-front';
  if (a.commitment === 'single' && local) {
    const single = item(ctx, 'personal-training', 'single-session', {
      quantity: 1,
    });
    if (single) return [single];
  }
  const inPerson = local && (a.mode === 'in-person' || a.mode === 'both');
  const muscle = a.goal === 'muscle';
  const tierId = muscle
    ? inPerson
      ? 'hybrid-hypertrophy'
      : 'online-hypertrophy'
    : inPerson
      ? 'hybrid-pt'
      : 'online-pt-only';
  const addOns: PlanAddOn[] =
    !muscle && a.nutrition === 'yes' ? [{ id: 'advanced-nutrition' }] : [];
  const pt = item(ctx, 'personal-training', tierId, {
    term: 'month-to-month',
    ...(addOns.length ? { addOns } : {}),
  });
  return pt ? [pt] : [];
}

/** The recommended starting plan for a set of answers. */
export function recommend(
  answers: PlanAnswers,
  at: Date = new Date()
): PlanSelection {
  const ctx: Ctx = { persona: answers.persona, region: answers.region, at };
  const areas = areasFor(answers.persona, answers.region);
  const items: PlanItem[] = [];

  for (const area of areas) {
    switch (area) {
      case 'brand-web':
        if (answers.brandWeb) {
          items.push(
            ...brand(answers.brandWeb, ctx),
            ...website(answers.brandWeb, ctx)
          );
        }
        break;
      case 'tech':
        if (answers.tech && answers.persona !== 'individual') {
          items.push(...tech(answers.tech, ctx, answers.teamSize));
        }
        break;
      case 'strategy':
        if (answers.strategy && answers.persona !== 'individual') {
          items.push(...strategy(answers.strategy, ctx));
        }
        break;
      case 'identity':
        if (answers.identity && answers.persona !== 'organization') {
          items.push(...identity(answers.identity, ctx));
        }
        break;
      case 'body':
        if (answers.persona === 'organization') {
          // Team wellness is "let's talk" (D-005): added because they asked.
          if (answers.teamWellness && answers.region !== 'international') {
            items.push({
              offeringId: 'corporate-wellness',
              tierId: 'program',
              source: 'recommended',
            });
          }
        } else if (answers.body) {
          items.push(...body(answers.body, ctx));
        }
        break;
    }
  }

  const hasProject = items.some(
    (i) => i.offeringId === 'design' || i.offeringId === 'development'
  );
  return {
    items,
    ...(answers.brandWeb?.timing === 'asap' && hasProject
      ? { rush: true }
      : {}),
  };
}
