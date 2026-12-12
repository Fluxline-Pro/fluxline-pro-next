/**
 * The plan's phase timeline: Brand → Website →
 * Care / IT support; Assessment → monthly IT plan. Phases with the same
 * `order` run side by side. Monthly services are ongoing (no weeks).
 */

import { getOffering } from '../offerings';
import type { PlanContext, PlanItem, TimelinePhase } from './types';

/** The IT Assessment is delivered within 5 business days (D-024). */
const ASSESSMENT_WEEKS = { min: 1, max: 1 };

export function buildTimeline(
  items: PlanItem[],
  ctx: PlanContext
): TimelinePhase[] {
  if (ctx.persona === 'organization' && ctx.teamSize === '250+') return [];
  const phases: TimelinePhase[] = [];
  const has = (id: string) =>
    items.some((i) => i.offeringId === id && i.tierId);
  const tierOf = (id: string) => {
    const item = items.find((i) => i.offeringId === id && i.tierId);
    return item
      ? getOffering(item.offeringId).tiers.find((t) => t.id === item.tierId)
      : undefined;
  };

  const design = tierOf('design');
  const dev = tierOf('development');
  const designOrder = 1;
  const devOrder = design ? 2 : 1;

  if (design?.timelineWeeks) {
    phases.push({
      key: 'design',
      label: 'Brand & design',
      weeks: design.timelineWeeks,
      order: designOrder,
    });
  }
  if (dev?.timelineWeeks) {
    phases.push({
      key: 'development',
      label: 'Website build',
      weeks: dev.timelineWeeks,
      order: devOrder,
    });
  }
  if (has('website-care')) {
    phases.push({
      key: 'website-care',
      label: 'Website care',
      order: dev ? devOrder + 1 : 1,
    });
  }

  const it = items.find((i) => i.offeringId === 'it-support');
  const starts = it?.addOns?.some(
    (a) => a.id === 'assessment' || a.id === 'email-setup'
  );
  if (starts) {
    const setup = it?.addOns?.some((a) => a.id === 'email-setup');
    phases.push({
      key: 'it-start',
      label: setup ? 'Business email & Microsoft 365 setup' : 'IT Assessment',
      weeks: ASSESSMENT_WEEKS,
      order: 1,
    });
  }
  if (it?.tierId) {
    phases.push({
      key: 'it-support',
      label: 'Monthly IT support',
      order: starts ? 2 : 1,
    });
  }
  if (has('it-hours'))
    phases.push({ key: 'it-hours', label: 'IT help as needed', order: 1 });

  const consulting = tierOf('consulting');
  if (consulting) {
    phases.push({
      key: 'consulting',
      label: consulting.name,
      ...(consulting.timelineWeeks ? { weeks: consulting.timelineWeeks } : {}),
      order: 1,
    });
  }

  for (const id of ['resonance-core-coaching', 'identity-in-motion'] as const) {
    const tier = tierOf(id);
    if (tier) {
      phases.push({
        key: id,
        label: tier.name,
        ...(tier.timelineWeeks ? { weeks: tier.timelineWeeks } : {}),
        order: 1,
      });
    }
  }

  const pt = tierOf('personal-training');
  if (pt) {
    phases.push({
      key: 'personal-training',
      label: pt.name,
      order: 1,
    });
  }

  return phases.sort((a, b) => a.order - b.order);
}
