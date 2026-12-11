/**
 * Build Your Plan: contextual suggestions. The accepted rules, with these
 * manners:
 * - at most 2 at a time, each with a one-line "why";
 * - never anything the visitor can't buy (persona, region, date) or that's
 *   only "on request" (D-006);
 * - cross-domain (body or identity) suggestions only for individuals and
 *   solopreneurs (rule 15 is solopreneur-only);
 * - ordered best fit → recurring revenue → framework adoption.
 */

import {
  addOnApplies,
  describePrice,
  formatPrice,
  formatUsd,
  resolvePrice,
  getOffering,
  isRecommendable,
  offeringStatus,
  PREORDER_ENDS,
  tierStatus,
  type OfferingId,
} from '../offerings';
import { LAUNCH_KIT_PRICE, launchKitNormalPrice } from './savings';
import type {
  ItemRef,
  PlanContext,
  PlanItem,
  PlanSelection,
  Suggestion,
  SuggestionAction,
} from './types';

export const MAX_SUGGESTIONS = 2;

/**
 * Rule order: best fit, then recurring revenue, then framework adoption.
 * Rule 18 (the Launch Kit nudge) and rules 19–23 (book and pass savings)
 * lead the fit rules: they save the visitor money on what they've already
 * chosen.
 */
export const RULE_PRIORITY: readonly number[] = [
  16, 18, 22, 23, 20, 21, 19, 1, 4, 10, 6, 11, 12, 9, 5, 17, 2, 7, 8, 3, 13, 14,
  15,
];

type RuleInput = {
  items: PlanItem[];
  ctx: PlanContext;
  at: Date;
};

type Rule = {
  id: number;
  /** The suggestion, or undefined when the rule doesn't apply. */
  apply: (input: RuleInput) => Omit<Suggestion, 'ruleId'> | undefined;
};

const US = (ctx: PlanContext) => ctx.region !== 'international';
const find = (items: PlanItem[], offeringId: OfferingId, tierIds?: string[]) =>
  items.find(
    (i) =>
      i.offeringId === offeringId &&
      (tierIds ? i.tierId !== undefined && tierIds.includes(i.tierId) : true)
  );
const hasTier = (
  items: PlanItem[],
  offeringId: OfferingId,
  tierIds?: string[]
) => Boolean(find(items, offeringId, tierIds)?.tierId);
const hasAddOn = (items: PlanItem[], offeringId: OfferingId, addOnId: string) =>
  items.some(
    (i) =>
      i.offeringId === offeringId && i.addOns?.some((a) => a.id === addOnId)
  );
const hasStoreBook = (items: PlanItem[]) =>
  items.some((i) => i.offeringId === 'resonance-core-products');

const newItem = (
  offeringId: OfferingId,
  tierId?: string,
  extra: Partial<PlanItem> = {}
): PlanItem => ({
  offeringId,
  ...(tierId ? { tierId } : {}),
  ...extra,
  source: 'suggested',
});

