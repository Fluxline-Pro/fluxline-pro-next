/**
 * Build Your Plan: the guided question flow as data.
 *
 * One question per screen. "About you" first (who, team size, where), then
 * the areas for that persona and region (`areasFor`), each opened by a gate
 * question with up to four follow-ups per branch. Visitor-facing text has
 * no acronyms (D-012).
 *
 * Pure: the UI renders these definitions; tests drive them directly.
 */

import type { Persona, Region } from '../offerings';
import { areasFor } from './recommend';
import type {
  AreaId,
  BodyAnswers,
  BrandWebAnswers,
  IdentityAnswers,
  PlanAnswers,
  StrategyAnswers,
  TechAnswers,
} from './types';

/** Answers while the flow is in progress: nothing is required yet. */
export type FlowAnswers = Partial<PlanAnswers>;

export type FlowArea = 'about' | AreaId;

export interface FlowOption {
  value: string;
  label: string;
  description?: string;
}

interface BaseQuestion {
  id: string;
  area: FlowArea;
  title: (a: FlowAnswers) => string;
  /** One line under the question. */
  help?: (a: FlowAnswers) => string | undefined;
  /** Whether the question is asked, given earlier answers. */
  applies: (a: FlowAnswers) => boolean;
  /** Opens an area; "no" skips the rest of it. */
  gate?: boolean;
}

export interface SingleQuestion extends BaseQuestion {
  kind: 'single';
  options: (a: FlowAnswers) => FlowOption[];
  get: (a: FlowAnswers) => string | undefined;
  set: (a: FlowAnswers, value: string | undefined) => FlowAnswers;
}

export interface MultiQuestion extends BaseQuestion {
  kind: 'multi';
  options: (a: FlowAnswers) => FlowOption[];
  get: (a: FlowAnswers) => string[];
  set: (a: FlowAnswers, value: string[]) => FlowAnswers;
}

export interface NumberQuestion extends BaseQuestion {
  kind: 'number';
  min: number;
  max: number;
  /** Label for the input, e.g. "Number of people". */
  inputLabel: string;
  get: (a: FlowAnswers) => number | undefined;
  set: (a: FlowAnswers, value: number | undefined) => FlowAnswers;
}

export type FlowQuestion = SingleQuestion | MultiQuestion | NumberQuestion;

export const RESULTS = 'results' as const;
export type FlowPosition = string; // a question id, or RESULTS

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

type AreaKey = 'brandWeb' | 'tech' | 'strategy' | 'identity' | 'body';
type AreaShape = {
  brandWeb: BrandWebAnswers;
  tech: TechAnswers;
  strategy: StrategyAnswers;
  identity: IdentityAnswers;
  body: BodyAnswers;
};

/** Reads a field of an area's answers. */
function read<K extends AreaKey, F extends keyof AreaShape[K]>(
  a: FlowAnswers,
  area: K,
  field: F
): AreaShape[K][F] | undefined {
  const answers = a[area] as AreaShape[K] | undefined;
  return answers?.[field];
}

/** Writes a field of an area's answers (undefined removes it). */
function write<K extends AreaKey, F extends keyof AreaShape[K]>(
  a: FlowAnswers,
  area: K,
  field: F,
  value: AreaShape[K][F] | undefined
): FlowAnswers {
  const current = { ...((a[area] as object | undefined) ?? {}) } as Record<
    string,
    unknown
  >;
  if (value === undefined) delete current[field as string];
  else current[field as string] = value;
  return { ...a, [area]: current };
}

const single = <K extends AreaKey, F extends keyof AreaShape[K]>(
  area: K,
  field: F
) => ({
  get: (a: FlowAnswers) => read(a, area, field) as string | undefined,
  set: (a: FlowAnswers, v: string | undefined) =>
    write(a, area, field, v as AreaShape[K][F] | undefined),
});

const multi = <K extends AreaKey, F extends keyof AreaShape[K]>(
  area: K,
  field: F
) => ({
  get: (a: FlowAnswers) => [
    ...((read(a, area, field) as readonly string[] | undefined) ?? []),
  ],
  set: (a: FlowAnswers, v: string[]) =>
    write(
      a,
      area,
      field,
      (v.length ? v : undefined) as AreaShape[K][F] | undefined
    ),
});

const options = (list: FlowOption[]) => () => list;

