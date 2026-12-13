/**
 * The Resonance Core Framework™ — canonical content.
 *
 * Shared by three surfaces that each say something different about the same
 * thing, so they stay consistent:
 *
 *   /resonance-core-framework  the framework itself — what it is, how it
 *                              works, who it's for, how to work with it, FAQ
 *   /books                     the book and workbook built on it
 *   /                          a brief home-page explainer that points at both
 *
 * The paid engagement lives separately at /services/resonance-core. This module
 * describes the framework, not the service.
 */

import { getStorefrontUrl } from '@/lib/integrations/config';

export const RCF_TRADEMARK = 'The Resonance Core Framework™';

/** Public introduction preview, already published as a scroll PDF. */
export const RCF_PREVIEW_PDF =
  '/scrolls/pdfs/resonance-core-framework-preview-terence-waters.pdf';

export const RCF_LOGO_IMAGE = '/images/RCF_Logo.jpeg';

/** The RCF banner (title, tagline and DRIVE compass), used as a hero backdrop. */
export const RCF_BANNER_IMAGE = '/images/RCF_banner_logo.jpg';
export const RCF_BOOK_IMAGE = '/images/RCF_BookConcept.jpg';

/**
 * The release, as announced (owner, 2026-12-11): The Resonance Core
 * Framework: Volume 1 • Part I: The Self — Inner Alignment (the retail
 * subtitle), on December 21, 2026; Volumes 2 and 3 through 2027. Do not name
 * Volume 2 or 3 titles or dates until the owner confirms them, and never
 * present Volume 1 as the complete work.
 */
export const RCF_RELEASE_SHORT = 'Volume 1 releases December 21, 2026';
export const RCF_RELEASE_LINE =
  'The Resonance Core Framework: Volume 1 • Part I: The Self — Inner Alignment releases December 21, 2026. Volumes 2 and 3 follow through 2027.';

/**
 * The expected release, for the pre-order bar (owner, 2026-12-11; the store's bar must match). Used
 * only by the site-wide pre-order bar, which mirrors the store's bar; other
 * copy uses RCF_RELEASE_SHORT / RCF_RELEASE_LINE.
 */
export const RCF_EXPECTED_RELEASE =
  'Volume 1 on December 21, 2026';

/**
 * The book's page on the Fluxline Store, where pre-orders are taken. Built from
 * the configured storefront origin so test builds point at the test store.
 */
export const RCF_STORE_BOOK_URL = `${getStorefrontUrl()}/book`;

/** The one-sentence version, for the home page and card summaries. */
export const RCF_ONE_LINER =
  'A practical system for making change that holds — built on alignment rather than force.';

/**
 * The short explanation, for the home page. Two short paragraphs: the problem,
 * then the premise. Anything longer belongs on /resonance-core-framework.
 */
export const RCF_BRIEF: string[] = [
  'Most self-help tells you what to do, but not how to do it — so the cycle runs inspiration, motivation, confusion, inaction, and then another book. The change never sets, because it was never built on anything structural.',
  'The Resonance Core Framework™ starts somewhere else: people make their best decisions when they act in alignment with who they actually are. Resonance is the felt sense of coherence between your identity, values, emotions, and lived behavior. When it is present, effort compounds. When it is absent, discipline has to carry the whole load — and eventually it drops it.',
];

/**
 * The full explainer. This is the copy Terence points people at when they ask
 * what the framework actually is.
 */
export const RCF_EXPLAINER: { heading: string; body: string }[] = [
  {
    heading: 'The problem it solves',
    body: 'Most self-help tells you what to do, but not how. Without structure, inspiration fades and old patterns return.',
  },
  {
    heading: 'The idea it rests on',
    body: 'Decisions work better when they fit who you are. Resonance is alignment between your identity, values, feelings, and actions.',
  },
  {
    heading: 'What it does',
    body: 'The RCF gives you language for your patterns, a way to test decisions against your values, and tools to track alignment.',
  },
  {
    heading: 'Where it came from',
    body: 'Terence developed the framework while building Fluxline, refining it through journaling, decisions, and real-world challenges.',
  },
];

