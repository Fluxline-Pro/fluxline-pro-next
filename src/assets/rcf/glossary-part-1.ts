/**
 * The Resonance Core Framework™ glossary, Part I.
 *
 * Source of truth: Glossary – Part I in The Resonance Core Framework™,
 * First Edition, Volume I (book pages 633–655), as it stands on
 * December 13, 2026. Each definition is copied word for word from the
 * book, including its chapter tag; do not edit wording here. Change the
 * book first, then regenerate this list from it.
 *
 * Part II and Part III terms are added when Volumes II and III publish.
 * The Fluxline Core Mythic Terms this page replaces are archived in
 * src/assets/legal/archive/2026-12-13/glossary-mythic-terms.md, and the
 * older combined glossary in src/assets/legal/archive/2026-12-13/glossary.md.
 */

import { RCF_FRAMEWORK_PATH, RCF_TRADEMARK } from '@/lib/resonanceCore';

/** Where the glossary lives on fluxline.pro (no trailing slash). */
export const RCF_GLOSSARY_PATH = `${RCF_FRAMEWORK_PATH}/glossary`;

export interface RcfGlossaryEntry {
  /** Anchor id on the glossary page, e.g. `window-of-choice`. */
  id: string;
  /** Term exactly as the book prints it. */
  term: string;
  /** A–Z section the book files the term under. */
  letter: string;
  /** Definition exactly as the book prints it, without the chapter tag. */
  definition: string;
  /** Where the book introduces the term, e.g. `Ch 4` or `Interlude`. */
  chapter: string;
}

/** Date the site glossary was last matched to the book. */
export const RCF_GLOSSARY_UPDATED = 'December 13, 2026';

export const RCF_GLOSSARY_SOURCE =
  'The Resonance Core Framework™, First Edition, Volume I: Glossary – Part I';

/** One-line description shared by the page metadata and the landing card. */
export const RCF_GLOSSARY_DESCRIPTION = `Every term in the Glossary – Part I of ${RCF_TRADEMARK}, First Edition, Volume I, word for word from the book.`;