const YES_NO_NOT_SURE: FlowOption[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'not-sure', label: 'Not sure' },
];

const isUS = (a: FlowAnswers) =>
  a.region !== undefined && a.region !== 'international';
const engaged = (v: string | undefined) => v === 'yes' || v === 'not-sure';

/* ------------------------------------------------------------------ */
/* About you                                                           */
/* ------------------------------------------------------------------ */

const AREA_ANSWER_KEYS: (keyof PlanAnswers)[] = [
  'brandWeb',
  'tech',
  'strategy',
  'identity',
  'body',
  'teamWellness',
];

const PERSONA: SingleQuestion = {
  id: 'persona',
  area: 'about',
  kind: 'single',
  title: () => 'Who are you?',
  help: () => 'This helps us show what fits you.',
  applies: () => true,
  options: options([
    {
      value: 'individual',
      label: 'It\u2019s just me',
      description: 'Personal goals',
    },
    {
      value: 'solopreneur',
      label: 'I run my own business',
      description: 'Just me, or me with a little help',
    },
    {
      value: 'organization',
      label: 'We\u2019re a team or organization',
      description: 'Startups, small businesses, nonprofits, and teams',
    },
  ]),
  get: (a) => a.persona,
  set: (a, v) => {
    const persona = v as Persona | undefined;
    if (persona === a.persona) return a;
    // A different persona gets different questions: start its areas fresh.
    const next: FlowAnswers = { ...a, persona };
    for (const key of AREA_ANSWER_KEYS) delete next[key];
    if (persona !== 'organization') delete next.teamSize;
    if (!persona) delete next.persona;
    return next;
  },
};

const TEAM_SIZE: SingleQuestion = {
  id: 'team-size',
  area: 'about',
  kind: 'single',
  title: () => 'How many people are on your team?',
  applies: (a) => a.persona === 'organization',
  options: options([
    { value: '2-10', label: '2–10' },
    { value: '11-50', label: '11–50' },
    { value: '51-250', label: '51–250' },
    { value: '250+', label: 'More than 250' },
  ]),
  get: (a) => a.teamSize,
  set: (a, v) => {
    const next = { ...a, teamSize: v as PlanAnswers['teamSize'] };
    if (!v) delete next.teamSize;
    return next;
  },
};

const REGION: SingleQuestion = {
  id: 'region',
  area: 'about',
  kind: 'single',
  title: () => 'Where are you?',
  help: () => 'Some services are local or offered only in the United States.',
  applies: () => true,
  options: options([
    {
      value: 'wasatch-front',
      label: 'Along the Wasatch Front',
      description: 'Salt Lake City, Utah, and nearby',
    },
    { value: 'united-states', label: 'Elsewhere in the United States' },
    { value: 'international', label: 'Outside the United States' },
  ]),
  get: (a) => a.region,
  set: (a, v) => {
    const next = { ...a, region: v as Region | undefined };
    if (!v) delete next.region;
    return next;
  },
};

/* ------------------------------------------------------------------ */
/* Area A: Brand & Web                                                 */
/* ------------------------------------------------------------------ */

const wantsBrand = (a: FlowAnswers) =>
  ['brand', 'both'].includes(read(a, 'brandWeb', 'need') ?? '');
const wantsSite = (a: FlowAnswers) =>
  ['website', 'both'].includes(read(a, 'brandWeb', 'need') ?? '');

