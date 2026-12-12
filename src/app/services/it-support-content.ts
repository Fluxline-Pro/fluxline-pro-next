/**
 * IT Support page content. Prices come from the offerings catalog; scope
 * decisions D-030 … D-039. No acronyms (D-012).
 */

import {
  describePrice,
  IT_HOURS,
  IT_SUPPORT,
  type AddOn,
  type Rate,
} from '@/lib/offerings';

const addOn = (id: string): AddOn =>
  IT_SUPPORT.addOns!.find((a) => a.id === id)!;

const rate = (id: string): Rate => IT_SUPPORT.rates!.find((r) => r.id === id)!;

/** How every plan starts (D-024, D-036). */
export const IT_START_OPTIONS = ['assessment', 'email-setup'].map((id) => {
  const a = addOn(id);
  return {
    id,
    name: a.name,
    price: describePrice(a.price).price,
    description: a.description ?? '',
    badge:
      id === 'assessment'
        ? 'Most businesses start here'
        : 'Brand-new businesses',
  };
});

/** "Microsoft 365 support" vs. "IT support hours" (D-030). */
export const IT_SUPPORT_DEFINITIONS = [
  {
    title: 'Microsoft 365 support',
    lede: 'Routine administration, included in every plan. It doesn\u2019t use your support hours.',
    items: [
      'Adding and removing people, and assigning licenses',
      'Password and sign-in resets, and unlocking accounts',
      'Mailbox, shared mailbox, and group changes',
      'Teams and SharePoint permission changes',
      'Watching Microsoft\u2019s service health and security alerts, and acting on them',
      'Keeping two-step sign-in and your security setup in place',
    ],
  },
  {
    title: 'IT support hours',
    lede: `Hands-on help for everything else: ${IT_SUPPORT.tiers
      .map((t) => t.includedHoursPerMonth)
      .join(', ')
      .replace(/, (\d+)$/, ', or $1')} hours a month, depending on your plan.`,
    items: [
      'Computer, phone, and software troubleshooting',
      '\u201cHow do I\u2026?\u201d help and short training',
      'Setting up a new computer',
      'Small improvements, like a shared calendar, a form, or an automated workflow',
      'Hands-on Azure work, with the Azure Management add-on',
    ],
  },
] as const;

export const IT_FAIR_USE_NOTE =
  'Routine changes are covered for up to your plan\u2019s number of users. Large one-time changes, like reorganizing every SharePoint site, become a quoted project.';

/** Plan add-ons beyond Azure (D-031). */
export const IT_PLAN_ADD_ONS = [
  'security-training',
  'computer-backup',
  'one-time-project',
].map((id) => {
  const a = addOn(id);
  const note =
    id === 'security-training'
      ? 'Included quarterly on Premium.'
      : a.description;
  return { id, name: a.name, price: describePrice(a.price).price, note };
});

/** Hourly rates (D-021, D-027, D-028). */
export const IT_RATES = [
  'standard-hourly',
  'member-hourly',
  'after-hours',
  'on-site-visit',
].map((id) => {
  const r = rate(id);
  return {
    id,
    name: r.name,
    price: describePrice(r.price).price,
    note: r.note,
  };
});

/** Prepaid blocks (D-027). */
export const IT_BLOCKS = IT_HOURS.tiers.map((t) => ({
  id: t.id,
  name: t.name,
  price: describePrice(t.price).price,
}));

export const IT_BLOCK_NOTES = IT_HOURS.notes ?? [];

/**
 * Support hours. PLACEHOLDER (F-010): the owner hasn't confirmed the hours yet.
 */
export const IT_SUPPORT_HOURS =
  'Monday through Friday, 9 a.m. to 5 p.m. Mountain Time.';

export const IT_AFTER_HOURS_NOTE =
  'After hours, emergencies are handled as available at the after-hours rate. Around-the-clock coverage isn\u2019t guaranteed.';

/** Response-time targets during business hours (D-034). */
export const IT_RESPONSE_TARGETS = {
  caption:
    'Response-time targets during business hours. Targets, not guarantees.',
  tiers: ['Starter', 'Signature', 'Premium'],
  rows: [
    {
      priority: 'Urgent',
      example:
        'Your business can\u2019t work, or you suspect a security breach',
      targets: ['4 business hours', '2 business hours', '1 business hour'],
    },
    {
      priority: 'Normal',
      example: 'One person is blocked, or something is broken',
      targets: ['Next business day', 'Same business day', '4 business hours'],
    },
    {
      priority: 'Low',
      example: 'Questions, changes, and requests',
      targets: ['2 business days', '2 business days', 'Next business day'],
    },
  ],
} as const;

/** How to reach support, by plan (D-034). */
export const IT_CHANNELS = [
  { channel: 'Email and support request form', plans: [true, true, true] },
  { channel: 'Scheduled video calls', plans: [true, true, true] },
  { channel: 'Microsoft Teams chat', plans: [false, true, true] },
  {
    channel: 'Direct phone line for urgent issues',
    plans: [false, false, true],
  },
] as const;

/** Commitment and cancellation (D-029, D-037). */
export const IT_COMMITMENT = [
  'Month-to-month. Cancel anytime with 30 days\u2019 written notice, with no cancellation fee.',
  'Or choose a 12-month agreement at 10% off. Leave early and you pay back only the discount you received.',
  'A 12-month agreement switches to month-to-month when it ends. It never renews into another year on its own, and we remind you 30 days before.',
  'Upgrade anytime. Downgrades take effect at your next billing cycle.',
  'Offboarding is included with notice: handoff documentation, transfer of all admin access, removal of our tools, and a handoff call.',
  'Every plan begins with a short written agreement covering scope, access, and service levels.',
] as const;

export const IT_OWNERSHIP_PROMISE = {
  title: 'You always own your accounts',
  body: 'Fluxline never holds your systems hostage. You keep full admin ownership of your Microsoft 365 and Azure at all times. If you ever leave, we hand everything back, document it, and remove our access.',
} as const;

/** What isn't offered, stated up front (D-033). */
export const IT_NOT_OFFERED = [
  'Hardware repair',
  'In-office servers',
  'Network equipment installation (routers, firewalls, cabling)',
  'Phone systems',
  'Around-the-clock monitoring',
  'Personal or home devices, beyond connecting them to work email and apps',
  'Ongoing Google Workspace support (we help you move off it to Microsoft 365)',
  'Custom software (that\u2019s our Web Development service)',
] as const;

export const IT_LICENSES_NOTE =
  'Microsoft 365 licenses are purchased directly from Microsoft and aren\u2019t included. Some security features need Microsoft 365 Business Premium; your IT Assessment tells you which licenses you need.';

export const IT_REMOTE_NOTE =
  'Support is remote, for businesses in the United States. On-site visits happen only in extenuating circumstances along Utah\u2019s Wasatch Front.';