/** The DRIVE Model — the operating sequence at the centre of the framework. */
export const DRIVE_STEPS: { step: string; title: string; body: string }[] = [
  {
    step: 'Spark',
    title: 'Sparking curiosity',
    body: 'Notice what draws your interest before you talk yourself out of it.',
  },
  {
    step: 'Coherence',
    title: 'Testing viability',
    body: 'Check the idea against your values, capacity, and context.',
  },
  {
    step: 'Activation',
    title: 'Initiating the loop',
    body: 'Choose one small action. Observe, check in, and adjust.',
  },
  {
    step: 'Momentum',
    title: 'Compounding identity',
    body: 'Repeated aligned action becomes part of how you see yourself.',
  },
  {
    step: 'Endurance',
    title: 'Sustaining the DRIVE',
    body: 'Build routines that support you when motivation dips.',
  },
  {
    step: 'Embodiment',
    title: 'Identity evolution',
    body: 'Let what you learn shape the next thing you pursue.',
  },
];

/**
 * Who the framework is for: the five assumptions the book's Introduction makes
 * about its reader ("What I am assuming about you when I write this book"),
 * paraphrased for the web. Source: the RCF Preview PDF
 * (public/scrolls/pdfs/resonance-core-framework-preview-terence-waters.pdf).
 */
export const RCF_ASSUMPTIONS: { heading: string; body: string }[] = [
  {
    heading: 'You want to make a meaningful difference in the world.',
    body: "You wake up knowing you're capable of more. You keep asking how to improve your situation, yourself, and the lives of the people around you. The framework asks you to answer those questions as you go.",
  },
  {
    heading:
      "You've felt the pull to change your life, even if you're not sure how.",
    body: "Your career may not match your interests, your friendships may not reflect your growth, or your inner world may feel out of step with who you're becoming. Something feels off, but you can't name it yet. The RCF helps you see those misalignments clearly, understand why they happen, and shift your direction with intention.",
  },
  {
    heading:
      "You've accepted that change is inevitable, in yourself and everything around you.",
    body: "Families grow, perspectives shift, and desires mature. You can't stop change, but you can choose how you adapt to it. The framework helps you notice when a shift is happening and carry it into everyday life as growth.",
  },
  {
    heading:
      "You've lived through trials and hurt that made change harder than it should be.",
    body: "Past failures and losses can harden into a distorted sense of who you are. The RCF helps you name those patterns, see why they don't fit, and choose to let them go.",
  },
  {
    heading: 'You understand that change only happens when you choose to act.',
    body: 'Without action, nothing changes: the job that drains you, the patterns that keep you small, the relationships that stunt your growth. You play an active role in your life, and the framework asks you to take it through clarity, not force or pressure.',
  },
];

/** The Resonant Identity Podcast — an extension of the framework. */
export const PODCAST_BLURB =
  'The Resonant Identity is the framework thinking out loud. Each episode works through identity architecture, self-improvement, and the practical business of navigating transitions with clarity — the same material the book systematises, explored in conversation rather than in structure. If you want to know how the framework sounds before you read how it works, start there.';

/** The framework's page (the former /resonance-core explainer redirects here). */
export const RCF_FRAMEWORK_PATH = '/resonance-core-framework';

/** Sister sites in the RCF ecosystem. */
export const TRI_SITE_URL = 'https://theresonantidentity.com';
/** The podcast's front door for new listeners. */
export const TRI_START_HERE_URL = 'https://theresonantidentity.com/start-here/';
export const TRI_FRAMEWORK_URL = 'https://theresonantidentity.com/framework/';
export const TW_SITE_URL = 'https://terencewaters.com';
export const TW_FRAMEWORK_URL =
  'https://terencewaters.com/resonance-core-framework';