const BRAND_WEB: FlowQuestion[] = [
  {
    id: 'bw-need',
    area: 'brand-web',
    kind: 'single',
    gate: true,
    title: (a) =>
      a.persona === 'individual'
        ? 'Do you need help with a personal brand or website?'
        : 'Do you need help with your brand or your website?',
    applies: () => true,
    options: options([
      {
        value: 'brand',
        label: 'My brand',
        description: 'Logo, look, and feel',
      },
      { value: 'website', label: 'My website' },
      { value: 'both', label: 'Both' },
      { value: 'neither', label: 'Neither right now' },
    ]),
    get: (a) => a.brandWeb?.need,
    set: (a, v) =>
      v
        ? {
            ...a,
            brandWeb: { ...a.brandWeb, need: v as BrandWebAnswers['need'] },
          }
        : omit(a, 'brandWeb'),
  },
  {
    id: 'bw-logo',
    area: 'brand-web',
    kind: 'single',
    title: () => 'Do you already have a logo?',
    applies: wantsBrand,
    options: options([
      { value: 'no', label: 'No, I\u2019m starting fresh' },
      { value: 'refresh', label: 'Yes, but it needs a refresh' },
      { value: 'happy', label: 'Yes, and I\u2019m happy with it' },
    ]),
    ...single('brandWeb', 'hasLogo'),
  },
  {
    id: 'bw-guidelines',
    area: 'brand-web',
    kind: 'single',
    // Owner's wording (D-047).
    title: () => 'Do you have brand guidelines or a style guide?',
    applies: wantsBrand,
    options: options([
      { value: 'yes', label: 'Yes' },
      { value: 'partly', label: 'Partly, or they need updating' },
      { value: 'no', label: 'No' },
    ]),
    ...single('brandWeb', 'hasGuidelines'),
  },
  {
    id: 'bw-design-needs',
    area: 'brand-web',
    kind: 'multi',
    title: () => 'What do you need designed?',
    help: () => 'Choose any that apply.',
    applies: wantsBrand,
    options: options([
      { value: 'logo', label: 'A logo' },
      {
        value: 'style-guide',
        label: 'A style guide',
        description: 'Colors, fonts, and how to use them',
      },
      { value: 'pitch-deck', label: 'A pitch deck' },
      { value: 'custom-artwork', label: 'Custom artwork' },
      { value: 'website-design', label: 'Website design' },
      { value: 'app-design', label: 'App design' },
      { value: 'social', label: 'Social media graphics' },
      {
        value: 'print',
        label: 'Print pieces',
        description: 'Business cards, flyers',
      },
    ]),
    ...multi('brandWeb', 'designNeeds'),
  },
  {
    id: 'bw-has-website',
    area: 'brand-web',
    kind: 'single',
    title: () => 'Do you already have a website?',
    applies: wantsSite,
    options: options([
      { value: 'no', label: 'No' },
      { value: 'improve', label: 'Yes, and I want to improve it' },
      { value: 'replace', label: 'Yes, and I want to replace it' },
    ]),
    ...single('brandWeb', 'hasWebsite'),
  },
  {
    id: 'bw-site-type',
    area: 'brand-web',
    kind: 'single',
    title: () => 'What are you picturing?',
    applies: wantsSite,
    options: options([
      { value: 'simple', label: 'A simple site', description: '1 to 3 pages' },
      { value: 'full', label: 'A full site', description: '5 to 8 pages' },
      { value: 'web-app', label: 'A web app or platform' },
      { value: 'store', label: 'An online store' },
      { value: 'not-sure', label: 'Not sure yet' },
    ]),
    ...single('brandWeb', 'siteType'),
  },
  {
    id: 'bw-features',
    area: 'brand-web',
    kind: 'multi',
    title: () => 'Which of these do you need?',
    help: () => 'Choose any that apply, or skip.',
    applies: wantsSite,
    options: options([
      { value: 'blog', label: 'A blog or news section' },
      { value: 'booking', label: 'Booking or scheduling' },
      { value: 'payments', label: 'Payments' },
      { value: 'client-login', label: 'Client login' },
      {
        value: 'forms',
        label: 'Forms that send to your email or customer list',
      },
      { value: 'connect-tools', label: 'Connecting your other tools' },
    ]),
    ...multi('brandWeb', 'features'),
  },
  {
    id: 'bw-updates',
    area: 'brand-web',
    kind: 'single',
    title: () => 'Who will update the site after launch?',
    applies: wantsSite,
    options: options([
      { value: 'me', label: 'Me' },
      { value: 'you', label: 'I\u2019d like you to' },
      { value: 'not-sure', label: 'Not sure' },
    ]),
    ...single('brandWeb', 'updates'),
  },
  {
    id: 'bw-timing',
    area: 'brand-web',
    kind: 'single',
    title: () => 'When do you need it?',
    applies: (a) => wantsBrand(a) || wantsSite(a),
    options: options([
      {
        value: 'asap',
        label: 'As soon as possible',
        description: 'Under 2 weeks (rush pricing applies)',
      },
      { value: 'soon', label: 'Within 1 to 2 months' },
      { value: 'no-rush', label: 'No rush' },
    ]),
    ...single('brandWeb', 'timing'),
  },
];