export const RCF_GLOSSARY: RcfGlossaryEntry[] = [
  {
    id: 'achievement',
    term: 'Achievement',
    letter: 'A',
    definition:
      "Exploration and commitment together: actively involved in one's Identity Alignment and proactively taking steps to change one's life based on that constant push. Not a permanent destination; identity keeps evolving.",
    chapter: 'Ch 1',
  },
  {
    id: 'activation-arc',
    term: 'Activation Arc',
    letter: 'A',
    definition:
      'The rising side of the Threat Response Cycle: amygdala detects → hypothalamus relays → HPA Axis releases cortisol while the SNS directly triggers adrenaline and norepinephrine → body primes for Fight / Flight / Freeze.',
    chapter: 'Ch 2',
  },
  {
    id: 'activation-energy',
    term: 'Activation Energy',
    letter: 'A',
    definition:
      '(established term) A chemistry term for the minimum energy a reaction needs before it can begin; The RCF borrows it as a metaphor for the effort an action asks of us.',
    chapter: 'Ch 8',
  },
  {
    id: 'activation-threshold',
    term: 'Activation Threshold',
    letter: 'A',
    definition:
      "The precise moment where the brain's predicted reward outweighs the action's perceived cost, and where action itself begins.",
    chapter: 'Ch 8',
  },
  {
    id: 'activation-window',
    term: 'Activation Window',
    letter: 'A',
    definition:
      'What The RCF calls a conceptual interval, not a measured one, from the time sensory input happens until we become consciously aware and make a choice (or not), in which many influences can shape what we do. It is the opening stretch of The Window of Choice: the part of the sequence where bodily and automatic processes often lead, before deliberate choice takes over. Within The RCF, The Reality Formation Sequence (Chapter 3) lives inside The Window of Choice.',
    chapter: 'Ch 4',
  },
  {
    id: 'adaptive-meaning-making',
    term: 'Adaptive Meaning-Making',
    letter: 'A',
    definition:
      '(established term) A process that lets us make our resilience experiences part of our identity, enhancing how we view the world to widen our Window of Choice when similar situations arise.',
    chapter: 'Ch 9',
  },
  {
    id: 'adrenaline-epinephrine',
    term: 'Adrenaline (Epinephrine)',
    letter: 'A',
    definition:
      '(established term) The initial jolt: increases heart rate, dilates airways for more oxygen, raises alertness, redirects blood to muscles, and triggers rapid glucose release.',
    chapter: 'Ch 2',
  },
  {
    id: 'allostasis',
    term: 'Allostasis',
    letter: 'A',
    definition:
      "(established term) Neuroscientist Peter Sterling's term for predictive regulation: the brain predicts what the body will need and adjusts it before the need arrives, helping the body balance itself back toward calm.",
    chapter: 'Ch 2',
  },
  {
    id: 'automatic-thoughts',
    term: 'Automatic Thoughts',
    letter: 'A',
    definition:
      "(established term) The thoughts we experience on the mind's autopilot side, which can be shaped to mean positive or negative things and thereby translated into chosen thoughts rather than distorted, automatic ones.",
    chapter: 'Ch 11',
  },
  {
    id: 'autonomic-nervous-system-ans',
    term: 'Autonomic Nervous System (ANS)',
    letter: 'A',
    definition:
      '(established term) The part of the nervous system that controls unconscious bodily functions; one part of the peripheral nervous system. Encompasses the sympathetic (SNS) and parasympathetic (PSNS) branches.',
    chapter: 'Ch 2',
  },
  {
    id: 'avoidance',
    term: 'Avoidance',
    letter: 'A',
    definition:
      'What happens when we take our empowerment in Boundaries too far by shifting from protecting our capacity to protecting ourselves from discomfort. It is our tendency to shy away from actions or situations that actually do align with our resonance or DRIVEs, including actions, emotions, thoughts, or situations that feel uncomfortable even when they align with our long-term goals or identity. It often starts as a reflex; once noticed, continuing it is a choice.',
    chapter: 'Ch 10',
  },
  {
    id: 'avoidance-loop',
    term: 'The Avoidance Loop',
    letter: 'A',
    definition:
      'A self-perpetuating process of identifying discomfort, then applying a distorted view to avoid the very action that gives us meaning and growth. Four steps: Discomfort, Retreat, Distortion, Misalignment; it can repeat itself until it is noticed, and it can be broken through presence, journaling, DII scoring, and Embodied Awareness.',
    chapter: 'Ch 10',
  },
  {
    id: 'basal-ganglia',
    term: 'Basal Ganglia',
    letter: 'B',
    definition:
      '(established term) A group of structures deep in the brain that help with action selection, settling which action actually starts (Redgrave and colleagues). Older models describe a go and a stop pathway; contemporary research shows both pathways working together (Friend and Kravitz; Li and Jin). Graybiel links them to chunking repeated actions into routines.',
    chapter: 'Ch 8',
  },
  {
    id: 'black-and-white-thinking',
    term: 'Black-and-White Thinking',
    letter: 'B',
    definition:
      "Compressing reality into rigid boxes, categories that strip away nuance and, with it, true understanding of reality. Ch 3 names it as one of the mind's survival-based shortcuts.",
    chapter: 'Ch 3',
  },
  {
    id: 'blame-curiosity-calibration',
    term: 'Blame → Curiosity → Calibration',
    letter: 'B',
    definition:
      'A three-step process for approaching our judgments in curiosity rather than blame: notice the urge to blame and recenter (Blame), look at what happened from a third-person perspective with compassion (Curiosity), then recalibrate the signals into aligned narratives and judgments (Calibration).',
    chapter: 'Ch 11',
  },
  {
    id: 'both-and-thinking',
    term: '"Both/And" Thinking',
    letter: 'B',
    definition:
      '(established term) Built on cognitive reappraisal, a process of changing how we think about a situation so it affects us differently; it lets us hold multiple interpretations of a situation at once rather than collapsing it into something negative.',
    chapter: 'Ch 9',
  },
  {
    id: 'boundary',
    term: 'Boundary',
    letter: 'B',
    definition:
      'A situational limit we set to protect the current capacity our Energy Well holds in time, energy, attention, and emotional bandwidth. It regulates what we can sustainably engage with right now. Boundaries manage the moment-by-moment; Guardrails shape the long-term Legacy Arc. Also: Boundaries.',
    chapter: 'Ch 10',
  },
  {
    id: 'boundary-collapse',
    term: 'Boundary Collapse',
    letter: 'B',
    definition:
      'A failure in our Boundary: an action that seems aligned but detracts from our Identity Alignment each time we choose it. Treated as data; often subtle (small compromises, silence, over-functioning, emotional withdrawal).',
    chapter: 'Ch 10',
  },
  {
    id: 'boundary-integrity-check',
    term: 'The Boundary Integrity Check',
    letter: 'B',
    definition:
      'A calibration Ritual in The Resonance Core Framework™ that helps us determine whether a Boundary is truly aligned with identity or is fear-based Avoidance disguised as protection. Seven steps: identify the moment of Boundary Collapse or necessity; acknowledge without judgment what you tolerated; clarify your unmet need; clearly articulate your needed Boundary; check for resonance; embody the Boundary into your identity; close the Ritual. Also: the Check.',
    chapter: 'Ch 10',
  },
  {
    id: 'box-model-of-breathing-4-4-4-4',
    term: 'Box Model of Breathing (4-4-4-4)',
    letter: 'B',
    definition:
      "A simple breathing practice that many people find helps regulate the body and mind: inhale for four counts, heavily; hold for four counts at the top; exhale for four counts, heavily; hold empty for four counts. Repeat for 4–6 cycles when settling, or up to 10 when your system is spiked (this is The RCF's practice guideline, not a research protocol), focusing on the breath with your count. Also: Box Breathing, The 4-4-4-4 Box Model of Breathing, 4-4-4-4 Box Breathing.",
    chapter: 'Ch 2',
  },
  {
    id: 'breath-of-fire',
    term: 'Breath of Fire',
    letter: 'B',
    definition:
      'Fast, controlled breathing: fast, rhythmic inhales and exhales through the nose that can be energizing when you feel sluggish, foggy, or under-activated. Fast pranayama practices have been linked in one controlled study of healthy young adults to improvements in executive function, reaction time, and some measures of auditory working memory with regular practice; the study tested several fast-pranayama techniques together, not Breath of Fire on its own. It is a high-intensity breathing practice and may not be appropriate for everyone; anyone with a medical condition, who is pregnant, or who is unsure should consult a qualified healthcare professional first. Also: fast, controlled breathing.',
    chapter: 'Ch 4',
  },
  {
    id: 'catastrophe-illusion',
    term: 'Catastrophe Illusion',
    letter: 'C',
    definition: "States that our entire goal's success is at risk of failure.",
    chapter: 'Ch 9',
  },
  {
    id: 'central-nervous-system-cns',
    term: 'Central Nervous System (CNS)',
    letter: 'C',
    definition:
      '(established term) The brain and spinal cord, which receive and process signals from the rest of the nervous system.',
    chapter: 'Ch 2',
  },
  {
    id: 'chosen-identity',
    term: 'Chosen Identity',
    letter: 'C',
    definition:
      "Who a person is becoming through conscious commitment; the identity answered by 'Who am I becoming?' Also: becoming self, emerging identity.",
    chapter: 'Ch 1',
  },
  {
    id: 'civil-disobedience',
    term: 'Civil Disobedience',
    letter: 'C',
    definition:
      "(established term) Principled defiance: responsive, purposeful action from internal resolve, openly breaking a law or standing one's ground to call attention to something unjust, with public accountability and acceptance of consequences. The RCF is not legal advice.",
    chapter: 'Ch 7',
  },
  {
    id: 'codex',
    term: 'Codex',
    letter: 'C',
    definition:
      "The evolving personal record of identity, experience, and commitments; the reader's growing document of their alignment work. Also: personal codex.",
    chapter: 'Ch 1',
  },
  {
    id: 'cognitive-appraisal-theory',
    term: 'Cognitive Appraisal Theory',
    letter: 'C',
    definition:
      '(established term) Lazarus and Folkman\'s model that stress comes not from an event alone but from how our minds appraise the event and our ability to cope with it; primary appraisal asks whether something important is at stake (harm, threat or challenge), secondary appraisal asks "Can I handle this situation right now?"',
    chapter: 'Ch 12',
  },
  {
    id: 'cognitive-awareness',
    term: 'Cognitive Awareness',
    letter: 'C',
    definition:
      'The ability to observe your thoughts, judgments, and perceptions as they form, and to recognize the meaning your mind attaches to an event before you act on it.',
    chapter: 'Ch 5',
  },
  {
    id: 'cognitive-behavioral-therapy-cbt',
    term: 'Cognitive Behavioral Therapy (CBT)',
    letter: 'C',
    definition:
      '(established term) A psychotherapy approach (Beck, 1976) whose core tools include cognitive restructuring; The RCF draws on it for the structure of The Judgment Loop and The Data Loop.',
    chapter: 'Ch 12',
  },
  {
    id: 'cognitive-bias',
    term: 'Cognitive Bias',
    letter: 'C',
    definition:
      'A systematic error in judgment that can come from the mental shortcuts (heuristics) our minds use to simplify complex information (Tversky & Kahneman, 1974). Also: Bias.',
    chapter: 'Ch 5',
  },
  {
    id: 'cognitive-dissonance',
    term: 'Cognitive Dissonance',
    letter: 'C',
    definition:
      'The discomfort of holding conflicting beliefs, interpretations, or other cognitions at once (Festinger, 1957).',
    chapter: 'Ch 5',
  },
  {
    id: 'cognitive-reappraisal',
    term: 'Cognitive Reappraisal',
    letter: 'C',
    definition:
      '(established term) Changing how we think about a situation so it affects us differently.',
    chapter: 'Ch 9',
  },
  {
    id: 'cognitive-restructuring',
    term: 'Cognitive Restructuring',
    letter: 'C',
    definition:
      '(established term) The practice of reshaping automatic thoughts into chosen thoughts, so that we choose what we want to think and improve our somatic and emotional state.',
    chapter: 'Ch 11',
  },
  {
    id: 'confirmation-bias',
    term: 'Confirmation Bias',
    letter: 'C',
    definition:
      'When we are challenged on our distortions, we may dig in and look for "evidence" that helps us justify our view and feel "right"; we may lean on it to reduce the discomfort of cognitive dissonance, seeking or interpreting information in ways that reinforce the view we already hold (Nickerson, 1998).',
    chapter: 'Ch 5',
  },
  {
    id: 'conscious-mind',
    term: 'Conscious Mind',
    letter: 'C',
    definition:
      'The Level of Awareness above the Threshold of Awareness: what we perceive as reality, supported by logical thought, critical reasoning, and decision-making.',
    chapter: 'Ch 3',
  },
  {
    id: 'contributing-pattern-cues',
    term: 'Contributing Pattern Cues',
    letter: 'C',
    definition:
      'Field 9 of the daily journal entry: patterns noticed during the event(s) like loops, repeated narratives, specific Cues experienced, etc. (replaces the label "Root Cause Clues", 2026-11-03).',
    chapter: 'Ch 5',
  },
  {
    id: 'controlled-hallucination',
    term: 'Controlled Hallucination',
    letter: 'C',
    definition:
      "Seth's term for perception as the brain's best guess, constrained by incoming sensory signals: the mind gives us a best-guess \"hallucination\" of reality, based on the data it draws from. Not a claim that reality isn't real.",
    chapter: 'Ch 3',
  },
  {
    id: 'cortisol',
    term: 'Cortisol',
    letter: 'C',
    definition:
      '(established term) "The stress hormone": releases glucose for sustained energy, temporarily suppresses inflammation, regulates blood pressure and metabolism, and maintains the threat response if it continues; in the Deactivation Arc it acts as a "shut-off valve", binding to glucocorticoid receptors in the hypothalamus and pituitary gland and easing the signals (CRH and ACTH) that drive it: one of several ways the response winds down.',
    chapter: 'Ch 2',
  },
  {
    id: 'creative-truth',
    term: 'Creative Truth',
    letter: 'C',
    definition:
      "Named once as the full Identity Alignment expressed in civil disobedience ('as we'll find'); taught in a later chapter.",
    chapter: 'Ch 7',
  },
  {
    id: 'critical-thinking',
    term: 'Critical Thinking',
    letter: 'C',
    definition:
      '(established term) The intentional use of your cognitive, emotional, and somatic awareness to examine the full nuance of a situation, separate truth from distortion, and choose the interpretation of each decision that best aligns with your chosen identity and your resonance.',
    chapter: 'Ch 12',
  },
  {
    id: 'cue-types-shadow-cues',
    term: 'Cue Types / Shadow Cues',
    letter: 'C',
    definition:
      'Light, Indifferent, Shadow (Ch3). Here Shadow Cues signal misalignment that invites recalibration.',
    chapter: 'Ch 7',
  },
  {
    id: 'cue-types-light-indifferent-shadow',
    term: 'Cue Types (Light / Indifferent / Shadow)',
    letter: 'C',
    definition:
      'Within The RCF, a reflective way to examine whether an experience seems aligned, neutral, or misaligned with your chosen identity: Light, Indifferent, or Shadow, assigned by how aligned or resonant a Cue feels. Not moral labels. Also: Three Cue Types.',
    chapter: 'Ch 3',
  },
  {
    id: 'cyclic-sighing-cyclic-sigh',
    term: 'Cyclic Sighing (Cyclic Sigh)',
    letter: 'C',
    definition:
      '(established term) A breath that leans on a long, slow exhale: inhale through the nose until the lungs feel comfortably full, inhale again (a short second sip of air), then exhale slowly through the mouth, long and complete, until the lungs are empty; about five minutes, keeping the exhale longer than both inhales combined. Another option to box breathing: it puts the emphasis on the exhale, the part of the breath associated with slowing your heart rate.',
    chapter: 'Ch 2',
  },
  {
    id: 'data-loop',
    term: 'The Data Loop',
    letter: 'D',
    definition:
      'The self-expansive, truth-led loop: we meet a Trigger with presence and curiosity instead of reactivity, and move through Presence and Signal, Honest Inquiry and Interpretation, Reflection, Aligned Action (an MVD), and Identity Evolution.',
    chapter: 'Ch 12',
  },
  {
    id: 'data-points',
    term: 'Data Points',
    letter: 'D',
    definition:
      "The RCF's collective label for Cues treated as information about what the body is responding to or protecting you from, not as identity and not as verdicts. They are real experiences that deserve attention, even when their meaning remains uncertain. Also: Data, Data Points, Data Point, Data, Cues (as Data Points).",
    chapter: 'Ch 3',
  },
  {
    id: 'data-driven-decision-making',
    term: 'Data-Driven Decision-Making',
    letter: 'D',
    definition:
      'Making decisions driven by Data Points that support or detract from the choices available through our Window of Choice. Also: DDDM (not used in the manuscript).',
    chapter: 'Ch 12',
  },
  {
    id: 'deactivation-arc',
    term: 'Deactivation Arc',
    letter: 'D',
    definition:
      'The falling side of the Threat Response Cycle: the input that triggered the response changes or fades and the amygdala signals less danger to the hypothalamus; the PSNS helps calm the body as activity in the SNS decreases; cortisol binds glucocorticoid receptors and eases the signals that drive it, one of several ways the response winds down (signals die down like a campfire, with a bucket of water from the PSNS and cortisol); and the body returns toward homeostasis.',
    chapter: 'Ch 2',
  },
  {
    id: 'decision-integrity-index-dii',
    term: 'Decision Integrity Index (DII)',
    letter: 'D',
    definition:
      "The Decision Integrity Index, or The DII for short: The RCF's calibration system for how well our decisions align with our identity, values, and DRIVEs. Part I puts it to work through DII Scoring in our journaling; Part III builds out the full index and how we track it over time.",
    chapter: 'Ch 1',
  },
  {
    id: 'decision-point-advance-refine-release',
    term: 'Decision Point (Advance, Refine, Release)',
    letter: 'D',
    definition:
      'Where The DRIVE Alignment Loop leads once its five steps are finished, with three outcomes: Advance (the DRIVE felt aligned; it can also be advanced when it is hard but still feels like you), Refine (it revealed friction; shrink or adjust it and take it back through Coherence) or Release (it no longer fits your identity). Releasing is its own form of alignment, not quitting. Also: Decision point of Refinement.',
    chapter: 'Ch 8',
  },
  {
    id: 'decoding',
    term: 'Decoding',
    letter: 'D',
    definition:
      'Reading what was written and interpreting it, so the reader (you or someone else) receives the original thought or idea.',
    chapter: 'Ch 5',
  },
  {
    id: 'defiance',
    term: 'Defiance',
    letter: 'D',
    definition:
      '(established term) Open resistance to authority, actively refusing to obey the rules, orders or norms of those we stand against. In The RCF we typically define defiance not by alignment but by distortion, impulsivity and projection; it can arise from reactivity, which ego can drive, though its motives vary and are worth examining.',
    chapter: 'Ch 7',
  },
  {
    id: 'diaphragmatic-breathing',
    term: 'Diaphragmatic Breathing',
    letter: 'D',
    definition:
      "Slow, deep, intentional breath that activates the diaphragm rather than the upper chest. It can help downshift the nervous system by engaging the parasympathetic response, softening the body's Threat Response Cycle and helping us notice our Somatic Cues in the present moment; used when the system spikes from stress, anxiety, or emotional activation.",
    chapter: 'Ch 4',
  },
  {
    id: 'diffusion',
    term: 'Diffusion',
    letter: 'D',
    definition:
      "No exploration, no commitment: not involved in one's Identity Alignment due to confusion, lack of direction, disinterest, or withdrawal.",
    chapter: 'Ch 1',
  },
  {
    id: 'dii-score',
    term: 'DII Score',
    letter: 'D',
    definition:
      'One score from 1 to 5 recorded for the whole activation at the close of the Feedback step of The DRIVE Alignment Loop (1 = misaligned, draining, forced; 3 = neutral, mixed, unclear; 5 = resonant, energizing, aligned). It measures felt alignment and resonance, never success, productivity or self-worth, and it uses the same 1–5 scale as DII Scoring. Also: DII Scores.',
    chapter: 'Ch 8',
  },
  {
    id: 'dii-scoring',
    term: 'DII Scoring',
    letter: 'D',
    definition: 'See DII Score.',
    chapter: 'Ch 5',
  },
  {
    id: 'dissonance',
    term: 'Dissonance',
    letter: 'D',
    definition:
      'Within The RCF, the opposite of this alignment: when any one of your Cues, narratives, judgments, or actions in The Window of Choice misaligns and feels "off"; it may signal distortion, shown in loops, friction, self-doubt, and reactive behavior.',
    chapter: 'Ch 5',
  },
  {
    id: 'distortion',
    term: 'Distortion',
    letter: 'D',
    definition:
      'The meaning we assign to an event when bias, narrative, emotional reasoning, or Identity Distortion, Erosion, or Collapse bends our interpretation away from what reality and the evidence support.',
    chapter: 'Ch 11',
  },
  {
    id: 'distress',
    term: 'Distress',
    letter: 'D',
    definition:
      '(established term) Harmful stress: stress that seems overwhelming, collapsing, gripping, and/or distressing. Also: Harmful Stress.',
    chapter: 'Ch 9',
  },
  {
    id: 'dominant-narrative',
    term: 'Dominant Narrative',
    letter: 'D',
    definition:
      'The loud, conditioned story a person repeats so often, reinforced by family, culture, trauma, or self-talk, that it feels like truth. It is the story that survived, not necessarily the accurate one. Also: problem-saturated story.',
    chapter: 'Ch 1',
  },
  {
    id: 'dopamine-as-a-prediction-signal',
    term: 'Dopamine (as a Prediction Signal)',
    letter: 'D',
    definition:
      '(established term) A neurotransmitter that research describes as a prediction signal rather than a pleasure chemical: neurons respond most when a reward is better than expected, and the response moves earlier onto the Cue that predicts it (Schultz; Niv).',
    chapter: 'Ch 8',
  },
  {
    id: 'drive-drives',
    term: 'DRIVE / DRIVEs',
    letter: 'D',
    definition:
      'Directional, Repeatable, Identity-Aligned Virtuous Expressions: forward-thinking, propulsion-intended specific actions we take to push ourselves forward and act in line with our goals and Value/Virtue System. DRIVEs are what we do: our defined behaviors that operationalize our identity. The reader, not the book, defines them. Capitalized to separate them from the plain verb or noun "drive." Also: Directional, Repeatable, Identity-Aligned Virtuous Expressions, DRIVEs, DRIVE.',
    chapter: 'Ch 6',
  },
  {
    id: 'drive-alignment-loop',
    term: 'The DRIVE Alignment Loop',
    letter: 'D',
    definition:
      'The loop inside the Activation stage that reflects on a recently activated DRIVE or MVD in five steps: Observation (Alignment Check), Somatic Response (Bodily activation and understanding), Emotional Cue (Light and Momentum Signal), Feedback (Narrative/Judgment, closed with one DII Score for the whole activation), and Adjustment (Identity Adjustment). Once finished, it moves into The Decision Point.',
    chapter: 'Ch 8',
  },
  {
    id: 'drive-engine',
    term: 'The DRIVE Engine',
    letter: 'D',
    definition:
      'The system of DRIVEs, Micro-Activations, and Momentum that turns our values into sustained, aligned action.',
    chapter: 'Ch 8',
  },
  {
    id: 'drive-model',
    term: 'The DRIVE Model',
    letter: 'D',
    definition:
      "A repeatable sequence of steps that helps you define and refine your DRIVEs according to what truly resonates with you: SPARK = Resonance, COHERENCE = Signal Check, ACTIVATION = Micro-Activation, MOMENTUM = Compounding Identity, ENDURANCE = Sustainable Fuel, EMBODIMENT = Identity Evolution. The 'Ready for Endurance?' and 'Ready for Embodiment?' markers are an RCF practice heuristic, not a scientific cutoff. Embodiment is relative integration, not permanent identity completion.",
    chapter: 'Ch 8',
  },
  {
    id: 'drive-propulsion-loop',
    term: 'The DRIVE Propulsion Loop',
    letter: 'D',
    definition:
      'The cycle that keeps our DRIVEs alive through repeated MVD and DRIVE Activations: MOTIVATION = Your Why, MVD = Ignition, EXPRESSION = Habit Loop, REFLECTION = DRIVE Alignment Loop (the dashboard), REINFORCEMENT = Small Wins. When it stalls, shrink the MVD and restart there, without shame.',
    chapter: 'Ch 8',
  },
  {
    id: 'drive-system-of-activation',
    term: 'The DRIVE System of Activation',
    letter: 'D',
    definition:
      "Value → Virtue → DRIVE: values defined shape and push our virtues; virtues from our values are defined in a DRIVE or DRIVEs that guide us; DRIVEs, consistently lived, can make our decisions simpler and help us embody those virtues and values. It asks us to actively and deliberately choose what matters most, assimilate those choices into our lives, and then activate those DRIVEs. Also: The RCF's Value → Virtue → DRIVE System of Activation, Value → Virtue → DRIVE.",
    chapter: 'Ch 6',
  },
  {
    id: 'echoes',
    term: 'Echoes',
    letter: 'E',
    definition:
      'Residual somatic, emotional, or narrative responses to a present moment that instead describe our past self, experience, or conditioning, which can feel protective by reminding us of what happened when we made mistakes, failed, or misspoke. Also: Echo.',
    chapter: 'Ch 9',
  },
  {
    id: 'ego',
    term: 'Ego',
    letter: 'E',
    definition:
      'In The RCF, a shorthand for our self-protective patterns in how we interpret and define our world in terms of rationalization and "looking good" through the biases our mind uses. In everyday and psychoanalytic usage, our sense of The Self (in Freud\'s structural model, the part of the mind that mediates among unconscious drives, internalized moral demands, and external reality; within The RCF the image is borrowed and used differently). Ego-driven patterns can justify and bolster the mind\'s lies through self-preservation, rationalization, and "looking good" to others; The RCF describes three common ways: Looking Good, Being Right, Staying Safe.',
    chapter: 'Ch 5',
  },
  {
    id: 'embodied-awareness',
    term: 'Embodied Awareness',
    letter: 'E',
    definition:
      'The foundational principle that our identity transformation begins with self-awareness and presence in our own body and consciousness, and is built by what we practice (Core Value 1 of The RCF). It is how we pass through The First Gate. Also: Embodied Awareness Core Value, Core Value 1.',
    chapter: 'Ch 1',
  },
  {
    id: 'emotional-agility',
    term: 'Emotional Agility',
    letter: 'E',
    definition:
      '(established term) Stepping back from our thoughts and feelings rather than getting hooked by them, and choosing responses that better align with our values.',
    chapter: 'Ch 10',
  },
  {
    id: 'emotional-cue',
    term: 'Emotional Cue',
    letter: 'E',
    definition:
      "Within The RCF, the mind's first interpretation of a Cue, experienced as emotion: the feelings we experience, often in response to somatic signals, thoughts, and context. Emotion emerges through interacting brain networks, with the amygdala as one important contributor involved in processing salient information, and it often becomes one of our strongest conscious experiences before we consciously think it through.",
    chapter: 'Ch 3',
  },
  {
    id: 'emotional-intelligence-eq',
    term: 'Emotional Intelligence (EQ)',
    letter: 'E',
    definition:
      'Within The RCF, developing the ability to see ourselves and others without distortion, without shame, defensiveness, or the reflex to hide, justify, or collapse; the practice of witnessing our inner and outer world with clarity and compassion. The RCF grounds it in the ability model Mayer and Salovey developed (perceiving, using, understanding, and regulating emotion). Also: EQ.',
    chapter: 'Ch 1',
  },
  {
    id: 'emotional-reasoning',
    term: 'Emotional Reasoning',
    letter: 'E',
    definition:
      '(established term) Treating our emotional responses as evidence that something is true.',
    chapter: 'Ch 12',
  },
  {
    id: 'emotional-self-destructive-patterns',
    term: 'Emotional Self-Destructive Patterns',
    letter: 'E',
    definition:
      'Emotional Cues we feel in response to the same stimulus, noticed through intuition and emotional intelligence.',
    chapter: 'Ch 5',
  },
  {
    id: 'encoding',
    term: 'Encoding',
    letter: 'E',
    definition:
      'Turning an idea or thought into words and writing them down, so the information becomes tangible and readable.',
    chapter: 'Ch 5',
  },
  {
    id: 'energy-well',
    term: 'Energy Well',
    letter: 'E',
    definition:
      "The energy, capacity, and time we have at any given moment to allocate to our life's tasks, goals, DRIVEs, and Identity Alignment. It differs from day to day, even hour to hour, depending on our internal or external States of Being. Also: Energy Wells.",
    chapter: 'Ch 10',
  },
  {
    id: 'ethical-guardrails',
    term: 'Ethical Guardrails',
    letter: 'E',
    definition: 'See Moral and Ethical Guardrails.',
    chapter: 'Ch 7',
  },
  {
    id: 'ethos',
    term: 'Ethos',
    letter: 'E',
    definition:
      "(established term) Ethical and moral alignment: our judgments and alignment with the knowledge and identity we have chosen. Aristotle: character and credibility of the speaker (adapted in The RCF as character, standing, and self-alignment); he used it for credibility established through the speaker's character as conveyed in the speech; in The RCF it is the credibility we give to ourselves and our Identity Alignment, the author of a person's Codex and identity.",
    chapter: 'Ch 7',
  },
  {
    id: 'eudaimonia',
    term: 'Eudaimonia',
    letter: 'E',
    definition:
      "(established term) Flourishing: a life lived well, in line with virtue; introduced in Chapter 1 and extended in Chapter 6 through Aristotle's Virtue Ethics.",
    chapter: 'Ch 6',
  },
  {
    id: 'eustress',
    term: 'Eustress',
    letter: 'E',
    definition:
      '(established term) Healthy stress: stress that encourages challenge, growth, activation, and/or empowerment. Also: Healthy Stress.',
    chapter: 'Ch 9',
  },
  {
    id: 'event-interpretation-identity-the-three-layers-of-meaning',
    term: 'Event → Interpretation → Identity (the Three Layers of Meaning)',
    letter: 'E',
    definition:
      'First, the Event: what actually happened. Then, the Interpretation: what our mind says it means. And finally, Identity: what we decide that meaning says about who we are.',
    chapter: 'Ch 11',
  },
  {
    id: 'experiential-avoidance',
    term: 'Experiential Avoidance',
    letter: 'E',
    definition:
      '(established term) Efforts to escape, suppress, or avoid uncomfortable internal experiences such as thoughts, emotions, memories, or sensations. When avoidance becomes our default response, it can sometimes create additional problems rather than resolving what we are trying not to experience.',
    chapter: 'Ch 10',
  },
  {
    id: 'expressive-writing',
    term: 'Expressive Writing',
    letter: 'E',
    definition:
      'Writing about emotional experiences. Research on expressive writing has found some average benefits across outcomes, with variation between studies (Frattaroli, 2006). Within The RCF, expressing emotions through controlled language, journaling, or neutral speaking may help us feel calmer and more present.',
    chapter: 'Ch 5',
  },
  {
    id: 'external-data-points',
    term: 'External Data Points',
    letter: 'E',
    definition:
      'Data Points from outside our normal Cueing practices, categorized by our Light, Indifferent, and Shadow Cue Types according to their level of expansiveness or contraction.',
    chapter: 'Ch 11',
  },
  {
    id: 'external-guardrails',
    term: 'External Guardrails',
    letter: 'E',
    definition:
      "Guardrails that originate outside The Self: laws, policies, cultural norms, institutional rules, social expectations and socioeconomic conditions. You don't control them, but you choose how you relate to and abide by them.",
    chapter: 'Ch 7',
  },
  {
    id: 'external-responsibility',
    term: 'External Responsibility',
    letter: 'E',
    definition:
      'The consequences that follow our decisions, resonant or not: it asks what our actions create, how they ripple into systems, relationships, communities and environments, and how we might mitigate negative impact. The counterweight to resonance.',
    chapter: 'Ch 7',
  },
  {
    id: 'externalization',
    term: 'Externalization',
    letter: 'E',
    definition:
      'How our mind translates a message by making an abstract thought tangible, communicative, and understandable; writing forces partially formed thoughts into a more structured form, making them easier to examine outside our own heads (Dix, 2008).',
    chapter: 'Ch 5',
  },
  {
    id: 'extrinsic-motivation',
    term: 'Extrinsic Motivation',
    letter: 'E',
    definition:
      "(established term) Motivation that comes from outside rewards or pressure. In the author's experience, when it depends on outside validation it tends to fade, unless it becomes internalized as our own (Self-Determination Theory); under some conditions, an expected reward can lower interest we already had (the over-justification effect). In The RCF's reading, Extrinsic Motivation could become Motivation that more easily dies off, because an outside reward isn't as strong as the pull of internal drive. Also: External Motivation.",
    chapter: 'Ch 8',
  },
  {
    id: 'fact',
    term: 'Fact',
    letter: 'F',
    definition:
      'The raw data of an event, situation, or place, not shrouded in bias, slant, or distortion. Also: facts.',
    chapter: 'Ch 11',
  },
  {
    id: 'fight',
    term: 'Fight',
    letter: 'F',
    definition:
      '(established term) The Threat Response mode: neutralize, confront, and attack the threat to rid ourselves of it.',
    chapter: 'Ch 2',
  },
  {
    id: 'first-gate',
    term: 'The First Gate',
    letter: 'F',
    definition:
      'Our body and nervous system, the seat of Cues and reality formation. Embodied Awareness is how we pass through it; it is the first threshold of calibration in the DII. Also: First Gate of the DII.',
    chapter: 'Ch 1',
  },
  {
    id: 'flight',
    term: 'Flight',
    letter: 'F',
    definition:
      '(established term) The Threat Response mode: flee and escape, putting as much distance as possible between us and the threat.',
    chapter: 'Ch 2',
  },
  {
    id: 'forced-action',
    term: 'Forced Action',
    letter: 'F',
    definition:
      'An action driven by pressure to perform or an obligation to meet something; it typically takes more resolve and willpower and has a higher Activation Threshold. Not a fixed category: a Forced Action may still be a Resonant Action we have not yet embodied.',
    chapter: 'Ch 8',
  },
  {
    id: 'foreclosure',
    term: 'Foreclosure',
    letter: 'F',
    definition:
      'Commitment without exploration: committing to roles, values, or beliefs without first meaningfully exploring alternatives. These commitments may reflect expectations or values adopted from parents or other influential people.',
    chapter: 'Ch 1',
  },
  {
    id: 'former-identity',
    term: 'Former Identity',
    letter: 'F',
    definition:
      "Who a person has been across time; the identity answered by 'Who have I been?' Also: prior identity.",
    chapter: 'Ch 1',
  },
  {
    id: 'freeze',
    term: 'Freeze',
    letter: 'F',
    definition:
      '(established term) The Threat Response mode: shut down movement and awareness to avoid detection.',
    chapter: 'Ch 2',
  },
  {
    id: 'global-workspace-theory-baars',
    term: 'Global Workspace Theory (Baars)',
    letter: 'G',
    definition:
      "Baars's theory, one modern account of how information becomes available to conscious awareness: multiple specialized processes can operate in parallel, while some information becomes globally available as conscious experience (pictured as crossing the Threshold of Awareness). Even when information is no longer part of conscious experience, related processing can continue outside focal awareness. Also: GWT.",
    chapter: 'Ch 3',
  },
  {
    id: 'growth-mindset',
    term: 'Growth Mindset',
    letter: 'G',
    definition:
      '(established term) A resiliency-based identity skill that keeps us oriented toward our Identity Evolution, especially under pressure.',
    chapter: 'Ch 12',
  },
  {
    id: 'guardrails',
    term: 'Guardrails',
    letter: 'G',
    definition:
      'The personal, socioeconomic, ethical, and moral constraints we place on our decisions and DRIVEs to ensure they align with who we are and what society expects. If crossed they may carry legal, professional, financial, or other consequences, depending on the type. Knowing them does not shrink our options; it broadens them. Also: Guardrail.',
    chapter: 'Ch 7',
  },
  {
    id: 'hidden-narrative',
    term: 'Hidden Narrative',
    letter: 'H',
    definition:
      'Within The RCF, the fuller, more compassionate, more nuanced story beneath a Dominant Narrative, overshadowed by fear, shame, or conditioning; it can tell us more of what happened. Also: alternative story.',
    chapter: 'Ch 1',
  },
  {
    id: 'hidden-truth',
    term: 'Hidden Truth',
    letter: 'H',
    definition:
      "The real reason behind the distortion in a Data Point's meaning: why we interpret something as distortion rather than what it is. Also: hidden truths.",
    chapter: 'Ch 12',
  },
  {
    id: 'homeostasis',
    term: 'Homeostasis',
    letter: 'H',
    definition:
      "(established term) The body's ongoing regulation of its internal conditions, which is why it tends to settle back toward a steadier, calmer state when nothing tells it otherwise. Also: baseline.",
    chapter: 'Ch 2',
  },
  {
    id: 'hpa-axis',
    term: 'HPA Axis',
    letter: 'H',
    definition:
      '(established term) The Hypothalamus–Pituitary–Adrenal system: hypothalamus signals pituitary, pituitary signals adrenal glands, adrenal glands release cortisol. Adrenaline and norepinephrine are released when the SNS signals the adrenal glands directly. Also: Hypothalamic-Pituitary-Adrenal Axis.',
    chapter: 'Ch 2',
  },
  {
    id: 'human-element',
    term: 'The Human Element',
    letter: 'H',
    definition:
      'Universal human experiences, such as safety, trust, Cues, and the narratives we carry, that we all share at varying levels; our innate experience of connection with ourselves and others, where emotion and sensation can arise before we can put them into words. Within The RCF, those early signals may also appear as intuition or Cues. Introduced in Chapter 7; defined fully in Part II (Chapter 13).',
    chapter: 'Ch 7',
  },
  {
    id: 'hyperarousal',
    term: 'Hyperarousal',
    letter: 'H',
    definition:
      "(established term) Above the window: everything feels urgent, personal, or dangerous, because the nervous system tries to predict what's coming; signals stay on high alert and don't match the world around us (agitated, aggressive, anxious, exhausted).",
    chapter: 'Ch 2',
  },
  {
    id: 'hyperbole-and-exaggeration',
    term: 'Hyperbole and Exaggeration',
    letter: 'H',
    definition:
      'Extreme forms of opinion that stretch information beyond its actual meaning. Hyperbole is an intentionally exaggerated statement not meant literally; exaggeration more broadly inflates a fact or opinion beyond its relevance. Also: hyperbole, exaggeration.',
    chapter: 'Ch 11',
  },
  {
    id: 'hypoarousal',
    term: 'Hypoarousal',
    letter: 'H',
    definition:
      "(established term) Below the window: the world feels distant, muted, or overwhelming, so we don't engage or respond; dull, depressed, or numb: the body doesn't respond when action is needed.",
    chapter: 'Ch 2',
  },
  {
    id: 'identity-alignment',
    term: 'Identity Alignment',
    letter: 'I',
    definition:
      "The persistent process of defining one's identity according to personal choice and desires: a lifelong accountability to make choices aligned with who we are and who we are becoming. Also: identity commitment.",
    chapter: 'Ch 1',
  },
  {
    id: 'identity-architecture',
    term: 'Identity Architecture',
    letter: 'I',
    definition:
      "Named in the Principle Guardrail Function line: Principle Guardrails 'define your Identity Architecture and shape your character'. The Triad is also the checks and balances system applied to every modular part of the Identity Architecture the reader is creating.",
    chapter: 'Ch 7',
  },
  {
    id: 'identity-coherence',
    term: 'Identity Coherence',
    letter: 'I',
    definition:
      "The accumulation over time of micro-aligned actions rooted in clarity and curiosity about our life's purpose and identity. Also: Coherence.",
    chapter: 'Ch 12',
  },
  {
    id: 'identity-collapse',
    term: 'Identity Collapse',
    letter: 'I',
    definition:
      'The slow but sure eroding of Self, which is a series of self-judgments shrouded in distortion and misalignment that a person then accepts as who they are.',
    chapter: 'Ch 11',
  },
  {
    id: 'identity-continuum-map',
    term: 'Identity Continuum Map',
    letter: 'I',
    definition:
      'The Exercise 1.1 output (who you were, are, and are becoming); Step 2 of the Map asks you to refer to it. Not redefined.',
    chapter: 'Ch 6',
  },
  {
    id: 'identity-decision-gap',
    term: 'The Identity Decision Gap',
    letter: 'I',
    definition:
      'The internal window of time called a Threshold (more on Thresholds in Part II) that stands between the moment a Data Point engages your system and the moment you choose your response; it is the space where you decide whether to act from your past identity or your chosen one.',
    chapter: 'Ch 12',
  },
  {
    id: 'identity-distortion',
    term: 'Identity Distortion',
    letter: 'I',
    definition:
      'The distorted picture of who our mind thinks we are, drawn from our former identity and replayed as narratives like "I am unlovable."',
    chapter: 'Ch 5',
  },
  {
    id: 'identity-drift',
    term: 'Identity Drift',
    letter: 'I',
    definition:
      "A phenomenon where we feel aligned with something from our past that doesn't reflect who we truly are today; a collection of many Echo micro-events.",
    chapter: 'Ch 9',
  },
  {
    id: 'identity-embodiment',
    term: 'Identity Embodiment',
    letter: 'I',
    definition:
      'The final step of Narrative Reframing: actively choosing to live from the reframed narrative and making decisions aligned with it. A reframed narrative takes hold more fully when it is lived and assimilated into who you are and who you are becoming.',
    chapter: 'Ch 3',
  },
  {
    id: 'identity-erosion',
    term: 'Identity Erosion',
    letter: 'I',
    definition: 'The gradual process that ends in Identity Collapse.',
    chapter: 'Ch 11',
  },
  {
    id: 'identity-evolution',
    term: 'Identity Evolution',
    letter: 'I',
    definition:
      'Your personal transformation into your chosen identity, built by sustainably living a life of continued aligned actions. Also: Identity Transformation.',
    chapter: 'Ch 12',
  },
  {
    id: 'identity-gaps',
    term: 'Identity Gaps',
    letter: 'I',
    definition:
      'Incomplete or misaligned aspects of ourselves out of line with our chosen identity that prompt us to better align with who we are. Also: Identity Gap.',
    chapter: 'Ch 9',
  },
  {
    id: 'identity-illusion',
    term: 'Identity Illusion',
    letter: 'I',
    definition:
      'Identity-formed narratives and thoughts that tell us we are failing at achieving our goals.',
    chapter: 'Ch 9',
  },
  {
    id: 'identity-status-model',
    term: 'Identity Status Model',
    letter: 'I',
    definition:
      "James Marcia's model (Marcia, 1966), expanding Erikson's work, of how individuals explore and commit to their sense of self: two axes (Exploration and Commitment) and four statuses (Diffusion, Foreclosure, Moratorium, Achievement). The RCF applies it to Identity Alignment. Also: Marcia model, Marcia grid.",
    chapter: 'Ch 1',
  },
  {
    id: 'identity-updating',
    term: 'Identity Updating',
    letter: 'I',
    definition:
      'Realigning our Cues in truth and objectivity through a Data-Driven Decision-Making lens, so our Data Points match our true and chosen identity, not detract from it. Also: Identity Updates (running text).',
    chapter: 'Ch 12',
  },
  {
    id: 'indifferent-cue',
    term: 'Indifferent Cue',
    letter: 'I',
    definition:
      'A neutral Cue that carries no strong signal, neither expansive nor contractive. Also: Neutral Cue, Indifferent Cues.',
    chapter: 'Ch 3',
  },
  {
    id: 'indifferent-signals',
    term: 'Indifferent Signals',
    letter: 'I',
    definition:
      'Signals of neutral states, read as data, not verdicts (from Chapter 2 on, also called Cues; formalized as Cue Types in Chapter 3).',
    chapter: 'Ch 1',
  },
  {
    id: 'informed-opinion',
    term: 'Informed Opinion',
    letter: 'I',
    definition:
      'An opinion with a basis in scientific evidence, expertise, and/or reality; still an opinion. Also: informed opinions.',
    chapter: 'Ch 11',
  },
  {
    id: 'insight',
    term: 'Insight',
    letter: 'I',
    definition:
      'The interpretation and understanding we gain from data and Interpretive Hygiene; not the clinical sense.',
    chapter: 'Ch 12',
  },
  {
    id: 'intellectual-virtues',
    term: 'Intellectual Virtues',
    letter: 'I',
    definition:
      '(established term) The virtue type Aristotle describes as virtues of thought or intellect, concerning our capacities for reasoning, understanding and practical judgment; in The RCF, qualities such as futurism, creativity, teaching and goal-setting can align with it.',
    chapter: 'Ch 6',
  },
  {
    id: 'internal-resonance',
    term: 'Internal Resonance',
    letter: 'I',
    definition:
      'Why we make decisions: how we align our decisions and identity with the DRIVEs, values and virtues we embody. It widens the Window of Choice and sustains an authentic life.',
    chapter: 'Ch 7',
  },
  {
    id: 'interoception',
    term: 'Interoception',
    letter: 'I',
    definition:
      "(established term) The body's natural ability to sense its internal state, which contributes importantly to how we feel our emotions. It is a biological process present in all of us, with substantial individual differences, and it can be hard to measure; how accurately we sense our body's signals and how confident we feel about them don't always line up. Somatic awareness may help us better hear what interoception is already picking up.",
    chapter: 'Ch 2',
  },
  {
    id: 'interpersonal-effectiveness',
    term: 'Interpersonal Effectiveness',
    letter: 'I',
    definition:
      '(established term) Skills that include asking for what we need, saying no, and protecting our self-respect and our relationships (Linehan, 1993).',
    chapter: 'Ch 10',
  },
  {
    id: 'interpretation-flexibility',
    term: 'Interpretation Flexibility',
    letter: 'I',
    definition:
      '(established term) The ability to recognize multiple possible interpretations within and across ambiguous situations (the researchers\' term; The RCF\'s "Both/And" Thinking builds on a similar reflective move).',
    chapter: 'Ch 9',
  },
  {
    id: 'interpretive-hygiene',
    term: 'Interpretive Hygiene',
    letter: 'I',
    definition:
      "The practice of keeping what happened, what we think it means, how we feel about it, and what we decide it says about us separate enough that one doesn't quietly pass itself off as another.",
    chapter: 'Ch 11',
  },
  {
    id: 'intrinsic-motivation',
    term: 'Intrinsic Motivation',
    letter: 'I',
    definition:
      "(established term) Motivation that comes from within, rooted in Self-Determination Theory's three pillars: Autonomy, Competence and Relatedness (Deci and Ryan).",
    chapter: 'Ch 8',
  },
  {
    id: 'isolation-illusion',
    term: 'Isolation Illusion',
    letter: 'I',
    definition:
      'States that the problem we are experiencing is only pertinent to us.',
    chapter: 'Ch 9',
  },
  {
    id: 'judgment-loop',
    term: 'The Judgment Loop',
    letter: 'J',
    definition:
      'A self-compounding pattern of distortion where we experience self-deprecation and judgments that distort how we view ourselves away from truth and reality. Six steps: Trigger, Emotional Reactivity and the Choice Point, Cognitive Dissonance and Emotional Reasoning, Confirmation Bias, Distorted Alignment, Identity Collapse and Reinforced Shame.',
    chapter: 'Ch 12',
  },
  {
    id: 'kantian-deontology',
    term: 'Kantian Deontology',
    letter: 'K',
    definition:
      "(established term) Duty-based ethics: in his 1785 Groundwork of the Metaphysics of Morals, Kant develops an account of morality centered on duty and the principles, or maxims, on which we act, rather than on an action's consequences; the rightness of the act is judged by duty itself. For Kant, moral obligation is grounded in rational principles rather than simply in our individual preferences or desired consequences; in The RCF, you choose which duties you hold as your Guardrails. Also: Deontology.",
    chapter: 'Ch 7',
  },
  {
    id: 'law-of-opposites',
    term: 'The Law of Opposites',
    letter: 'L',
    definition:
      "When we want something in life, its correlated opposite shows up right alongside it: the work we must do to get what we want. A philosophical principle, not a scientific law: The RCF takes philosopher Zaiga Ikere's law of opposites into action and change.",
    chapter: 'Ch 8',
  },
  {
    id: 'legacy-arc',
    term: 'Legacy Arc',
    letter: 'L',
    definition:
      'The long-term trajectory of our Identity Evolution and the impact it leaves on ourselves and others, emerging from our daily, moment-to-moment choices, DRIVE activations, Value/Virtue System, and resonance.',
    chapter: 'Interlude',
  },
  {
    id: 'legacy-resonance',
    term: 'Legacy Resonance',
    letter: 'L',
    definition:
      "The RCF's first Meta-Value: our long-term pattern of life, created by our moment-to-moment alignment and choice embodiment; the continuity of our choices, our presence, and our relational impact.",
    chapter: 'Interlude',
  },
  {
    id: 'lens-of-awareness',
    term: 'Lens of Awareness',
    letter: 'L',
    definition:
      'Our Inner Lens of how we perceive the world, widened by Embodied Awareness beyond the Tunneled Lens; widening it helps us become more cognizant of the world around us. Also: Inner Lens.',
    chapter: 'Ch 1',
  },
  {
    id: 'levels-of-awareness',
    term: 'Levels of Awareness',
    letter: 'L',
    definition:
      "Within The RCF, the three-layer model of the mind (conscious, subconscious, unconscious) through which we can experience conscious thought, accessible memories and habits, and deepened drives and instincts. The RCF's own practical adaptation of the tradition of Freud's topographic model. Also: Three Levels of Awareness.",
    chapter: 'Ch 3',
  },
  {
    id: 'light-cue',
    term: 'Light Cue',
    letter: 'L',
    definition:
      'A Cue we feel aligned and resonant with, a signal of expansion that can indicate we feel aligned with our true or chosen identity. Not the same as "good." Also: Light Cues.',
    chapter: 'Ch 3',
  },
  {
    id: 'light-signals',
    term: 'Light Signals',
    letter: 'L',
    definition:
      'Signals of positive states, read as data, not verdicts (from Chapter 2 on, also called Cues; formalized as Cue Types in Chapter 3).',
    chapter: 'Ch 1',
  },
  {
    id: 'logos',
    term: 'Logos',
    letter: 'L',
    definition:
      '(established term) Logical coherence: the structural integrity of how we process information, interpret our Cues, and justify our actions. Asks whether a Cue, DRIVE, value or virtue is true and valid. Aristotle: proof through reasoning in the argument itself; adapted in The RCF as logical coherence.',
    chapter: 'Ch 7',
  },
  {
    id: 'logos-pathos-ethos-triad-the-triad',
    term: 'The Logos/Pathos/Ethos Triad (The Triad)',
    letter: 'L',
    definition:
      "A universal calibration tool in The Resonance Core Framework™ that helps us do many things. The Triad, for short, is how we evaluate the integrity of our decisions, the coherence of our narratives, and the resonance of our Cues to ensure they fall within our Guardrails. It adapts its triangle sides from three forms of rhetorical proof Aristotle described, and acts as the checks and balances system we apply to every modular part of The DII. See also Logos, Pathos, or Ethos. Also: The Triad's Triangle.",
    chapter: 'Ch 7',
  },
  {
    id: 'loop-tracking',
    term: 'Loop Tracking',
    letter: 'L',
    definition:
      "Noticing over time that certain Cues and narratives may go together, sometimes spiraling us out of the present moment and into the mind's pull toward our past reality, so we can process them before they get out of hand. (These are not diagnostic signs of any condition.)",
    chapter: 'Ch 5',
  },
  {
    id: 'meaning-making',
    term: 'Meaning-Making',
    letter: 'M',
    definition:
      '(established term) The process researchers call meaning-making, which the RCF expands as Adaptive Meaning-Making.',
    chapter: 'Ch 9',
  },
  {
    id: 'mental-cue',
    term: 'Mental Cue',
    letter: 'M',
    definition:
      'A thought: the thoughts we experience in response to, and alongside, Somatic and Emotional Cues (step 5 of The Reality Formation Sequence). One of the three Cues (Somatic, Emotional, Mental). The stories built from them are narratives, which are separate from Cues ("Mental Cues & narratives"). Also: Mental Cues.',
    chapter: 'Ch 3',
  },
  {
    id: 'meta-value',
    term: 'Meta-Value',
    letter: 'M',
    definition:
      'One of the values that overarch the entire framework. Legacy Resonance is the first, introduced in the Part I Interlude. Also: Meta-Values.',
    chapter: 'Interlude',
  },
  {
    id: 'micro-activation',
    term: 'Micro-Activation',
    letter: 'M',
    definition:
      'The smallest, simplest means of activating our DRIVEs that still embody change and action as part of who we are. Also: Micro-Activations.',
    chapter: 'Ch 8',
  },
  {
    id: 'mind-as-the-interpreter',
    term: 'The Mind as The Interpreter',
    letter: 'M',
    definition:
      'The RCF framing of the mind as a meaning-making, prediction-and-survival machine, not a truth engine. Its job is to interpret, not to decide. Also: The Interpreter.',
    chapter: 'Ch 3',
  },
  {
    id: 'mind-loop',
    term: 'Mind Loop',
    letter: 'M',
    definition:
      'The constant replay of thoughts and suggestions over and over again with no end. Also: Loop, Loops.',
    chapter: 'Ch 5',
  },
  {
    id: 'minimally-viable-drive-mvd',
    term: 'Minimally Viable DRIVE (MVD)',
    letter: 'M',
    definition:
      'A simple, small, immediately actionable DRIVE that helps us gain momentum through action and alignment: the smallest unit of action for Identity Embodiment. In The DRIVE Propulsion Loop the MVD is the Ignition. Also: Minimally Viable DRIVEs, MVDs.',
    chapter: 'Ch 8',
  },
  {
    id: 'misinformation',
    term: 'Misinformation',
    letter: 'M',
    definition:
      'Information that is false or skewed, which distortion often shows itself in.',
    chapter: 'Ch 11',
  },
  {
    id: 'modular-overlays',
    term: 'Modular Overlays',
    letter: 'M',
    definition:
      "The modular parts of The DII (DRIVEs and the Value/Virtue System, journaling tactics, conflict, feedback, archetypes, Guardrails, Thresholds) that a reader adopts, refines or drops through Modular Precision, while The DII's basic framework stays intact.",
    chapter: 'Ch 7',
  },
  {
    id: 'modular-precision',
    term: 'Modular Precision',
    letter: 'M',
    definition:
      "The second Core Value of The RCF. It states that our identity and life's structure can be built into distinct, interchangeable Modules that plug into a unified, coherent core while also remaining individually adaptable and changeable. In other words, we choose what we want in life and leave out what we don't.",
    chapter: 'Ch 6',
  },
  {
    id: 'modularity',
    term: 'Modularity',
    letter: 'M',
    definition:
      'A way of structuring your inner life and choices into distinct, interchangeable modules (values, virtues, DRIVEs, practices) that all plug into a single, coherent, resonant core of self. It lets you selectively emphasize what matters most while your overall system of your body, Cues, emotions, narratives, and judgments stays aligned.',
    chapter: 'Ch 6',
  },
  {
    id: 'modularity-theory',
    term: 'The Modularity Theory',
    letter: 'M',
    definition:
      "(established term) The RCF's name for its systems perspective, inspired in part by Herbert Simon's work on complex, hierarchical and nearly decomposable systems: interacting parts and subsystems whose internal relationships can be stronger than their relationships with other subsystems. The parts keep a degree of relative independence while still interacting as components of the larger system.",
    chapter: 'Ch 6',
  },
  {
    id: 'modules',
    term: 'Modules',
    letter: 'M',
    definition:
      'The individual components of The RCF we use to build our identity, choosing and adapting which we want in our building blocks.',
    chapter: 'Ch 6',
  },
  {
    id: 'momentum',
    term: 'Momentum',
    letter: 'M',
    definition:
      'The force that builds through repeated action and the micro-wins that come from those activations. Also stage 4 of The DRIVE Model (Compounding Identity) and tied to step 5 of The DRIVE Propulsion Loop (Reinforcement = Small Wins).',
    chapter: 'Ch 8',
  },
  {
    id: 'moral-and-ethical-codes',
    term: 'Moral and Ethical Codes',
    letter: 'M',
    definition:
      '(established term) Frameworks guiding what a person or society believes is right or good; individual codes of conduct that run deeper than surface-level understandings. See also Moral and Ethical Guardrails.',
    chapter: 'Ch 7',
  },
  {
    id: 'moral-and-ethical-guardrails',
    term: 'Moral and Ethical Guardrails',
    letter: 'M',
    definition:
      'Guardrails rooted in your personal moral code: individual codes of conduct that run deeper than surface-level understandings, based on who you are, what you stand for, and why. They include your internal sense of right and wrong, harm, fairness, and responsibility, arise from your Value/Virtue System, lived experience, and chosen integrity, and define your moral limits.',
    chapter: 'Ch 7',
  },
  {
    id: 'moral-guardrails',
    term: 'Moral Guardrails',
    letter: 'M',
    definition: 'See Moral and Ethical Guardrails.',
    chapter: 'Ch 7',
  },
  {
    id: 'moral-virtues',
    term: 'Moral Virtues',
    letter: 'M',
    definition:
      '(established term) The virtue type that concerns ethical character and action; in The RCF, qualities such as generosity, integrity, honesty and authenticity can align with it.',
    chapter: 'Ch 6',
  },
  {
    id: 'moratorium',
    term: 'Moratorium',
    letter: 'M',
    definition:
      "Exploration without commitment: actively reviewing one's roles and belief systems but not yet committed; it has historically been associated with periods of questioning or crisis while understanding forms.",
    chapter: 'Ch 1',
  },
  {
    id: 'motivation',
    term: 'Motivation',
    letter: 'M',
    definition:
      'A passing state that begins the process: the SPARK of The DRIVE Engine. It has no Identity Alignment and is not part of the Value/Virtue System, so it cannot sustain action on its own.',
    chapter: 'Ch 8',
  },
  {
    id: 'mythic-technical-term',
    term: 'Mythic-Technical Term',
    letter: 'M',
    definition:
      "The RCF's practice of naming inner architecture in symbolic-technical language (e.g., Lens of Awareness / Inner Lens, First Gate, Cue Types). Also: mythic-technical vocabulary.",
    chapter: 'Ch 1',
  },
  {
    id: 'narrative-reframing',
    term: 'Narrative Reframing',
    letter: 'N',
    definition:
      'Within The RCF, the process of moving from the dominant narrative (the loud, conditioned story) toward a hidden narrative (what the dominant story overlooked, which can give a fuller and more accurate picture): revisiting the stories we tell about ourselves not to erase the past but to reinterpret it with clarity, compassion, and truth. Reframing is not self-deception; it is an act of looking again for what fear and conditioning may have obscured. It begins with the question "How might I rephrase this story in a more empowering way?" and runs in seven steps: Identify → Separate → Reveal → Examine → Reinterpret → Rewrite → Live. Inspired by the narrative therapy work of Michael White and David Epston; a self-reflection practice, not a form of therapy. Also: 7-step Reframing Process.',
    chapter: 'Ch 3',
  },
  {
    id: 'narrative-self-destructive-patterns',
    term: 'Narrative Self-Destructive Patterns',
    letter: 'N',
    definition:
      'Our Mental Cues and recurring thoughts in response to the same stimulus, which reveal a persistent theme across similar situations.',
    chapter: 'Ch 5',
  },
  {
    id: 'narrative-therapy',
    term: 'Narrative Therapy',
    letter: 'N',
    definition:
      'The practice in psychology of examining the stories we tell about who we are (shaped by subjective reality, reconstructive memory, and conditioning) so we can see where they are constructive, compassionate, and accurate, and where they are not. Chapter 1 names those stories (the dominant and hidden narratives); Chapter 3 teaches how to reframe them (Narrative Reframing).',
    chapter: 'Ch 1',
  },
  {
    id: 'negativity-bias',
    term: 'Negativity Bias',
    letter: 'N',
    definition:
      'A well-documented tendency: negative information can have a stronger psychological impact than equivalent positive information, and negative features can be especially memorable; it may reflect an adaptive sensitivity to potential danger and can skew narratives and threat responses that may not match our current reality.',
    chapter: 'Ch 3',
  },
  {
    id: 'next-right-thing-mindset',
    term: 'The "Next, Right Thing" Mindset',
    letter: 'N',
    definition:
      'When collapsed under stress\'s tight grip, we do literally the next, smallest, right thing: one small, aligned action (a Minimally Viable DRIVE), then another. Also: "Next, Right Thing".',
    chapter: 'Ch 9',
  },
  {
    id: 'norepinephrine-noradrenaline',
    term: 'Norepinephrine (Noradrenaline)',
    letter: 'N',
    definition:
      '(established term) Raises alertness, elevates blood pressure, mobilizes energy stores, and heightens vigilance and scanning for threats.',
    chapter: 'Ch 2',
  },
  {
    id: 'objectivity-in-journaling',
    term: 'Objectivity (in Journaling)',
    letter: 'O',
    definition:
      'By "objective" here, we mean as descriptive and non-judgmental as we can be; a journal entry is still a first-person account. Journaling creates a contemporaneous first-person record that can support reflection and pattern recognition; it does not convert subjective experience into objective truth. Also: objective.',
    chapter: 'Ch 5',
  },
  {
    id: 'opinion',
    term: 'Opinion',
    letter: 'O',
    definition:
      'Views or interpretations a person has about facts, based on their point of view, inner lens, Window of Choice, and own Cues; interpretive and personal, built from lived experience. Also: opinions.',
    chapter: 'Ch 11',
  },
  {
    id: 'optional-guardrails',
    term: 'Optional Guardrails',
    letter: 'O',
    definition:
      'Self-selected, situational or developmental Guardrails you adopt to support resonance, growth or further Identity Alignment (for example religion and spirituality, political stances). Adopted only if they resonate; never from pressure, expectation or validation.',
    chapter: 'Ch 7',
  },
  {
    id: 'over-justification-effect',
    term: 'Over-Justification Effect',
    letter: 'O',
    definition:
      '(established term) The finding that outside rewards for an activity can lower interest in it (Lepper, Greene and Nisbett). Also: overjustification effect.',
    chapter: 'Ch 8',
  },
  {
    id: 'parasympathetic-nervous-system-psns',
    term: 'Parasympathetic Nervous System (PSNS)',
    letter: 'P',
    definition:
      '(established term) The calming branch of the ANS: it helps calm the body as activity in the SNS decreases. A steady background of firing, like its resting influence on the heart, shapes organs even at rest. The RCF pictures the two branches as a seesaw, a simplification; they can also work together at times.',
    chapter: 'Ch 2',
  },
  {
    id: 'pathos',
    term: 'Pathos',
    letter: 'P',
    definition:
      '(established term) Emotional resonance through The Human Element: how emotionally and somatically resonant we are with our DRIVEs and Guardrails. Aristotle: emotional appeal to the audience; adapted in The RCF as emotional and intuitive resonance.',
    chapter: 'Ch 7',
  },
  {
    id: 'patterning',
    term: 'Patterning',
    letter: 'P',
    definition:
      "Journaling instances of the same Cue or narrative when we don't have all the information at hand, so a similar string of events, and what we might learn from it, can show up over time. A pattern is evidence of recurrence, not proof of causation.",
    chapter: 'Ch 5',
  },
  {
    id: 'peripheral-nervous-system-pns',
    term: 'Peripheral Nervous System (PNS)',
    letter: 'P',
    definition:
      '(established term) The network of nerves outside the brain and spinal cord that connects the central nervous system to the rest of the body, relaying information throughout the body. Contains the ANS and the somatic nervous system.',
    chapter: 'Ch 2',
  },
  {
    id: 'personal-construct-theory',
    term: 'Personal Construct Theory',
    letter: 'P',
    definition:
      "George Kelly's psychological model in which identity forms through learned mental filters (constructs) shaped by past experience and expectation. Also: PCT.",
    chapter: 'Ch 1',
  },
  {
    id: 'personal-ownership',
    term: 'Personal Ownership',
    letter: 'P',
    definition:
      "(established term) The conscious choice to take responsibility for our own actions, attitudes, and behaviors: carrying what is ours without carrying the weight of what isn't.",
    chapter: 'Ch 10',
  },
  {
    id: 'predictive-processing',
    term: 'Predictive Processing',
    letter: 'P',
    definition:
      '(established term) The broader idea that the brain actively generates predictions rather than passively waiting for sensory information to arrive. Barrett and Simmons describe interoceptive prediction as part of it: drawing partly on past experience and incoming sensory evidence, those predictions help shape how we interpret what is happening. Within The RCF, this helps explain why The Vast Unknown can influence how we anticipate and interpret what comes next.',
    chapter: 'Ch 4',
  },
  {
    id: 'prefrontal-cortex',
    term: 'Prefrontal Cortex',
    letter: 'P',
    definition:
      "(established term) The brain region whose systems appear to take part in registering the costs of mentally demanding choices. The RCF pictures this weighing of effort, risk, reward and uncertainty as a metaphor, not a literal calculator (McGuire and Botvinick; Botvinick and Braver; Kahneman's law of least effort).",
    chapter: 'Ch 8',
  },
  {
    id: 'principle-guardrails',
    term: 'Principle Guardrails',
    letter: 'P',
    definition:
      'Guardrails based on the principles, virtues and identity commitments you choose to live by; less about right and wrong, more about the kind of person you are becoming. A Principle Guardrail sets the limit a DRIVE operates inside.',
    chapter: 'Ch 7',
  },
  {
    id: 'principle-centered-approach',
    term: 'Principle-Centered Approach',
    letter: 'P',
    definition:
      "(established term) Stephen Covey's approach of living and leading by enduring principles. The idea of a DRIVE draws on it, and The RCF's DRIVE System builds on it.",
    chapter: 'Ch 6',
  },
  {
    id: 'principlism-autonomy-beneficence-nonmaleficence-justice',
    term: 'Principlism (Autonomy, Beneficence, Nonmaleficence, Justice)',
    letter: 'P',
    definition:
      "(established term) Beauchamp and Childress's four principles of biomedical ethics, an influential four-principle approach commonly known as principlism, developed for biomedical ethics, borrowed as a lens for defining and applying Guardrails: Autonomy, Beneficence, Nonmaleficence, Justice. Also: Bioethics.",
    chapter: 'Ch 7',
  },
  {
    id: 'processing',
    term: 'Processing',
    letter: 'P',
    definition:
      "Seeking to understand how and why a Cue or narrative is happening, in the moment, by asking data-driven questions; picking out its details, observing it as if from the outside, and documenting what we can to explore possible meaning when we're able to.",
    chapter: 'Ch 5',
  },
  {
    id: 'progress-principle',
    term: 'The Progress Principle',
    letter: 'P',
    definition:
      "(established term) Amabile and Kramer's finding that making progress in meaningful work can strongly support a positive inner work life; within The RCF it can build Momentum.",
    chapter: 'Ch 8',
  },
  {
    id: 'projection',
    term: 'Projection',
    letter: 'P',
    definition:
      '(established term) Attributing our own thoughts, feelings, or impulses to someone else.',
    chapter: 'Ch 11',
  },
  {
    id: 'psychological-reactance',
    term: 'Psychological Reactance',
    letter: 'P',
    definition:
      '(established term) The moment we feel our freedom to choose is threatened and push back.',
    chapter: 'Ch 12',
  },
  {
    id: 'reactionary-vs-responsive',
    term: 'Reactionary vs. Responsive',
    letter: 'R',
    definition:
      "In The RCF, a teaching distinction between two ways of choosing: a reaction is a more immediate response, and a response is one we've had time to examine. Reactions tend to be patterned, fast, automatic, emotionally driven, scripted actions based on past experience: survival mode, more often driven by The Threat Response Cycle, autopilot, or past experience. Responsive decisions tend to be more mindful, aligned, intentional, and identity driven: we pause to understand what our Cues mean in the full context before we settle on a decision. Response tends to come from a place of clarity and curiosity; reaction tends to come from a place of survival and fear. Also: Reacting vs. Responding, reactive vs. responsive decision-making, reactionary decision-making, responsive decision-making.",
    chapter: 'Ch 4',
  },
  {
    id: 'reality-formation-sequence',
    term: 'Reality Formation Sequence',
    letter: 'R',
    definition:
      "The RCF's practical model of how mind and body commonly interact as conscious experience unfolds, laid out in nine steps from stimulus to suggested action: Stimulus → Somatic Cue → Emotional Cue → Intuition → Mental Cue → Perceived Reality → Narrative/Judgment → Words → Suggested Action. A teaching sequence, not a literal universal neurological timeline; the steps often overlap and feed back on each other.",
    chapter: 'Ch 3',
  },
  {
    id: 'reconstructive-memory',
    term: 'Reconstructive Memory',
    letter: 'R',
    definition:
      'Remembering as reconstructive, not a literal reproduction: the brain can rebuild memories each time we recall them, and suggestion or misleading information can distort them, so recall can drift from what happened (Fivush & Grysman, 2023; Bartlett, 1932; Loftus, 2005; Loftus & Palmer, 1974).',
    chapter: 'Ch 1',
  },
  {
    id: 'resilient-alignment-core-value-3',
    term: 'Resilient Alignment (Core Value 3)',
    letter: 'R',
    definition:
      "The lived experience of staying connected to who we are, not in ideal conditions, but in the real conditions of stress, limited energy, competing demands, and the unknown parts of ourselves we are still learning to navigate. It does not require perfection: when we give in to life's demands it does not mean we have failed; we refocus, understand the collapse point, and reinstate it.",
    chapter: 'Ch 10',
  },
  {
    id: 'resistance',
    term: 'Resistance',
    letter: 'R',
    definition:
      "Pressfield's name for the internal force that opposes meaningful work. In The RCF we understand it as appearing through Cues and narratives of fear, doubt, and rationalization.",
    chapter: 'Ch 7',
  },
  {
    id: 'resonance',
    term: 'Resonance',
    letter: 'R',
    definition:
      'Within The RCF, a state of felt alignment across your Somatic, Emotional, and Mental Cues and all their dimensions, when internal experience matches your chosen identity and your external expression of that same identity.',
    chapter: 'Ch 5',
  },
  {
    id: 'resonant-action',
    term: 'Resonant Action',
    letter: 'R',
    definition:
      'An action that arises from our Identity Alignment, internal truth, and resonance. Resonance here means a sense of congruence with our examined values and chosen identity, which may coexist with discomfort, grief, effort, or uncertainty. Forced and Resonant are two ways of acting, and an action that feels forced may still be a Resonant Action we have not yet embodied.',
    chapter: 'Ch 8',
  },
  {
    id: 'response-layer-of-eq',
    term: 'Response Layer of EQ',
    letter: 'R',
    definition:
      "The RCF's 4-step corrective for the mind's default reactions: Pause → Reflect → Choose → Respond Intentionally. Turn every Cue from a default reaction into a chosen response.",
    chapter: 'Ch 3',
  },
  {
    id: 'reward-processing-anticipation-and-consummation',
    term: 'Reward Processing (Anticipation and Consummation)',
    letter: 'R',
    definition:
      "(established term) The brain's handling of a goal in two parts: anticipation (wanting) and consummation (liking). They can come apart, so a goal can feel better as an idea than as an achievement (Zheng and colleagues).",
    chapter: 'Ch 8',
  },
  {
    id: 'ritual',
    term: 'Ritual',
    letter: 'R',
    definition:
      'Grounding actions that help us prepare to enact or sustain our DRIVEs and reduce friction before or during an activation. Also: Ritualizes, Rituals, Ritual / Ritualizes.',
    chapter: 'Ch 8',
  },
  {
    id: 'rule-of-three-moves',
    term: 'The Rule of Three Moves',
    letter: 'R',
    definition:
      "The author's own example of an MVD for a stalled loop: when he has been sick or away and his workouts have suffered, he does three moves in the gym, and that is all he is required to do.",
    chapter: 'Ch 8',
  },
  {
    id: 'self-authorship',
    term: 'Self-Authorship',
    letter: 'S',
    definition:
      "The RCF's image for revising the stories in your mind's library: giving us the pen to our mind's library of knowledge so we can reframe and rewrite the script of its books with new meaning that better suits our Identity Alignment; journaling can help hold onto reframed narratives.",
    chapter: 'Ch 5',
  },
  {
    id: 'self-determination-theory-autonomy-competence-relatedness',
    term: 'Self-Determination Theory (Autonomy, Competence, Relatedness)',
    letter: 'S',
    definition:
      "(established term) Deci and Ryan's theory that lasting motivation rests on three needs: Autonomy (choosing), Competence (growing) and Relatedness (belonging). Also: SDT, The Three Pillars.",
    chapter: 'Ch 8',
  },
  {
    id: 'self-fulfilling-prophecy',
    term: 'Self-Fulfilling Prophecy',
    letter: 'S',
    definition:
      '(established term) A false belief that generates behavior helping make the belief come true.',
    chapter: 'Ch 11',
  },
  {
    id: 'self-identity',
    term: 'Self-Identity',
    letter: 'S',
    definition:
      'How we define how we see ourselves and act as we engage with the outside world; Identity for short. It answers three questions across time: "Who have I been?" (former), "Who am I?" (true), and "Who am I becoming?" (chosen). Also: Identity.',
    chapter: 'Ch 1',
  },
  {
    id: 'self-sustainability',
    term: 'Self-Sustainability',
    letter: 'S',
    definition:
      'The practice of using Momentum to make internally driven, consistent decisions and actions that align with your goals, DRIVEs, and Identity Alignment.',
    chapter: 'Ch 12',
  },
  {
    id: 'setting-an-intention',
    term: 'Setting an Intention',
    letter: 'S',
    definition:
      'Granting your body and yourself permission to go through the process and take time for the sensation, often by saying a few words out loud before a somatic scan (e.g., "I welcome this new sensation." "I\'m noticing what is safe and supportive in this moment."); it can help set the stage so the experience feels less overwhelming.',
    chapter: 'Ch 2',
  },
  {
    id: 'seven-qualities-of-an-effective-aligned-drive',
    term: 'The Seven Qualities of an Effective, Aligned DRIVE',
    letter: 'S',
    definition:
      'Desire-Rooted; Somatically Resonant; Identity-Aligned; Repeatable in Daily Life; Compatible With Your Guardrails; Oriented Toward a Vision; Evolves With You. (Seven, not five: audit item E16 is resolved.)',
    chapter: 'Ch 6',
  },
  {
    id: 'shadow-cue',
    term: 'Shadow Cue',
    letter: 'S',
    definition:
      'A contractive Cue that gives us pause through concern, worry, fear, or discomfort; it may point to distortion, outdated narratives, or unresolved past experience. Not inherently "bad": it signals that something is worth exploring. Also: Shadow Cues.',
    chapter: 'Ch 3',
  },
  {
    id: 'shadow-signals',
    term: 'Shadow Signals',
    letter: 'S',
    definition:
      'Signals of negative states, such as shame, frustration, or judgment, read as data, not verdicts of character (from Chapter 2 on, also called Cues; formalized as Cue Types in Chapter 3).',
    chapter: 'Ch 1',
  },
  {
    id: 'signals-cues',
    term: 'Signals (Cues)',
    letter: 'S',
    definition:
      'Thoughts, emotions, intuitions, inhibitions, judgments, words, and actions read as moment-to-moment data of consciousness; the raw material of Embodied Awareness. From Chapter 2 on, the book also calls them Cues (formalized as Cue Types in Chapter 3).',
    chapter: 'Ch 1',
  },
  {
    id: 'small-wins-theory',
    term: 'Small Wins Theory',
    letter: 'S',
    definition:
      "(established term) Weick's idea that recasting large social problems as a series of small wins (concrete, complete outcomes of moderate importance) makes progress possible; within The RCF it is extended to personal goals.",
    chapter: 'Ch 8',
  },
  {
    id: 'smart-goals',
    term: 'SMART Goals',
    letter: 'S',
    definition:
      '(established term) Goals defined as Specific, Measurable, Achievable, Relevant and Time-bound (after Doran, 1981; his original A, R and T were Assignable, Realistic and Time-related); they give MVDs a destination. Pairing a DRIVE or MVD with a SMART Goal is optional, though highly recommended, and happens at the Coherence stage of The DRIVE Model.',
    chapter: 'Ch 8',
  },
  {
    id: 'social-norms',
    term: 'Social Norms',
    letter: 'S',
    definition:
      '(established term) Shared beliefs about what others in a group do and what they approve or disapprove of; guidelines, not laws, specific to the people, culture and place, context-dependent and reinforced through beliefs about what others do and approve of.',
    chapter: 'Ch 7',
  },
  {
    id: 'somatic-awareness',
    term: 'Somatic Awareness',
    letter: 'S',
    definition:
      "(established term) Awareness of the body's sensations (Cues). It expands Embodied Awareness to include them, and it may help us better hear what interoception is already picking up.",
    chapter: 'Ch 2',
  },
  {
    id: 'somatic-breathwork',
    term: 'Somatic Breathwork',
    letter: 'S',
    definition:
      'One of our most accessible conscious tools, available at any moment, in most environments, for bringing the mind back into the body. Its techniques can help interrupt autopilot and influence activation, and they may create more room to respond rather than react.',
    chapter: 'Ch 4',
  },
  {
    id: 'somatic-cues-somatic-signals',
    term: 'Somatic Cues (Somatic Signals)',
    letter: 'S',
    definition:
      "The body's sensations: the felt shifts, tensions, expansions, and contractions within the body that signal something is happening, and how the body asks us to respond. Called Somatic Signals in Chapter 1; from Chapter 2 on, the book calls them Cues. Also: Somatic Cue, Somatic Sensations.",
    chapter: 'Ch 2',
  },
  {
    id: 'somatic-distortion',
    term: 'Somatic Distortion',
    letter: 'S',
    definition:
      "The bodily experience is real, but the prediction or interpretation attached to it may not fit the present: the False North of our body's compass needle. The signal is real, but the meaning may be outdated.",
    chapter: 'Ch 4',
  },
  {
    id: 'somatic-marker-hypothesis',
    term: 'Somatic Marker Hypothesis',
    letter: 'S',
    definition:
      "Damasio's influential but still-debated hypothesis that the body produces somatic markers (bodily cues) that can influence decision-making before entering conscious awareness, though explicit knowledge also plays a role.",
    chapter: 'Ch 3',
  },
  {
    id: 'somatic-recalibration',
    term: 'Somatic Recalibration',
    letter: 'S',
    definition:
      'Within The RCF, a reflective and regulatory practice informed by interoception and learning research, not a validated medical intervention. We can\'t directly control what our body responds to in the moment, but we can influence how we respond to our Somatic Cues when we notice them, and with practice, that may help our nervous system learn to respond differently over time. It updates the needle\'s magnet so it points toward the present instead of the past (True North instead of False North), in seven steps that mirror narrative reframing from Chapter 3 but begin from sensation and body awareness ("bottom-up" as a design metaphor, not a tested clinical protocol).',
    chapter: 'Ch 4',
  },
  {
    id: 'somatic-regulation',
    term: 'Somatic Regulation',
    letter: 'S',
    definition:
      "Influencing the nervous system's hyperactivity by regulating its activation level, helping the body return to a regulated Window of Tolerance.",
    chapter: 'Ch 2',
  },
  {
    id: 'somatic-response',
    term: 'Somatic Response',
    letter: 'S',
    definition:
      'Step 2 of The DRIVE Alignment Loop, taken before the Emotional Cue: what your body revealed about readiness or resistance after the action.',
    chapter: 'Ch 8',
  },
  {
    id: 'somatic-self-destructive-patterns',
    term: 'Somatic Self-Destructive Patterns',
    letter: 'S',
    definition:
      'Bodily Cues we experience in response to a situation or stimulus, noticed through somatic awareness and tracking.',
    chapter: 'Ch 5',
  },
  {
    id: 'somatic-tracking-process',
    term: 'Somatic Tracking Process',
    letter: 'S',
    definition:
      "A way of paying structured attention to the body's cues (heartbeat, breath, muscle tension) moment to moment, so we can notice them and make sense of them; adapted from the attentional approach of Somatic Experiencing, a clinician-led trauma therapy, though not a form of that therapy. Practiced as the RCF's seven steps: Center → Notice → Name → Normalize → Nurture → Translate → Choose. Also: Somatic Tracking, 7-step Somatic Tracking, STP.",
    chapter: 'Ch 2',
  },
  {
    id: 'spark',
    term: 'SPARK',
    letter: 'S',
    definition:
      "The moment something inside you lights up: the 'Aha!' moment or inner pull that says 'I need to act on this.' Stage 1 of The DRIVE Model. Motivation is the SPARK. Also: SPARKs.",
    chapter: 'Ch 8',
  },
  {
    id: 'spectrum-of-human-consciousness-and-knowledge',
    term: 'Spectrum of Human Consciousness & Knowledge',
    letter: 'S',
    definition:
      "An illustrative three-slice map of how much we may understand about ourselves and the outside world: what we know · what we know we don't know · what we don't know we don't know (The Vast Unknown, the largest slice in this illustration). The slice sizes are not measured data. Also: Spectrum of Consciousness.",
    chapter: 'Ch 3',
  },
  {
    id: 'state-of-being',
    term: 'State of Being',
    letter: 'S',
    definition:
      'The overall condition of our body and mind in any given moment, shaped by our EQ, The Threat Response Cycle, our judgments, and so on. It can enhance or distort how we perceive reality, and it can widen or collapse our Window of Choice. Also: States of Being.',
    chapter: 'Ch 4',
  },
  {
    id: 'stop-method',
    term: 'The STOP Method',
    letter: 'S',
    definition:
      '(established term) An RCF practice built on the mindfulness STOP pause (Stahl & Goldstein, 2010): Stop, Take a breath, Observe, and Proceed. In The RCF it begins with a firm spoken "Stop!" and a stop-signal hand, to interrupt a thought spiral (not suppress it) and make space to reground. Also: STOP.',
    chapter: 'Ch 12',
  },
  {
    id: 'stress',
    term: 'Stress',
    letter: 'S',
    definition:
      'An elevated sensation or Cue through a heightened sense of awareness triggered by adverse or very demanding circumstances in our lives; often the result of our triggered Threat Response from stimuli our nervous system and mind deem a threat, real or perceived, producing heightened Somatic, Emotional, and Mental Cues.',
    chapter: 'Ch 9',
  },
  {
    id: 'stress-cycle',
    term: 'Stress Cycle',
    letter: 'S',
    definition:
      'The natural rise and fall of stress, which we can mitigate and use to our advantage to make more important decisions. Also: Stress Cycles.',
    chapter: 'Ch 9',
  },
  {
    id: 'stress-illusions',
    term: 'Stress Illusions',
    letter: 'S',
    definition:
      'Narratives and thoughts that our mind perceives to threaten our goals, which can distort how we see our true success and progress. Four are named: the Urgency, Catastrophe, Identity and Isolation Illusions.',
    chapter: 'Ch 9',
  },
  {
    id: 'stress-threshold',
    term: 'Stress Threshold',
    letter: 'S',
    definition:
      'Our personal threshold of accumulated stress: the point where we start to notice we are "losing our cool," and thereby our awareness of the current situation.',
    chapter: 'Ch 9',
  },
  {
    id: 'stressors',
    term: 'Stressors',
    letter: 'S',
    definition:
      '(established term) Internal or external stimuli that your body perceives as a threat or a demand needing our attention.',
    chapter: 'Ch 9',
  },
  {
    id: 'subconscious-mind',
    term: 'Subconscious Mind',
    letter: 'S',
    definition:
      "In The RCF, shorthand for the learned patterns, memories, and expectations that shape how we've experienced the world: our autopilot behaviors and the memories and associations we draw on when needed, processed outside conscious awareness, true or not. Freud called this middle system the preconscious.",
    chapter: 'Ch 3',
  },
  {
    id: 'subjective-reality',
    term: 'Subjective Reality',
    letter: 'S',
    definition:
      'The story through which much of what we experience as "truth" passes: an individual\'s account of an event shaped in part by perception, emotion, and memory rather than by objective fact. Also: felt reality.',
    chapter: 'Ch 1',
  },
  {
    id: 'sympathetic-nervous-system-sns',
    term: 'Sympathetic Nervous System (SNS)',
    letter: 'S',
    definition:
      '(established term) The activation branch of the ANS; drives the Threat Response arc.',
    chapter: 'Ch 2',
  },
  {
    id: 'theory-of-constructed-emotion',
    term: 'Theory of Constructed Emotion',
    letter: 'T',
    definition:
      "Barrett's theory, which suggests that emotions are constructed by the brain from body signals, prediction, concepts, and context. One influence on The Reality Formation Sequence, which is The RCF's adaptation, not Barrett's model.",
    chapter: 'Ch 3',
  },
  {
    id: 'threat-response-cycle',
    term: 'The Threat Response Cycle',
    letter: 'T',
    definition:
      "The RCF label for the body's Fight / Flight / Freeze arc; runs through the amygdala, hypothalamus, and HPA Axis. Split into an Activation Arc and a Deactivation Arc. Also: Threat Response, Fight-Flight-Freeze arc.",
    chapter: 'Ch 2',
  },
  {
    id: 'threshold',
    term: 'Threshold',
    letter: 'T',
    definition:
      '(Used, not defined.) The internal window between a Data Point and our response is "called a Threshold (more on Thresholds in Part II)".',
    chapter: 'Ch 12',
  },
  {
    id: 'threshold-of-awareness',
    term: 'Threshold of Awareness',
    letter: 'T',
    definition:
      'The line above which experience becomes conscious. In Global Workspace Theory terms, information that becomes globally available as conscious experience is what we picture as crossing it; below it, processing can continue outside focal awareness.',
    chapter: 'Ch 3',
  },
  {
    id: 'topographic-model-of-the-mind-freud',
    term: 'Topographic Model of the Mind (Freud)',
    letter: 'T',
    definition:
      "Freud's early framework for the three-layer mind (he called the middle system the preconscious). Cited in Ch 3 as historical context: many of his specific ideas have since been revised or rejected, and the Levels of Awareness can be seen as an adaptation of that tradition. Also: Freud's topographic model.",
    chapter: 'Ch 3',
  },
  {
    id: 'tracking-of-emotions',
    term: 'Tracking (of Emotions)',
    letter: 'T',
    definition:
      'Remaining data-driven in understanding what our emotions are, why we might be experiencing them, and processing them to help us resolve their underlying meaning, neutrally and with curiosity.',
    chapter: 'Ch 5',
  },
  {
    id: 'true-identity',
    term: 'True Identity',
    letter: 'T',
    definition:
      "Who a person is now, honestly seen; the identity answered by 'Who am I?' Also: current identity, present self.",
    chapter: 'Ch 1',
  },
  {
    id: 'true-north-false-north',
    term: 'True North / False North',
    letter: 'T',
    definition:
      "The two headings of the body's compass needle. True North is the heading the compass should point toward: the present and who we truly are, consciously established in Step 7 of Somatic Recalibration. False North is the body's learned, outdated heading, pointing toward the past and a past version of ourselves: Somatic Distortion. Also: True North, False North.",
    chapter: 'Ch 4',
  },
  {
    id: 'truth',
    term: 'Truth',
    letter: 'T',
    definition:
      'The most grounded account of an event that reality and the best available evidence support, before we add our own meaning to it; not decided by comfort, preference, or resonance but by an objective understanding of the situation or Data Point.',
    chapter: 'Ch 11',
  },
  {
    id: 'tunneled-lens',
    term: 'Tunneled Lens',
    letter: 'T',
    definition:
      'The narrowed, everyday scope of perception that widens or tightens based on awareness; the visual metaphor for the fraction of experience the conscious mind attends to. Also: narrowed perceptual field.',
    chapter: 'Ch 1',
  },
  {
    id: 'unconscious-mind',
    term: 'Unconscious Mind',
    letter: 'U',
    definition:
      'In The RCF, the furthest Level of Awareness: processes we cannot access directly but that indirectly influence our behavior and instincts, including motor skills and body regulation and the personality and past-experience lenses through which we see the world.',
    chapter: 'Ch 3',
  },
  {
    id: 'urgency-illusion',
    term: 'Urgency Illusion',
    letter: 'U',
    definition: 'States that our goals require immediate attention.',
    chapter: 'Ch 9',
  },
  {
    id: 'urgency-suppression',
    term: 'Urgency Suppression',
    letter: 'U',
    definition:
      "Slowing supposed urgency down for clarity: assessing a decision's true time and importance through fact-finding questions, then timeboxing it to its true deadline.",
    chapter: 'Ch 12',
  },
  {
    id: 'utilitarianism',
    term: 'Utilitarianism',
    letter: 'U',
    definition:
      "(established term) Evaluates actions through their outcomes: Bentham's principle of utility considers whether an action tends to increase or diminish the happiness of those whose interests are affected. Through an RCF lens, it asks about the wider ripple effects of a choice.",
    chapter: 'Ch 7',
  },
  {
    id: 'vagally-mediated-heart-rate-variability',
    term: 'Vagally Mediated Heart Rate Variability',
    letter: 'V',
    definition:
      '(established term) A more flexible heart rhythm, what researchers measure as vagally mediated heart rate variability, a commonly used index of parasympathetic regulation of the heart; research on slow, voluntary breathing shows it can raise it (the studies test slow breathing broadly, not the 4-4-4-4 pattern). Also: HRV, heart rate variability.',
    chapter: 'Ch 2',
  },
  {
    id: 'value-values',
    term: 'Value / Values',
    letter: 'V',
    definition:
      "(established term) Beliefs about desirable goals that vary in importance and serve as guiding principles in our lives; in The RCF, vague, abstract priorities (the colors on the palette of our life's canvas) that explain why we are who we are. They are purposefully vague and broad, and some may have been shaped, at least in part, by outside influences rather than chosen. Values carry no weight on their own until they are defined in action. Also: Values.",
    chapter: 'Ch 6',
  },
  {
    id: 'value-virtue-pair',
    term: 'Value/Virtue Pair',
    letter: 'V',
    definition:
      'A value together with the virtues that embody it. The value is the why and what you believe in; its matching virtue pair is the how you embody that value through measured action.',
    chapter: 'Ch 6',
  },
  {
    id: 'value-virtue-system',
    term: 'Value/Virtue System',
    letter: 'V',
    definition:
      'The set of value/virtue pairs a person defines for themselves, so that values gain meaning through lived behavior and the mind has less room to distort them. Bold at first introduction. Also: Value/Virtue/DRIVEs System.',
    chapter: 'Ch 6',
  },
  {
    id: 'vast-unknown',
    term: 'The Vast Unknown',
    letter: 'V',
    definition:
      "The subconscious and unconscious mind: the largest slice of the Spectrum of Human Consciousness & Knowledge (\"what we don't know we don't know\") and, in the book's metaphor, the datacenter of past experience the mind interprets from (not a literal place in the brain). Where much of the knowledge of who we are takes shape; identity, behavior, and choices are strongly influenced by it. Not accessible directly, but parts of it can become more accessible through our Somatic, Emotional, and Mental Cues, narratives, and Embodied Awareness. Also: subconscious/unconscious territory.",
    chapter: 'Ch 3',
  },
  {
    id: 'venting',
    term: 'Venting',
    letter: 'V',
    definition:
      'In The RCF, expressing our Cues to others in a way that can avoid fully experiencing and processing them for understanding and decision-making; we often relay the narrative our mind created when interpreting the Cue, not the raw Cue itself.',
    chapter: 'Ch 5',
  },
  {
    id: 'verification',
    term: 'Verification',
    letter: 'V',
    definition:
      'Checking what the evidence actually supports about a Data Point, internal or external, before we ask how it aligns with our resonance, Identity Alignment, and Window of Choice.',
    chapter: 'Ch 11',
  },
  {
    id: 'virtue-virtues',
    term: 'Virtue / Virtues',
    letter: 'V',
    definition:
      "(established term) The categories by which we embody our values: virtues expand values into motion and lived behavior by giving them meaning and definition. They are the tools (paintbrushes, sponges, smudge tools, drawing knives) we use to paint our value system's colors on our life's canvas. Virtues are enduring, yet, like values, can be refined as we evolve. Virtues bridge values and behavior; DRIVEs turn virtues into repeatable action. Also: Virtues.",
    chapter: 'Ch 6',
  },
  {
    id: 'virtue-ethics',
    term: 'Virtue Ethics',
    letter: 'V',
    definition:
      "(established term) What we now call the ethics Aristotle develops in Nicomachean Ethics: virtues are stable states of character a person chooses to cultivate through practice in pursuit of flourishing. In The RCF we adapt this step: you define what flourishing means to you. Adopting it for the Value/Virtue System does not mean adopting it as one's whole ethical or moral code.",
    chapter: 'Ch 6',
  },
  {
    id: 'willpower',
    term: 'Willpower',
    letter: 'W',
    definition:
      '(established term) An everyday term for self-control and the ability to resist short-term temptations or delay gratification in service of longer-term goals. It has often been compared to a muscle that can tire with use and may grow stronger with practice; that limited-resource (ego-depletion) model has faced substantial replication challenges. Either way, it is not fully reliable on its own for long-term change.',
    chapter: 'Ch 8',
  },
  {
    id: 'window-of-choice',
    term: 'Window of Choice',
    letter: 'W',
    definition:
      'A conceptual space in The RCF that aligns with The Reality Formation Sequence: how we describe the room we have to choose between what happens to us and what we do next (the space between stimulus and response). Within The RCF, it opens when a stimulus activates the body and closes when a decision (or non-decision) is made, and The RCF locates transformation in this pivotal space, from sensation to proposed action. It widens or contracts based on what we know about ourselves and the situations we are in, and it is impacted by our State of Being, stress levels, and EQ. Also: Windows of Choice.',
    chapter: 'Ch 4',
  },
  {
    id: 'window-of-tolerance',
    term: 'Window of Tolerance',
    letter: 'W',
    definition:
      "(established term) Dr. Dan Siegel's model of the range in which the nervous system can function without becoming overwhelmed or shutting down: the regulated zone between hyperarousal and hypoarousal, where we perceive with clarity, openness, and flexibility and signals match reality. A clinical model, not a measurement (Siegel, 1999; Ogden, Minton & Pain, 2006). Also: regulated zone.",
    chapter: 'Ch 2',
  },
  {
    id: 'word-dump',
    term: 'Word Dump',
    letter: 'W',
    definition:
      "The author's grounding practice: writing everything that comes to mind, as it comes, to force the mind to slow down, then reading it back without judgment.",
    chapter: 'Ch 5',
  },
];

/** The glossary as markdown, for the site search index. */
export function rcfGlossaryMarkdown(): string {
  return RCF_GLOSSARY.map(
    (entry) => `## ${entry.term}\n\n${entry.definition} (${entry.chapter})`
  ).join('\n\n');
}