/**
 * Canonical RCF paragraph — the same core sentence appears on
 * theresonantidentity.com and terencewaters.com, each with its own close.
 * Keeping the language consistent across the three sites reinforces topical
 * authority for search engines and AI systems.
 */
export const RCF_CANONICAL_PARAGRAPH =
  'The Resonance Core Framework™ is a structured identity system built on the principle that sustainable change requires alignment, not force. Developed by Terence Waters through Fluxline Resonance Group, the RCF maps three dimensions of identity (inner signal, outward expression, and systemic impact) and provides named conceptual tools: Behavioral Gravity, Identity Coherence, the Window of Choice, the DRIVE Model, and The Decision Integrity Index (The DII). Delivered through coaching and consulting at Fluxline, it is also the foundation of The Resonant Identity podcast and the forthcoming book.';

/** The three dimensions (rings) of identity the framework maps. */
export const RCF_RINGS: { title: string; body: string }[] = [
  {
    title: 'Inward — the inner signal',
    body: 'Who you are beneath roles, pressure, and performance.',
  },
  {
    title: 'Outward — expression',
    body: 'How your identity shows up in relationships, work, and decisions.',
  },
  {
    title: 'Systemic — impact',
    body: 'How your identity shapes the teams and systems you build.',
  },
];

/**
 * Named concepts — the canonical definitions. This page is the RCF's single
 * source of truth: theresonantidentity.com/framework and
 * terencewaters.com/resonance-core-framework show short summaries and link
 * here (by these `id` anchors) for more. Don't rename an `id` without
 * updating those links.
 */
export const RCF_CONCEPTS: {
  id: string;
  name: string;
  /** One-line summary, reused by the other sites. */
  summary: string;
  body: string;
}[] = [
  {
    id: 'behavioral-gravity',
    name: 'Behavioral Gravity',
    summary:
      'The pull a steady, regulated person has on the people around them, drawing others toward calm, presence, and clarity through how they show up.',
    body: 'The pull a steady, regulated person has on the people around them, drawing others toward calm, presence, and clarity through how they show up.',
  },
  {
    id: 'identity-coherence',
    name: 'Identity Coherence',
    summary:
      'When your values, expression, and behavior agree. Not perfection — alignment.',
    body: 'The state in which your inner values, outer expression, and behavioral patterns are in agreement. Not perfection — alignment. When you are coherent, decisions get simpler, because who you are and how you live point the same way.',
  },
  {
    id: 'window-of-choice',
    name: 'Window of Choice',
    summary:
      'The space between a trigger and your response where a conscious, identity-aligned choice becomes possible.',
    body: 'The range of choices you can actually see and act on in any moment. It widens with presence and clarity and narrows under stress — which matters most at threshold moments, when you can respond from who you are now rather than react from who you used to be. The work is keeping it wide through grounding, presence, and emotional intelligence.',
  },
  {
    id: 'drive-system',
    name: 'The DRIVE Model',
    summary:
      'How identity-rooted goals become self-sustaining instead of running on willpower.',
    body: 'The motivation architecture of the RCF: how identity-rooted goals become self-sustaining rather than dependent on willpower. Instead of pushing yourself toward a goal, DRIVE connects the goal to who you are, so small wins compound into momentum.',
  },
  {
    id: 'identity-distortion-loop',
    name: 'Judgment Loop',
    summary:
      'The cycle where judgments about yourself and others reinforce a distorted view of identity.',
    body: 'The cycle where judgments about yourself and others reinforce a distorted view of identity. It runs Dissonance Spike → Reactance → Confirmation Bias → Distorted Alignment → Identity Erosion. Each step feels reasonable in the moment, which is what makes the loop hard to see from the inside.',
  },
  {
    id: 'identity-alignment-loop',
    name: 'Data Loop',
    summary:
      'The practice of treating Cues as information: notice them, trace where they come from, test whether they are true, then decide.',
    body: 'The counterpart to the Judgment Loop. The practice of treating Cues as information: notice them, trace where they come from, test whether they are true, then decide. Each honest, identity-rooted choice makes the next one easier.',
  },
  {
    id: 'dii-protocol',
    name: 'The Decision Integrity Index (The DII)',
    summary: 'A 1–5 way to score how well a decision aligns with who you are.',
    body: 'A structured way to score how well a decision aligns with your identity. It starts simply: journal a key decision, score it from 1 to 5, and justify the score honestly. Scores are anchored to six core values — Embodied Awareness, Modular Precision, Resilient Alignment, Somatic Discipline, Creative Truth, and Strategic Innovation — and are personal markers, never grades.',
  },
  {
    id: 'decision-alignment-score',
    name: 'Decision Alignment Score (DAS)',
    summary: 'The score a single decision earns inside The DII.',
    body: 'The score a single decision earns inside The DII. It draws on three sub-scores: Self-State Integrity (SSI), Emotional Return on Investment (EROI), and System Impact / Shadow Index (SI). The book covers how each is scored.',
  },
];