/* ------------------------------------------------------------------ */
/* Area B: Tech & IT (solopreneurs and teams, US only)                 */
/* ------------------------------------------------------------------ */

const wantsTech = (a: FlowAnswers) => engaged(read(a, 'tech', 'need'));

const TECH: FlowQuestion[] = [
  {
    id: 'tech-need',
    area: 'tech',
    kind: 'single',
    gate: true,
    title: () =>
      'Do you need help with your business email, Microsoft 365, or IT?',
    applies: () => true,
    options: options(YES_NO_NOT_SURE),
    get: (a) => a.tech?.need,
    set: (a, v) =>
      v
        ? { ...a, tech: { ...a.tech, need: v as TechAnswers['need'] } }
        : omit(a, 'tech'),
  },
  {
    id: 'tech-situation',
    area: 'tech',
    kind: 'multi',
    title: () => 'What\u2019s going on?',
    help: () => 'Choose any that apply.',
    applies: wantsTech,
    options: options([
      { value: 'setup', label: 'Setting up from scratch' },
      { value: 'move', label: 'Moving to Microsoft 365' },
      { value: 'monthly', label: 'I want ongoing monthly support' },
      { value: 'security', label: 'I\u2019m worried about security' },
      { value: 'one-time', label: 'I need a one-time fix' },
    ]),
    ...multi('tech', 'situation'),
  },
  {
    id: 'tech-platform',
    area: 'tech',
    kind: 'single',
    title: () => 'What do you use for email and files today?',
    applies: wantsTech,
    options: options([
      { value: 'microsoft-365', label: 'Microsoft 365' },
      { value: 'google-workspace', label: 'Google Workspace' },
      { value: 'web-host', label: 'Email through my web host' },
      { value: 'nothing', label: 'Nothing yet' },
      { value: 'not-sure', label: 'Not sure' },
    ]),
    ...single('tech', 'platform'),
  },
  {
    id: 'tech-users',
    area: 'tech',
    kind: 'number',
    title: () => 'How many people need support?',
    help: () => 'Plans cover up to 5 people; each additional person is extra.',
    inputLabel: 'Number of people',
    min: 1,
    max: 500,
    applies: (a) => wantsTech(a) && a.persona === 'organization',
    get: (a) => read(a, 'tech', 'users'),
    set: (a, v) => write(a, 'tech', 'users', v),
  },
  {
    id: 'tech-azure',
    area: 'tech',
    kind: 'single',
    title: () => 'Do you use Azure, or plan to?',
    help: () =>
      'Azure is Microsoft\u2019s cloud for websites, apps, and servers.',
    applies: wantsTech,
    options: options([
      { value: 'yes', label: 'Yes' },
      { value: 'planning', label: 'Planning to' },
      { value: 'no', label: 'No' },
      { value: 'not-sure', label: 'Not sure what that is' },
    ]),
    ...single('tech', 'azure'),
  },
  {
    id: 'tech-compliance',
    area: 'tech',
    kind: 'multi',
    title: () => 'Do you have any compliance requirements?',
    help: () => 'Choose any that apply.',
    applies: (a) => wantsTech(a) && a.persona === 'organization',
    options: options([
      { value: 'healthcare', label: 'Healthcare privacy rules' },
      { value: 'cyber-insurance', label: 'Cyber insurance forms' },
      { value: 'other', label: 'Something else' },
      { value: 'none', label: 'None' },
    ]),
    ...multi('tech', 'compliance'),
  },
];

/* ------------------------------------------------------------------ */
/* Area C: Strategy & Systems                                          */
/* ------------------------------------------------------------------ */

const wantsStrategy = (a: FlowAnswers) => engaged(read(a, 'strategy', 'need'));

