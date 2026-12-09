import type { RawArticle, RawCategory } from './data';
import type { PortableBlock } from './types';

/**
 * Sample content for local previews, screenshots and tests. Never loaded in a
 * production build (see shouldUseFixtures in data.ts) and never written to Sanity.
 * Every title is marked [Sample]. The Refunds and Cancellations text is a
 * placeholder: the real wording waits on counsel.
 */

let keyCounter = 0;
const key = () => `k${(keyCounter += 1)}`;

const span = (text: string, marks: string[] = []) => ({ _type: 'span', _key: key(), text, marks });
const para = (...children: ReturnType<typeof span>[]): PortableBlock => ({
  _type: 'block',
  _key: key(),
  style: 'normal',
  children,
  markDefs: [],
});
const text = (t: string) => para(span(t));
const h2 = (t: string): PortableBlock => ({ _type: 'block', _key: key(), style: 'h2', children: [span(t)], markDefs: [] });
const item = (kind: 'number' | 'bullet', ...children: ReturnType<typeof span>[]): PortableBlock => ({
  _type: 'block',
  _key: key(),
  style: 'normal',
  listItem: kind,
  level: 1,
  children,
  markDefs: [],
});
const step = (t: string) => item('number', span(t));
const callout = (kind: 'tip' | 'headsUp' | 'important', t: string): PortableBlock => ({
  _type: 'supportCallout',
  _key: key(),
  kind,
  body: [para(span(t))],
});

const PENDING = 'Policy text pending review';

export const FIXTURE_CATEGORIES: RawCategory[] = [
  { id: 'cat-start', name: 'Getting Started', slug: 'getting-started', description: 'First steps with your Fluxline account.', icon: 'compass', order: 1 },
  { id: 'cat-account', name: 'Account and Sign-In', slug: 'account', description: 'Passwords, email and sign-in help.', icon: 'user', order: 2 },
  { id: 'cat-billing', name: 'Billing and Subscriptions', slug: 'billing', description: 'Invoices, payment methods and your plan.', icon: 'credit-card', order: 3 },
  { id: 'cat-refunds', name: 'Refunds and Cancellations', slug: 'refunds', description: PENDING, icon: 'rotate-ccw', order: 4 },
  { id: 'cat-products', name: 'Using the Products', slug: 'products', description: 'Get the most from what you have bought.', icon: 'layout-grid', order: 5 },
  { id: 'cat-trouble', name: 'Troubleshooting', slug: 'troubleshooting', description: 'Quick fixes when something is not working.', icon: 'life-buoy', order: 6 },
];

const base = (o: Partial<RawArticle> & Pick<RawArticle, 'id' | 'title' | 'slug' | 'summary' | 'categorySlug' | 'categoryName' | 'updatedAt'>): RawArticle => ({
  audience: 'external',
  featuredOrder: null,
  popularity: null,
  related: [],
  body: [],
  ...o,
});

export const FIXTURE_ARTICLES: RawArticle[] = [
  base({
    id: 'a-reset', title: '[Sample] Reset A Forgotten Password', slug: 'reset-password',
    summary: 'Get back into your account if you cannot remember your password.',
    categorySlug: 'account', categoryName: 'Account and Sign-In', updatedAt: '2026-10-14', featuredOrder: 1,
    related: [{ id: 'a-email', audience: 'external' }],
    body: [
      text('If you cannot sign in, you can set a new password in a few steps.'),
      h2('Before you start'),
      callout('tip', 'Use the email address you signed up with. A different address will not receive the link.'),
      h2('Set a new password'),
      step('Go to the sign-in page and choose Forgot password.'),
      step('Enter your email address and submit the form.'),
      step('Open the email from us and select the link inside it.'),
      step('Choose a new password and save it.'),
      callout('headsUp', 'The link works once. Ask for a new one if it stops working.'),
    ],
  }),
  base({
    id: 'a-create', title: '[Sample] Create Your Account', slug: 'create-account',
    summary: 'Set up your account in a few short steps.',
    categorySlug: 'getting-started', categoryName: 'Getting Started', updatedAt: '2026-10-09', featuredOrder: 2,
    body: [text('Creating an account takes about two minutes.'), step('Choose Sign Up.'), step('Enter your name and email.'), step('Confirm your email address.')],
  }),
  base({
    id: 'a-invoices', title: '[Sample] Find And Download Your Invoices', slug: 'find-invoices',
    summary: 'Where to find past invoices and how to save a copy.',
    categorySlug: 'billing', categoryName: 'Billing and Subscriptions', updatedAt: '2026-10-11', featuredOrder: 3,
    body: [text('Your invoices are in your account under Billing.'), callout('important', 'Keep a copy of each invoice for your own records.')],
  }),
  base({
    id: 'a-email', title: '[Sample] You Did Not Receive An Email', slug: 'no-email',
    summary: 'Where to look when a message from us does not show up.',
    categorySlug: 'troubleshooting', categoryName: 'Troubleshooting', updatedAt: '2026-10-18', popularity: 40,
    body: [text('Check your spam or junk folder first, then your other inboxes.')],
  }),
  base({
    id: 'a-signin', title: '[Sample] The Sign-In Page Will Not Load', slug: 'sign-in-page',
    summary: 'Quick checks to try when you cannot reach the sign-in page.',
    categorySlug: 'troubleshooting', categoryName: 'Troubleshooting', updatedAt: '2026-10-16', popularity: 25,
    body: [text('Try a different browser, then clear your cache.')],
  }),
  base({
    id: 'a-change', title: '[Sample] Change The Email On Your Account', slug: 'change-email',
    summary: 'Switch your account to a new email address, step by step.',
    categorySlug: 'account', categoryName: 'Account and Sign-In', updatedAt: '2026-10-20',
    body: [text('You can change your email address from your account settings.')],
  }),
  base({
    id: 'a-files', title: '[Sample] Download Your Purchased Files', slug: 'download-files',
    summary: 'Find and save the files you have access to.',
    categorySlug: 'products', categoryName: 'Using the Products', updatedAt: '2026-10-07',
    body: [text('Your files are listed under Downloads in your account.')],
  }),
  base({
    id: 'a-refund', title: '[Sample] Refund Requests', slug: 'refund-requests', summary: PENDING,
    categorySlug: 'refunds', categoryName: 'Refunds and Cancellations', updatedAt: '2026-10-01',
    body: [text(PENDING)],
  }),
  // An internal article. The public build must never contain any of its text.
  {
    id: 'a-internal', audience: 'internal',
    title: '[Sample] INTERNAL-ONLY-MARKER procedure', slug: 'internal-only-marker',
    summary: 'INTERNAL-ONLY-MARKER summary that must never appear in a public build.',
    categorySlug: 'account', categoryName: 'Account and Sign-In', updatedAt: '2026-10-30',
    featuredOrder: 1, popularity: 999, related: [],
    body: [text('INTERNAL-ONLY-MARKER body text.')],
  },
];

/** The strings that must never appear in a public build when fixtures are on. */
export const INTERNAL_MARKERS = ['INTERNAL-ONLY-MARKER', 'internal-only-marker'];