/** A question and answer, with an optional plain list under the answer. */
export interface RcfFaqItem {
  question: string;
  answer: string;
  points?: string[];
}

/**
 * Plain-language FAQ, including how the framework was developed (formerly a
 * separate "How it was developed" block). Rendered as H3s and as FAQPage
 * structured data. The Universal Truths list is from the book's Introduction
 * (RCF Preview PDF).
 */
export const RCF_FAQ: RcfFaqItem[] = [
  {
    question: 'What is the Resonance Core Framework?',
    answer:
      'The RCF is a structured identity system that helps you make lasting change by aligning decisions with who you are.',
  },
  {
    question:
      'How is the RCF different from other coaching or identity frameworks?',
    answer:
      'The RCF offers tools to understand your patterns, test decisions against your values, and track alignment over time.',
  },
  {
    question: 'How was the RCF developed?',
    answer:
      'Terence Waters developed the framework while building Fluxline, refining it through journaling, decisions, and real-world challenges. As he wrote, he applied each idea to his own decisions, habits, and work with clients.',
  },
  {
    question: 'What is the RCF built from?',
    answer:
      'It draws on psychology, systems thinking, and practice. It is a decision and identity framework, not therapy. Its six foundations are:',
    points: [
      "The RCF's Universal Truths, which shape Fluxline's ethos and mission",
      'Psychological research',
      'Behavioral patterns',
      'Systems thinking',
      'Personal experimentation',
      'Real-world application',
    ],
  },
  {
    question: "What are the RCF's Universal Truths?",
    answer:
      "Basic principles the framework is built around. They shape Fluxline's ethos and mission, and include:",
    points: [
      'Treat others as you wish to be treated',
      'Choose with clarity and intention',
      'Listen to emotion, logic, and intuition',
      'Recognize bias and judgment',
      'Trust in basic human goodness',
      'Lean toward optimism',
      'Notice what you attract',
      "Understand life's natural opposites",
      'Live by values and virtues',
      'Stay mindful and aware',
    ],
  },
  {
    question: 'What is Behavioral Gravity?',
    answer:
      'The pull a steady, regulated person has on the people around them, drawing others toward calm, presence, and clarity through how they show up.',
  },
  {
    question: 'What is The Decision Integrity Index (The DII)?',
    answer:
      'The DII scores how well a decision aligns with your identity, using six core values and a Decision Alignment Score.',
  },
  {
    question: 'Who is the RCF designed for?',
    answer:
      'It is for founders, leaders, creatives, and anyone seeking lasting change or clearer decisions.',
  },
];

/** The FAQ answer as one plain string (answer plus any list), for JSON-LD. */
export function rcfFaqAnswerText(item: RcfFaqItem): string {
  if (!item.points?.length) return item.answer;
  return `${item.answer} ${item.points.join('; ')}.`;
}