const STRATEGY: FlowQuestion[] = [
  {
    id: 'strategy-need',
    area: 'strategy',
    kind: 'single',
    gate: true,
    title: () =>
      'Does your business feel scattered? Do you need help with strategy, systems, or operations?',
    applies: () => true,
    options: options(YES_NO_NOT_SURE),
    get: (a) => a.strategy?.need,
    set: (a, v) =>
      v
        ? {
            ...a,
            strategy: { ...a.strategy, need: v as StrategyAnswers['need'] },
          }
        : omit(a, 'strategy'),
  },
  {
    id: 'strategy-friction',
    area: 'strategy',
    kind: 'multi',
    title: () => 'Where\u2019s the most friction?',
    help: () => 'Choose any that apply.',
    applies: wantsStrategy,
    options: options([
      { value: 'offers', label: 'Offers and pricing' },
      { value: 'processes', label: 'Processes and step-by-step procedures' },
      { value: 'tools', label: 'Tools and technology' },
      { value: 'team', label: 'Team alignment' },
      { value: 'growth', label: 'A plan for growth' },
    ]),
    ...multi('strategy', 'friction'),
  },
  {
    id: 'strategy-stage',
    area: 'strategy',
    kind: 'single',
    title: () => 'What stage is your business in?',
    applies: wantsStrategy,
    options: options([
      { value: 'idea', label: 'Just an idea' },
      { value: 'launching', label: 'Launching' },
      { value: 'growing', label: 'Growing' },
      { value: 'established', label: 'Established' },
      { value: 'reinventing', label: 'Reinventing' },
    ]),
    ...single('strategy', 'stage'),
  },
  {
    id: 'strategy-carry-out',
    area: 'strategy',
    kind: 'single',
    title: () => 'Do you want help carrying out the plan, or just the plan?',
    applies: wantsStrategy,
    options: options([
      { value: 'plan-only', label: 'Just the plan' },
      { value: 'plan-and-help', label: 'The plan, plus help carrying it out' },
      { value: 'not-sure', label: 'Not sure yet' },
    ]),
    ...single('strategy', 'carryOut'),
  },
];

/* ------------------------------------------------------------------ */
/* Area D: Identity & Growth                                           */
/* ------------------------------------------------------------------ */

const stuck = (a: FlowAnswers) => read(a, 'identity', 'stuck');
const identityEngaged = (a: FlowAnswers) =>
  engaged(stuck(a)) || engaged(read(a, 'identity', 'clarity'));
const workingAlone = (a: FlowAnswers) =>
  !isUS(a) || read(a, 'identity', 'style') === 'own';

const IDENTITY: FlowQuestion[] = [
  {
    id: 'identity-stuck',
    area: 'identity',
    kind: 'single',
    gate: true,
    title: () => 'Do you feel stuck, or like you keep starting over?',
    applies: () => true,
    options: options(YES_NO_NOT_SURE),
    get: (a) => a.identity?.stuck,
    set: (a, v) =>
      v
        ? {
            ...a,
            identity: { ...a.identity, stuck: v as IdentityAnswers['stuck'] },
          }
        : omit(a, 'identity'),
  },
  {
    id: 'identity-clarity',
    area: 'identity',
    kind: 'single',
    gate: true,
    title: () =>
      'Do you want more clarity on who you are and where you\u2019re going?',
    applies: (a) => stuck(a) === 'no',
    options: options(YES_NO_NOT_SURE),
    ...single('identity', 'clarity'),
  },
  {
    id: 'identity-health',
    area: 'identity',
    kind: 'single',
    title: () => 'Is this mostly about your health goals?',
    applies: (a) => identityEngaged(a) && isUS(a),
    options: options([
      { value: 'yes', label: 'Yes' },
      { value: 'partly', label: 'Partly' },
      { value: 'no', label: 'No' },
    ]),
    ...single('identity', 'healthFocus'),
  },
  {
    id: 'identity-style',
    area: 'identity',
    kind: 'single',
    title: () => 'How do you like to work on yourself?',
    // Outside the US only the book is offered (D-014, D-015), so don't ask.
    applies: (a) => identityEngaged(a) && isUS(a),
    options: options([
      {
        value: 'own',
        label: 'On my own',
        description: 'With the book, audiobook, or workbook',
      },
      { value: 'guided', label: 'With a guided program' },
      { value: 'coach', label: 'One-on-one with a coach' },
      { value: 'mentoring', label: 'With mentoring and learning' },
    ]),
    ...single('identity', 'style'),
  },
  {
    id: 'identity-formats',
    area: 'identity',
    kind: 'multi',
    title: () => 'How do you like to take things in?',
    help: () => 'Choose any that apply.',
    applies: (a) => identityEngaged(a) && workingAlone(a),
    options: options([
      { value: 'read', label: 'Reading' },
      { value: 'listen', label: 'Listening' },
      {
        value: 'write',
        label: 'Writing it out',
        description: 'Exercises and prompts',
      },
    ]),
    ...multi('identity', 'formats'),
  },
  {
    id: 'identity-community',
    area: 'identity',
    kind: 'single',
    title: () => 'Would a community help?',
    help: () =>
      'Others working through the same framework, plus monthly group sessions.',
    applies: (a) =>
      identityEngaged(a) && isUS(a) && read(a, 'identity', 'style') === 'own',
    options: options([
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ]),
    get: (a) => {
      const v = read(a, 'identity', 'community');
      return v === undefined ? undefined : v ? 'yes' : 'no';
    },
    set: (a, v) =>
      write(
        a,
        'identity',
        'community',
        v === undefined ? undefined : v === 'yes'
      ),
  },
];