/** Store products never show a figure: they point to the Fluxline Store. */
const SEE_STORE = formatPrice({ kind: 'see-store' });

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
/** The last day of pre-order pricing (PREORDER_ENDS is exclusive), e.g. "January 15, 2027". */
const PREORDER_LAST_DAY = (() => {
  const d = new Date(Date.parse(PREORDER_ENDS) - 86_400_000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
})();

const tierPrice = (offeringId: OfferingId, tierId: string, at: Date) => {
  const offering = getOffering(offeringId);
  const tier = offering.tiers.find((t) => t.id === tierId);
  if (!tier) return undefined;
  if (offering.channel === 'store') return SEE_STORE;
  return describePrice(tier.price, undefined, at).price;
};

const addOnPrice = (offeringId: OfferingId, addOnId: string, at: Date) => {
  const offering = getOffering(offeringId);
  const addOn = offering.addOns?.find((a) => a.id === addOnId);
  if (!addOn) return undefined;
  if (offering.channel === 'store') return SEE_STORE;
  return describePrice(addOn.price, undefined, at).price;
};

/*
 * Book and pass helpers (rules 19–23). They read the store's catalog figures
 * only to decide whether a saving exists; no figure reaches the visitor.
 */
const SINGLES = ['ebook', 'audiobook', 'workbook'];
const BOOKS = [
  'ebook',
  'audiobook',
  'workbook',
  'ebook-workbook',
  'complete-bundle',
  'everything-bundle',
];
const WORKBOOK_COVERED = [
  'workbook',
  'ebook-workbook',
  'complete-bundle',
  'everything-bundle',
  'founders-pass',
];
const PASS_COVERS = [...BOOKS, 'companion'];

const hasStoreTier = (items: PlanItem[], tierIds: string[]) =>
  items.some(
    (i) =>
      i.offeringId === 'resonance-core-products' &&
      tierIds.includes(i.tierId ?? '')
  );

/** A store tier's fixed price on the date, for comparisons only; never shown. */
function storeAmount(
  tierId: string,
  at: Date,
  offeringId: OfferingId = 'resonance-core-products'
): number | undefined {
  const tier = getOffering(offeringId).tiers.find((t) => t.id === tierId);
  const price = tier ? resolvePrice(tier.price, at) : undefined;
  return price?.kind === 'fixed' ? price.amount : undefined;
}

function storeAddOnAmount(addOnId: string, at: Date): number | undefined {
  const addOn = getOffering('resonance-core-products').addOns?.find(
    (a) => a.id === addOnId
  );
  const price = addOn ? resolvePrice(addOn.price, at) : undefined;
  return price?.kind === 'fixed' ? price.amount : undefined;
}

function sumStore(tierIds: string[], at: Date): number | undefined {
  let total = 0;
  for (const id of tierIds) {
    const amount = storeAmount(id, at);
    if (amount === undefined) return undefined;
    total += amount;
  }
  return Math.round(total * 100) / 100;
}

function storePriceDiff(a: string, b: string, at: Date): number | undefined {
  const x = storeAmount(a, at);
  const y = storeAmount(b, at);
  return x === undefined || y === undefined
    ? undefined
    : Math.round((x - y) * 100) / 100;
}

const RULES: Rule[] = [
  {
    id: 19, // eBook alone → eBook + Workbook
    apply: ({ items, at }) => {
      const ebook = find(items, 'resonance-core-products', ['ebook']);
      if (!ebook || hasStoreTier(items, WORKBOOK_COVERED)) return;
      const diff = storePriceDiff('ebook-workbook', 'ebook', at);
      if (diff === undefined || diff <= 0) return;
      return {
        title: 'Add the workbook in one bundle',
        because:
          'Read and practice together: the eBook and the workbook in one bundle.',
        action: {
          type: 'swap-tier',
          offeringId: 'resonance-core-products',
          fromTierId: 'ebook',
          toTierId: 'ebook-workbook',
        },
        priceText: tierPrice('resonance-core-products', 'ebook-workbook', at),
      };
    },
  },
  {
    id: 20, // Two or more single editions → the bundle that covers them
    apply: ({ items, at }) => {
      const singles = items.filter(
        (i) =>
          i.offeringId === 'resonance-core-products' &&
          SINGLES.includes(i.tierId ?? '')
      );
      const tiers = [...new Set(singles.map((i) => i.tierId!))];
      if (tiers.length < 2) return;
      // The cheapest bundle that covers them: eBook + Workbook, or the Complete Bundle.
      const bundle = tiers.includes('audiobook')
        ? 'complete-bundle'
        : 'ebook-workbook';
      const separate = sumStore(tiers, at);
      const bundlePrice = storeAmount(bundle, at);
      if (separate === undefined || bundlePrice === undefined) return;
      const saving = Math.round((separate - bundlePrice) * 100) / 100;
      if (saving <= 0) return;
      const name = getOffering('resonance-core-products').tiers.find(
        (t) => t.id === bundle
      )!.name;
      return {
        title: 'Bundle and save',
        because: `The ${name} includes them for less than buying each one.`,
        action: {
          type: 'add',
          item: newItem('resonance-core-products', bundle),
          replaces: tiers.map((tierId) => ({
            offeringId: 'resonance-core-products' as const,
            tierId,
          })),
        },
        priceText: tierPrice('resonance-core-products', bundle, at),
      };
    },
  },
  {
    id: 21, // Book + Companion → the Founders Pass
    apply: ({ items, ctx, at }) => {
      if (!US(ctx) || hasStoreTier(items, ['founders-pass'])) return;
      const hasCompanion =
        hasStoreTier(items, ['companion']) ||
        hasAddOn(items, 'resonance-core-products', 'companion-with-bundle');
      const hasBook = hasStoreTier(items, BOOKS);
      if (!hasCompanion || !hasBook) return;
      // Everything the pass covers, at today's prices.
      const covered = items.filter(
        (i) =>
          (i.offeringId === 'resonance-core-products' &&
            PASS_COVERS.includes(i.tierId ?? '')) ||
          i.offeringId === 'identity-in-motion'
      );
      let separate = 0;
      for (const i of covered) {
        const amount =
          i.offeringId === 'identity-in-motion'
            ? storeAmount('program', at, 'identity-in-motion')
            : storeAmount(i.tierId!, at);
        const addOns = (i.addOns ?? []).map((a) => storeAddOnAmount(a.id, at));
        if (amount === undefined || addOns.some((x) => x === undefined)) return;
        separate +=
          amount + addOns.reduce<number>((sum, x) => sum + (x ?? 0), 0);
      }
      const pass = storeAmount('founders-pass', at);
      if (pass === undefined || pass >= separate) return;
      return {
        title: 'The Founders Pass includes all of it',
        because:
          'Every digital edition, the Companion, and Identity in Motion, plus community and monthly group sessions, for less than buying them separately.',
        action: {
          type: 'add',
          item: newItem('resonance-core-products', 'founders-pass'),
          replaces: covered.map((i) => ({
            offeringId: i.offeringId,
            tierId: i.tierId,
          })),
        },
        priceText: tierPrice('resonance-core-products', 'founders-pass', at),
      };
    },
  },
  {
    id: 22, // Identity in Motion on its own + a book pre-order → the pre-order add-on
    apply: ({ items, ctx, at }) => {
      if (!find(items, 'identity-in-motion')) return;
      const addOn = getOffering('resonance-core-products').addOns!.find(
        (a) => a.id === 'identity-in-motion-with-preorder'
      )!;
      const book = items.find(
        (i) =>
          i.offeringId === 'resonance-core-products' &&
          i.tierId !== undefined &&
          addOnApplies(addOn, i.tierId, ctx.region, at) &&
          !i.addOns?.some((a) => a.id === addOn.id)
      );
      const standalone = storeAmount('program', at, 'identity-in-motion');
      const withBook = storeAddOnAmount(addOn.id, at);
      if (
        !book?.tierId ||
        standalone === undefined ||
        withBook === undefined ||
        withBook >= standalone
      )
        return;
      return {
        title: 'Get Identity in Motion with your pre-order',
        because: `Added to your book pre-order, Identity in Motion costs less than on its own, through ${PREORDER_LAST_DAY}.`,
        action: {
          type: 'add-on',
          offeringId: 'resonance-core-products',
          addOn: { id: addOn.id },
          targetTierId: book.tierId,
          replaces: [{ offeringId: 'identity-in-motion' }],
        },
        priceText: SEE_STORE,
      };
    },
  },
  {
    id: 23, // Companion on its own + a bundle → the bundle add-on
    apply: ({ items, ctx, at }) => {
      if (!hasStoreTier(items, ['companion'])) return;
      const addOn = getOffering('resonance-core-products').addOns!.find(
        (a) => a.id === 'companion-with-bundle'
      )!;
      const bundle = items.find(
        (i) =>
          i.offeringId === 'resonance-core-products' &&
          i.tierId !== undefined &&
          addOnApplies(addOn, i.tierId, ctx.region, at) &&
          !i.addOns?.some((a) => a.id === addOn.id)
      );
      const standalone = storeAmount('companion', at);
      const withBundle = storeAddOnAmount(addOn.id, at);
      if (
        !bundle?.tierId ||
        standalone === undefined ||
        withBundle === undefined ||
        withBundle >= standalone
      )
        return;
      return {
        title: 'Get the Companion with your bundle',
        because: `Added to your bundle, the Companion first-year pass costs less than on its own, through ${PREORDER_LAST_DAY}.`,
        action: {
          type: 'add-on',
          offeringId: 'resonance-core-products',
          addOn: { id: addOn.id },
          targetTierId: bundle.tierId,
          replaces: [
            { offeringId: 'resonance-core-products', tierId: 'companion' },
          ],
        },
        priceText: SEE_STORE,
      };
    },
  },
  {
    id: 18, // Launch Kit nudge: a solopreneur with two of its three parts
    apply: ({ items, ctx, at }) => {
      if (ctx.persona !== 'solopreneur' || !US(ctx)) return;
      const hasDesign = hasTier(items, 'design', ['starter']);
      const hasDev = hasTier(items, 'development', ['starter']);
      const hasSetup = hasAddOn(items, 'it-support', 'email-setup');
      if ([hasDesign, hasDev, hasSetup].filter(Boolean).length !== 2) return;
      const savingAmount = launchKitNormalPrice(at) - LAUNCH_KIT_PRICE;
      if (savingAmount <= 0) return;
      const saving = formatUsd(savingAmount);
      const kit = formatUsd(LAUNCH_KIT_PRICE);
      const title = 'You\u2019re one step from the Launch Kit';
      const because = (part: string) =>
        `Add ${part} and the three come together as the Launch Kit for ${kit}, saving ${saving}.`;
      // Only when the missing part can be added as-is (no other tier of it).
      if (!hasDesign && !find(items, 'design')) {
        return {
          title,
          because: because('a Starter brand'),
          action: { type: 'add', item: newItem('design', 'starter') },
          priceText: tierPrice('design', 'starter', at),
        };
      }
      if (!hasDev && !find(items, 'development')) {
        return {
          title,
          because: because('a Starter website'),
          action: { type: 'add', item: newItem('development', 'starter') },
          priceText: tierPrice('development', 'starter', at),
        };
      }
      // The setup package is for brand-new businesses: not for visitors who
      // already use an email platform, or who are starting with the
      // assessment (an existing setup).
      const platform = ctx.answers?.tech?.platform;
      const newToEmail =
        !platform || platform === 'nothing' || platform === 'not-sure';
      const assessing = hasAddOn(items, 'it-support', 'assessment');
      if (!hasSetup && newToEmail && !assessing) {
        const action: SuggestionAction = find(items, 'it-support')
          ? {
              type: 'add-on',
              offeringId: 'it-support',
              addOn: { id: 'email-setup' },
            }
          : {
              type: 'add',
              item: newItem('it-support', undefined, {
                addOns: [{ id: 'email-setup' }],
              }),
            };
        return {
          title,
          because: because('business email on your domain'),
          action,
          priceText: addOnPrice('it-support', 'email-setup', at),
        };
      }
      return;
    },
  },

  {
    id: 1, // Website, no logo → Design Starter
    apply: ({ items, ctx, at }) => {
      if (!hasTier(items, 'development') || find(items, 'design')) return;
      if (ctx.answers?.brandWeb?.hasLogo === 'happy') return;
      return {
        title: 'Add a brand to your website',
        because: 'A site lands better with a brand behind it.',
        action: { type: 'add', item: newItem('design', 'starter') },
        priceText: tierPrice('design', 'starter', at),
      };
    },
  },
  {
    id: 2, // Any website → Care Plan
    apply: ({ items, ctx, at }) => {
      if (!hasTier(items, 'development') || find(items, 'website-care')) return;
      const tierId =
        ctx.answers?.brandWeb?.updates === 'you' ? 'plus' : 'essentials';
      return {
        title: 'Keep your site cared for',
        because:
          'Keep it fast, secure, and updated after launch. Your first month is free with a website project.',
        action: { type: 'add', item: newItem('website-care', tierId) },
        priceText: tierPrice('website-care', tierId, at),
      };
    },
  },
  {
    id: 3, // Website → Business Email & Microsoft 365 Setup / IT Assessment
    apply: ({ items, ctx, at }) => {
      if (
        !hasTier(items, 'development') ||
        find(items, 'it-support') ||
        !US(ctx)
      )
        return;
      if (ctx.persona === 'individual') return;
      const brandNew =
        ctx.persona === 'solopreneur' &&
        (!ctx.answers?.tech?.platform ||
          ctx.answers.tech.platform === 'nothing');
      const addOnId = brandNew ? 'email-setup' : 'assessment';
      return {
        title: brandNew
          ? 'Get email on your domain'
          : 'Check your business technology',
        because: brandNew
          ? 'Look professional from your very first email.'
          : 'Launch on a setup you know is secure.',
        action: {
          type: 'add',
          item: newItem('it-support', undefined, { addOns: [{ id: addOnId }] }),
        },
        priceText: addOnPrice('it-support', addOnId, at),
      };
    },
  },
  {
    id: 4, // Premium Design → Development Signature
    apply: ({ items, at }) => {
      if (!hasTier(items, 'design', ['premium']) || find(items, 'development'))
        return;
      return {
        title: 'Build what we design',
        because: 'Carry the design straight into the build.',
        action: { type: 'add', item: newItem('development', 'signature') },
        priceText: tierPrice('development', 'signature', at),
      };
    },
  },
  {
    id: 5, // Design → Discovery & Systems Audit
    apply: ({ items, ctx, at }) => {
      if (
        ctx.persona === 'individual' ||
        !hasTier(items, 'design') ||
        find(items, 'consulting')
      )
        return;
      return {
        title: 'Align the brand with the business',
        because:
          'Make sure your brand matches how your business actually works.',
        action: { type: 'add', item: newItem('consulting', 'discovery-audit') },
        priceText: tierPrice('consulting', 'discovery-audit', at),
      };
    },
  },
  {
    id: 6, // IT Starter, 6+ users → Signature (teams)
    apply: ({ items, ctx, at }) => {
      if (ctx.persona !== 'organization') return;
      const it = find(items, 'it-support', ['starter']);
      if (!it || (it.users ?? 0) < 6) return;
      return {
        title: 'Step up to Signature',
        because:
          'Teams your size usually need backup, device management, and more hours.',
        action: {
          type: 'swap-tier',
          offeringId: 'it-support',
          fromTierId: 'starter',
          toTierId: 'signature',
        },
        priceText: tierPrice('it-support', 'signature', at),
      };
    },
  },
  {
    id: 7, // IT plan, no Azure, uses or plans Azure → Azure Essentials
    apply: ({ items, ctx, at }) => {
      if (!hasTier(items, 'it-support') || find(items, 'azure-management'))
        return;
      const azure = ctx.answers?.tech?.azure;
      if (azure !== 'yes' && azure !== 'planning') return;
      return {
        title: 'Add Azure Management',
        because: 'Keep your Azure costs and security in check as you grow.',
        action: {
          type: 'add',
          item: newItem('azure-management', 'essentials'),
        },
        priceText: tierPrice('azure-management', 'essentials', at),
      };
    },
  },
  {
    id: 8, // IT plan (teams) → security awareness training
    apply: ({ items, ctx, at }) => {
      if (ctx.persona !== 'organization') return;
      const it = find(items, 'it-support', ['starter', 'signature']);
      if (!it || hasAddOn(items, 'it-support', 'security-training')) return;
      return {
        title: 'Train your team to spot scams',
        because:
          'Most breaches start with one click. A little training goes a long way.',
        action: {
          type: 'add-on',
          offeringId: 'it-support',
          addOn: { id: 'security-training', quantity: it.users },
        },
        priceText: addOnPrice('it-support', 'security-training', at),
      };
    },
  },
  {
    id: 9, // Consulting + "plan and help" → IT Support or Development
    apply: ({ items, ctx, at }) => {
      if (!find(items, 'consulting')) return;
      if (ctx.answers?.strategy?.carryOut !== 'plan-and-help') return;
      if (find(items, 'it-support') || find(items, 'development')) return;
      const tools = ctx.answers?.strategy?.friction?.includes('tools');
      if (tools && US(ctx) && ctx.persona !== 'individual') {
        return {
          title: 'We can run what we design',
          because:
            'Carry out the plan with monthly IT support, not just a document.',
          action: {
            type: 'add',
            item: newItem('it-support', 'starter', {
              addOns: [{ id: 'assessment' }],
            }),
          },
          priceText: tierPrice('it-support', 'starter', at),
        };
      }
      return {
        title: 'We can build what we plan',
        because: 'Turn the plan into a working website or app.',
        action: { type: 'add', item: newItem('development', 'signature') },
        priceText: tierPrice('development', 'signature', at),
      };
    },
  },
  {
    id: 10, // Personal Training, goal = muscle → Hypertrophy
    apply: ({ items, ctx, at }) => {
      if (ctx.answers?.body?.goal !== 'muscle') return;
      const pt = find(items, 'personal-training', [
        'online-pt-only',
        'hybrid-pt',
      ]);
      if (!pt?.tierId) return;
      const toTierId =
        pt.tierId === 'hybrid-pt' ? 'hybrid-hypertrophy' : 'online-hypertrophy';
      return {
        title: 'Train for muscle',
        because:
          'Built specifically for muscle gain, with nutrition coaching included.',
        action: {
          type: 'swap-tier',
          offeringId: 'personal-training',
          fromTierId: pt.tierId,
          toTierId,
        },
        priceText: tierPrice('personal-training', toTierId, at),
      };
    },
  },
  {
    id: 11, // Personal Training + "keep starting over" → Identity in Motion
    apply: ({ items, ctx, at }) => {
      if (
        !hasTier(items, 'personal-training') ||
        find(items, 'identity-in-motion')
      )
        return;
      if (ctx.answers?.identity?.stuck !== 'yes') return;
      return {
        title: 'Stop starting over',
        because: 'Fix the pattern, not just the plan.',
        action: { type: 'add', item: newItem('identity-in-motion', 'program') },
        priceText: tierPrice('identity-in-motion', 'program', at),
      };
    },
  },
  {
    id: 12, // Personal Training → advanced nutrition
    apply: ({ items, ctx, at }) => {
      const pt = find(items, 'personal-training', [
        'online-pt-only',
        'hybrid-pt',
      ]);
      if (!pt || hasAddOn(items, 'personal-training', 'advanced-nutrition'))
        return;
      if (ctx.answers?.body?.nutrition === 'no') return;
      return {
        title: 'Add nutrition coaching',
        because:
          'Pair your training with nutrition coaching built around your goals.',
        action: {
          type: 'add-on',
          offeringId: 'personal-training',
          addOn: { id: 'advanced-nutrition' },
        },
        priceText: addOnPrice('personal-training', 'advanced-nutrition', at),
      };
    },
  },
  {
    id: 13, // Identity in Motion → Complete Bundle / Founders Pass
    apply: ({ items, ctx, at }) => {
      if (!find(items, 'identity-in-motion') || hasStoreBook(items)) return;
      const tierId = ctx.answers?.identity?.community
        ? 'founders-pass'
        : 'complete-bundle';
      return {
        title: 'Go deeper with the book',
        because: 'Go deeper with the full framework.',
        action: {
          type: 'add',
          item: newItem('resonance-core-products', tierId),
        },
        priceText: tierPrice('resonance-core-products', tierId, at),
      };
    },
  },
  {
    id: 14, // Coaching (not 12-week) → Complete Bundle
    apply: ({ items, at }) => {
      if (
        !find(items, 'resonance-core-coaching', [
          'single-session',
          'eight-week',
        ])
      )
        return;
      if (hasStoreBook(items)) return;
      return {
        title: 'Keep the framework close',
        because: 'Have the framework on hand between sessions.',
        action: {
          type: 'add',
          item: newItem('resonance-core-products', 'complete-bundle'),
        },
        priceText: tierPrice('resonance-core-products', 'complete-bundle', at),
      };
    },
  },
  {
    id: 15, // Solopreneur with business services only → Identity in Motion
    apply: ({ items, ctx, at }) => {
      if (ctx.persona !== 'solopreneur' || items.length === 0) return;
      const personal: OfferingId[] = [
        'personal-training',
        'resonance-core-coaching',
        'identity-in-motion',
        'mentoring',
        'resonance-core-products',
      ];
      if (items.some((i) => personal.includes(i.offeringId))) return;
      return {
        title: 'Invest in you, too',
        because: 'You\u2019re your business\u2019s most important system.',
        action: { type: 'add', item: newItem('identity-in-motion', 'program') },
        priceText: tierPrice('identity-in-motion', 'program', at),
      };
    },
  },
  {
    id: 16, // Nothing selected → free conversation + resources
    apply: ({ items }) => {
      if (items.length > 0) return;
      return {
        title: 'Not sure yet? Start here.',
        because:
          'A short, free conversation is the fastest way to find what fits.',
        action: {
          type: 'resources',
          resources: ['conversation', 'preview-pdf', 'podcast'],
        },
      };
    },
  },
  {
    id: 17, // Budget-conscious signals → a smaller start
    apply: ({ items, ctx, at }) => {
      const a = ctx.answers;
      const projects = items.filter(
        (i) => i.offeringId === 'design' || i.offeringId === 'development'
      );
      const signals =
        a?.body?.commitment === 'single' ||
        a?.strategy?.stage === 'idea' ||
        (a?.brandWeb?.timing === 'no-rush' &&
          projects.length > 0 &&
          projects.every((i) => i.tierId === 'starter'));
      if (!signals) return;
      const plan = find(items, 'it-support', [
        'starter',
        'signature',
        'premium',
      ]);
      if (plan?.tierId) {
        return {
          title: 'Prefer to pay as you go?',
          because:
            'Start with a small block of hours instead of a monthly plan.',
          action: {
            type: 'add',
            item: newItem('it-hours', 'block-5'),
            replaces: { offeringId: 'it-support', tierId: plan.tierId },
          },
          priceText: tierPrice('it-hours', 'block-5', at),
        };
      }
      const coaching = find(items, 'resonance-core-coaching', [
        'eight-week',
        'twelve-week',
      ]);
      if (coaching?.tierId) {
        return {
          title: 'Start with one session',
          because:
            'Try a single coaching session before committing to a program.',
          action: {
            type: 'swap-tier',
            offeringId: 'resonance-core-coaching',
            fromTierId: coaching.tierId,
            toTierId: 'single-session',
          },
          priceText: tierPrice('resonance-core-coaching', 'single-session', at),
        };
      }
      return;
    },
  },
];

/** True when the visitor could actually buy what the suggestion adds. */
function offerable(
  action: SuggestionAction,
  ctx: PlanContext,
  items: PlanItem[],
  at: Date
): boolean {
  const { persona, region } = ctx;
  const tierOk = (offeringId: OfferingId, tierId?: string) => {
    const offering = getOffering(offeringId);
    if (!isRecommendable(offeringStatus(offering, persona, region)))
      return false;
    if (!tierId) return true;
    const tier = offering.tiers.find((t) => t.id === tierId);
    return Boolean(
      tier && isRecommendable(tierStatus(offering, tier, persona, region, at))
    );
  };
  switch (action.type) {
    case 'add': {
      const { offeringId, tierId, addOns } = action.item;
      if (!tierOk(offeringId, tierId)) return false;
      const offering = getOffering(offeringId);
      return (addOns ?? []).every((chosen) => {
        const addOn = offering.addOns?.find((a) => a.id === chosen.id);
        return Boolean(
          addOn &&
          addOnApplies(addOn, tierId ?? '', region, at) &&
          (tierId || !addOn.tierIds)
        );
      });
    }
    case 'swap-tier':
      return tierOk(action.offeringId, action.toTierId);
    case 'add-on': {
      // The target item (by tier), or the offering's first item.
      const target = targetOf(items, action.offeringId, action.targetTierId);
      const addOn = getOffering(action.offeringId).addOns?.find(
        (a) => a.id === action.addOn.id
      );
      if (!target || !addOn) return false;
      return target.tierId
        ? addOnApplies(addOn, target.tierId, region, at)
        : !addOn.tierIds && addOnApplies(addOn, '', region, at);
    }
    case 'resources':
      return true;
  }
}

/**
 * Up to `limit` suggestions for a plan, best first. `dismissed` lists rule ids
 * the visitor closed.
 */
export function suggest(
  selection: PlanSelection,
  ctx: PlanContext,
  options: { dismissed?: number[]; limit?: number } = {}
): Suggestion[] {
  const at = ctx.at ?? new Date();
  const limit = options.limit ?? MAX_SUGGESTIONS;
  const dismissed = new Set(options.dismissed ?? []);
  if (ctx.persona === 'organization' && ctx.teamSize === '250+') return [];

  const input: RuleInput = { items: selection.items, ctx, at };
  const out: Suggestion[] = [];
  for (const ruleId of RULE_PRIORITY) {
    if (out.length >= limit) break;
    if (dismissed.has(ruleId)) continue;
    const rule = RULES.find((r) => r.id === ruleId)!;
    const suggestion = rule.apply(input);
    if (
      !suggestion ||
      !offerable(suggestion.action, ctx, selection.items, at)
    ) {
      continue;
    }
    // Two rules can suggest the same thing (the Launch Kit nudge and rule 1):
    // show it once, from the higher-priority rule.
    const same = JSON.stringify(suggestion.action);
    if (out.some((o) => JSON.stringify(o.action) === same)) continue;
    out.push({ ruleId, ...suggestion });
  }
  return out;
}

/** Applies an accepted suggestion to a plan (pure). */
export function applySuggestion(
  selection: PlanSelection,
  suggestion: Suggestion
): PlanSelection {
  const action = suggestion.action;
  switch (action.type) {
    case 'add': {
      const items = withoutRefs(selection.items, action.replaces);
      return { ...selection, items: [...items, action.item] };
    }
    case 'swap-tier':
      return {
        ...selection,
        items: selection.items.map((i) =>
          i.offeringId === action.offeringId && i.tierId === action.fromTierId
            ? {
                ...i,
                tierId: action.toTierId,
                addOns: i.addOns?.filter((a) =>
                  keepAddOn(i.offeringId, a.id, action.toTierId)
                ),
              }
            : i
        ),
      };
    case 'add-on': {
      // The target item (by tier), or the offering's first item, gets the
      // add-on; then anything it replaces goes.
      const target = targetOf(
        selection.items,
        action.offeringId,
        action.targetTierId
      );
      const items = selection.items.map((i) =>
        i === target ? { ...i, addOns: [...(i.addOns ?? []), action.addOn] } : i
      );
      return { ...selection, items: withoutRefs(items, action.replaces) };
    }
    case 'resources':
      return selection;
  }
}

/** The item an add-on goes on: the one with `tierId`, or the offering's first. */
function targetOf(
  items: PlanItem[],
  offeringId: OfferingId,
  tierId?: string
): PlanItem | undefined {
  return items.find(
    (i) => i.offeringId === offeringId && (!tierId || i.tierId === tierId)
  );
}

/** Items minus the ones referenced (one ref or several). */
function withoutRefs(
  items: PlanItem[],
  refs?: ItemRef | ItemRef[]
): PlanItem[] {
  if (!refs) return items;
  const list = Array.isArray(refs) ? refs : [refs];
  return items.filter(
    (i) =>
      !list.some(
        (r) =>
          i.offeringId === r.offeringId && (!r.tierId || i.tierId === r.tierId)
      )
  );
}

/** After a tier swap, drop add-ons the new tier doesn't allow. */
function keepAddOn(
  offeringId: OfferingId,
  addOnId: string,
  tierId: string
): boolean {
  const addOn = getOffering(offeringId).addOns?.find((a) => a.id === addOnId);
  return !addOn?.tierIds || addOn.tierIds.includes(tierId);
}