/* ------------------------------------------------------------------ */
/* Area E: Body (individuals, solopreneurs) / team wellness (teams)    */
/* ------------------------------------------------------------------ */

const wantsBody = (a: FlowAnswers) => engaged(read(a, 'body', 'need'));
const local = (a: FlowAnswers) => a.region === 'wasatch-front';

const BODY: FlowQuestion[] = [
  {
    id: 'team-wellness',
    area: 'body',
    kind: 'single',
    gate: true,
    title: () => 'Are you interested in a wellness program for your team?',
    applies: (a) => a.persona === 'organization',
    options: options([
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ]),
    get: (a) =>
      a.teamWellness === undefined ? undefined : a.teamWellness ? 'yes' : 'no',
    set: (a, v) =>
      v === undefined
        ? omit(a, 'teamWellness')
        : { ...a, teamWellness: v === 'yes' },
  },
  {
    id: 'body-need',
    area: 'body',
    kind: 'single',
    gate: true,
    title: () =>
      'Do you want support with your fitness, strength, or physical health?',
    applies: (a) => a.persona !== 'organization',
    options: options(YES_NO_NOT_SURE),
    get: (a) => a.body?.need,
    set: (a, v) =>
      v
        ? { ...a, body: { ...a.body, need: v as BodyAnswers['need'] } }
        : omit(a, 'body'),
  },
  {
    id: 'body-goal',
    area: 'body',
    kind: 'single',
    title: () => 'What\u2019s your main goal?',
    applies: (a) => a.persona !== 'organization' && wantsBody(a),
    options: options([
      { value: 'stronger', label: 'Get stronger' },
      { value: 'muscle', label: 'Build muscle and physique' },
      { value: 'pain', label: 'Move without pain' },
      { value: 'weight', label: 'Lose weight' },
      { value: 'health', label: 'Feel healthier overall' },
    ]),
    ...single('body', 'goal'),
  },
  {
    id: 'body-mode',
    area: 'body',
    kind: 'single',
    title: () => 'How do you want to train?',
    applies: (a) => a.persona !== 'organization' && wantsBody(a) && local(a),
    options: options([
      { value: 'in-person', label: 'In person' },
      { value: 'online', label: 'Online' },
      { value: 'both', label: 'Both' },
      { value: 'not-sure', label: 'Not sure' },
    ]),
    ...single('body', 'mode'),
  },
  {
    id: 'body-commitment',
    area: 'body',
    kind: 'single',
    title: () => 'How would you like to start?',
    applies: (a) => a.persona !== 'organization' && wantsBody(a) && local(a),
    options: options([
      {
        value: 'single',
        label: 'Try a single session',
        description: 'In person',
      },
      { value: 'monthly', label: 'Monthly coaching' },
    ]),
    ...single('body', 'commitment'),
  },
  {
    id: 'body-nutrition',
    area: 'body',
    kind: 'single',
    title: () => 'Do you want help with nutrition?',
    applies: (a) => a.persona !== 'organization' && wantsBody(a),
    options: options([
      { value: 'yes', label: 'Yes' },
      { value: 'basic', label: 'Basic guidance is fine' },
      { value: 'no', label: 'No' },
    ]),
    ...single('body', 'nutrition'),
  },
];

function omit(a: FlowAnswers, key: keyof PlanAnswers): FlowAnswers {
  const next = { ...a };
  delete next[key];
  return next;
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export const ABOUT_QUESTIONS: FlowQuestion[] = [PERSONA, TEAM_SIZE, REGION];

export const AREA_QUESTIONS: Record<AreaId, FlowQuestion[]> = {
  'brand-web': BRAND_WEB,
  tech: TECH,
  strategy: STRATEGY,
  identity: IDENTITY,
  body: BODY,
};

/** Every question, for lookups and link decoding. */
export const ALL_QUESTIONS: FlowQuestion[] = [
  ...ABOUT_QUESTIONS,
  ...Object.values(AREA_QUESTIONS).flat(),
];

export function getQuestion(id: string): FlowQuestion | undefined {
  return ALL_QUESTIONS.find((q) => q.id === id);
}

/** Visitor-facing area names for the progress list. */
export function areaLabel(area: FlowArea, persona?: Persona): string {
  switch (area) {
    case 'about':
      return 'About you';
    case 'brand-web':
      return 'Brand & web';
    case 'tech':
      return 'Technology';
    case 'strategy':
      return 'Strategy';
    case 'identity':
      return 'Personal growth';
    case 'body':
      return persona === 'organization' ? 'Team wellness' : 'Health & fitness';
  }
}

/** True once we know enough to show a plan (who, where, and team size for teams). */
export function aboutComplete(a: FlowAnswers): boolean {
  return Boolean(
    a.persona && a.region && (a.persona !== 'organization' || a.teamSize)
  );
}

/*
 * `focus` ("Estimate this"): when a visitor starts from one service, the flow
 * asks About you and then only that service's area. A focus the visitor's
 * areas don't include is ignored.
 */

/** The areas asked about, in order, narrowed to `focus` when it applies. */
function askedAreas(a: FlowAnswers, focus?: AreaId): AreaId[] {
  const areas = areasFor(a.persona!, a.region!);
  return focus && areas.includes(focus) ? [focus] : areas;
}

/** Areas shown in the progress list, in order. */
export function flowAreas(a: FlowAnswers, focus?: AreaId): FlowArea[] {
  if (!a.persona || !a.region) return ['about'];
  // 250+ teams: a conversation, not a plan (D-002).
  if (a.teamSize === '250+') return ['about'];
  return ['about', ...askedAreas(a, focus)];
}

/** The questions that apply right now, in order. */
export function activeQuestions(
  a: FlowAnswers,
  focus?: AreaId
): FlowQuestion[] {
  const about = ABOUT_QUESTIONS.filter((q) => q.applies(a));
  if (!aboutComplete(a) || a.teamSize === '250+') return about;
  return [
    ...about,
    ...askedAreas(a, focus).flatMap((area) =>
      AREA_QUESTIONS[area].filter((q) => q.applies(a))
    ),
  ];
}

/** The position after `current` (a question id), or RESULTS at the end. */
export function nextPosition(
  a: FlowAnswers,
  current: FlowPosition,
  focus?: AreaId
): FlowPosition {
  const list = activeQuestions(a, focus);
  const index = list.findIndex((q) => q.id === current);
  if (index === -1) return list[0]?.id ?? RESULTS;
  // About you must be finished before anything else.
  const next = list[index + 1];
  if (next) return next.id;
  return aboutComplete(a) ? RESULTS : current;
}

/** The position before `current`, or undefined at the start. */
export function previousPosition(
  a: FlowAnswers,
  current: FlowPosition,
  focus?: AreaId
): FlowPosition | undefined {
  const list = activeQuestions(a, focus);
  if (current === RESULTS) return list[list.length - 1]?.id;
  const index = list.findIndex((q) => q.id === current);
  return index > 0 ? list[index - 1].id : undefined;
}

/** Whether a question has an answer (skipped questions don't). */
export function isAnswered(q: FlowQuestion, a: FlowAnswers): boolean {
  const v = q.get(a);
  return Array.isArray(v) ? v.length > 0 : v !== undefined;
}

/** The first question that applies, for a fresh start or a stale position. */
export function firstPosition(a: FlowAnswers, focus?: AreaId): FlowPosition {
  return activeQuestions(a, focus)[0]?.id ?? RESULTS;
}

/** True when `position` is still a valid place to be, given the answers. */
export function isValidPosition(
  a: FlowAnswers,
  position: FlowPosition,
  focus?: AreaId
): boolean {
  if (position === RESULTS) return aboutComplete(a);
  return activeQuestions(a, focus).some((q) => q.id === position);
}
