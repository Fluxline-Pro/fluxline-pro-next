# RCF voice and terminology core (shared by all three site prompts)

Copy this file into each site's repo (suggested path: `.github/rcf-voice-core.md`). Each site prompt tells Copilot to read it first. The book is **not** in these repos, so everything Copilot needs from the book is written out below. Do not look for it elsewhere and do not invent definitions.

Owner: Terence Waters, Fluxline Resonance Group, LLC. Audit date: 2026-10-11. Audit file: `Website_Review_2026-10-11.md` (v3).

---

## 1. Scope

- This is a **copy and link pass**. Do not change layout, design tokens, routes, behavior, or build config except where a copy change forces it (a card that no longer fits, an empty heading). If a change needs a new UI component, **stop and flag it** instead of building one.
- Never publish. Open a PR to `develop` and stop. A human reviews and merges.
- Apply the **Apply** list in your site prompt. For every **Hold** item, change nothing and list every place it appears (file path, line, current text) in the PR description.

## 2. Decisions the owner has made (apply)

1. **Marks.** Use ™ on The Resonance Core Framework™. Never ®. Put ™ on the first use on each page and in the page title, H1, Open Graph and Twitter text. After that use RCF. Do not sprinkle ™ on every mention. **Scope (owner, 2026-10-19):** ™ is for public-facing digital only (websites, social, posts). Every book edition (print, eBook, Kindle) uses ®, so don't flag ® in the book.
2. **Book date (owner, 2026-12-11).** The Resonance Core Framework™ is 31 chapters in three parts, released as a three-volume set. *The Resonance Core Framework: Volume 1 • Part I: The Self — Inner Alignment* releases **December 21, 2026**; Volumes 2 and 3 follow through 2027. Use `RCF_RELEASE_LINE` / `RCF_RELEASE_SHORT` in `src/lib/resonanceCore.ts`. The exact retail subtitle (IngramSpark and Amazon) is "The Resonance Core Framework: Volume 1 • Part I: The Self — Inner Alignment"; use it verbatim, including the bullet and the em dash, which are exempt from the em-dash rule. Do not name Volume 2 or 3 titles or dates until the owner confirms them, and never present Volume 1 as the complete work. Pre-orders are open on the Fluxline Store. This replaces the earlier "targeted for Q1 2027" and "late February to mid-March 2027" wording. The press release dated 2026-11-20 is a historical record and is not rewritten.
3. **Experience.** The figure is **20+ years in design, development, architecture, and product management, and 3+ years in consulting.** The old 15+ figure is retired. Do not write "20+ years of consulting."
4. **"Be notified at launch."** Every such link goes to `https://fluxline.pro/resonance-core-framework/#notify` (the RCF page's newsletter sign-up), not /contact (owner, 2026-10-19).
5. **Behavioral Gravity** means the pull a regulated, steady person has on the people around them (the book glossary meaning). It does **not** mean the pull of habits on you. Use the gloss in Section 4 verbatim.
6. **Loops.** "Identity Distortion Loop" becomes **Judgment Loop**. "Identity Alignment Loop" becomes **Data Loop**. Remove any "(book name: …)" aside once renamed.
7. **DRIVE.** Stages are Spark, Coherence, Activation, Momentum, Endurance, **Embodiment**. Never "Expansion." Expand DRIVE once per page at first use. Use **DRIVE Model** for the six-stage model, **DRIVE** or **DRIVEs** for the pattern itself. Retire "DRIVE System."
8. **DAS.** Keep Decision Alignment Score (DAS). Where SSI, EROI or SI appear, expand them once at first use, or leave them out of the gloss.
9. **Offerings.** There are **five**: The Resonance Core Framework™, Brand & Experience Design, Web Development & Digital Architecture, Business Strategy & Systems Alignment, Personal Training & Wellness. **Fractional Leadership is not an offering.** Remove it from cards, lists and copy. Leave its route file in place (see Hold).
10. **Claims.** Remove "research-backed," "proven," "tested," "clinically," and similar. Replacements are given in the site prompts.

**Further owner decisions (2026-10-19, already applied on the Fluxline branch):**

- **Creative Truth** is a Core Value, not a framework concept (owner, 2026-10-19). Do not list it among framework concepts or named tools; keep it in Core Values lists. What it means (owner): standing up for your identity when you need to, or choosing not to. It brings clarity to why you made a decision, or to a situation, or it can stay unexpressed. Like assertion, but it does not require agreement or for anyone to change their point of view. A critical Core Value in The RCF; it is a value someone practises, so mentions of it as a lived practice in posts are correct.
- The booking CTA reads **"Book a Conversation"** (owner, 2026-11-18, #408; it was "Book a Free Consultation").
- The footer cross-sell label was **"Fluxline Ecosystem"**. The fluxline.pro footer no longer carries the cross-sell block (owner, 2026-11-12, #378); see Section 7.
- **Universal Truths** wording: "The RCF's Universal Truths, which shape Fluxline's ethos and mission."
- **Services structure:** the RCF comes first as the **Foundation**, then Strategy & Leadership, Brand & Digital Presence, Body & Practice.
- **Stats:** unsourced counts are softened, not inflated (no "50+ Projects Delivered" or "10+ Industries Served").
- **Author title lines per site:** Fluxline: "Founder & CEO, author, systems architect, and identity coach". TerenceWaters.com: "author, architect, and solopreneur". TheResonantIdentity.com: "host, author, systems architect, and identity coach".

## 3. Locked terms: never rename, re-case, translate, or remove

- The Resonance Core Framework™ (first use), then RCF.
- Six core values: Embodied Awareness, Modular Precision, Resilient Alignment, Somatic Discipline, Creative Truth, Strategic Innovation. (Identity Alignment is a construct. Legacy Resonance, Systemic Coherence and Embodied Integration are Meta-Values. Never mix the three.)
- DRIVE (Directional, Repeatable, Identity-Aligned Virtuous Expressions).
- Judgment Loop, Data Loop, Behavioral Gravity, Identity Coherence, Window of Choice, Distortion, Truth, the First Gate, Cues (a synonym for Signals), Guardrails.
- The Decision Integrity Index (The DII), Self-State Integrity (SSI), Emotional Return on Investment (EROI), System Impact / Shadow Index (SI), Decision Alignment Score (DAS), Resonance Integrity Score (RIS), Threshold Integrity Score (TIS). Always 'The Decision Integrity Index' / 'The DII', capitalized 'The'; 'DII Protocol' is retired (owner, 2026-10-19). DII only ever stands for Decision Integrity Index; never expand it as anything else (e.g. not "Discover, Integrate, Impact" or "Desire-Integrity-Impact") (owner, 2026-10-19).
- Fluxline, "Structure the Shift", "Modular by design. Resonant by nature.", "Resonance, not force."
- Mission line approved for reuse: "Fluxline builds systems that work, brands that connect, and practices that last."
- Fluxline Ecosystem: "a workflow of apps, services, and frameworks based off The Resonant Identity Podcast and The Resonance Core Framework™ to support human growth, transformation, and data-driven decision-making."

You may add a one-sentence gloss beside a locked term. You may not change the term.

## 4. Approved first-use glosses

Use these wording choices. Add one gloss at the **first use on each page**, then use the term normally. If a term is not in this table, **do not invent a gloss**; flag it.

| Term | Gloss |
|---|---|
| The Resonance Core Framework™ | A practical system for making change that holds, built on alignment rather than force. |
| Resonance | Alignment between your identity, values, feelings, and actions. |
| Behavioral Gravity | The pull a steady, regulated person has on the people around them, drawing others toward calm, presence, and clarity through how they show up. |
| Identity Coherence | When your values, expression, and behavior agree. |
| Window of Choice | The space between a trigger and your response where a conscious, identity-aligned choice becomes possible. |
| DRIVE | Directional, Repeatable, Identity-Aligned Virtuous Expressions: repeatable actions that move you toward the person you are becoming. |
| DRIVE Model | Six stages (Spark, Coherence, Activation, Momentum, Endurance, Embodiment) that carry a DRIVE from first spark to lived identity. |
| Judgment Loop | The cycle where judgments about yourself and others reinforce a distorted view of identity. |
| Data Loop | The practice of treating Cues as information: notice them, trace where they come from, test whether they are true, then decide. |
| Cues | The thoughts, emotions, and body signals you read as information. |
| The First Gate | Your body and nervous system, where Cues start and reality gets formed. |
| The Decision Integrity Index (The DII) | The RCF's way of checking whether a decision lines up with your identity and values. |
| Decision Alignment Score (DAS) | The score a single decision earns inside The DII. |
| The Human Element | The shared layer of emotion, sensation and intuition that shapes how people respond before they think or speak. |
| Attunement | Meeting another person's cues with presence and steadiness, staying rooted in your own resonance instead of absorbing or mirroring their state. |
| Somatic Discipline | Reading and regulating your Somatic and Emotional Cues in real time, so you respond from alignment instead of reactivity. |
| Whole-Brain Listening | Listening with cognitive clarity, emotional attunement and somatic awareness at once, so you hear what is meant as well as what is said. |

**Do not add** any DII scale, scoring formula, or number meaning. Existing mentions of "1 to 5" are Hold items.

## 5. Voice

- Precise, calm, human, a little architectural. Short sentences, one idea each. Say what the thing is, then what it does for the reader.
- Concrete over abstract. Smart reader, new to the framework. Do not talk down and do not over-explain.
- No hype or filler: unlock, leverage, supercharge, game-changing, "in today's fast-paced world."
- Headings name the thing ("What we build for you"). They do not tease.
- Mythic or architectural imagery (gates, structure, compass) is welcome sparingly in a framing line, never in place of a plain statement.
- **No em dashes in anything you write.** Use a period, comma, or colon. Do not rewrite existing em dashes unless a Hold or Apply item touches that sentence.
- Site register stays different on purpose: Fluxline is calm and structural, TerenceWaters.com is warm and first person, TheResonantIdentity.com is invitational and second person. Keep each. Do not homogenise them.
- **Topic first.** Draft long-form content about the topic itself, not as a report on a source. Remove first-person and third-person narrative ("the host explains", "the episode explores", "this article discusses") unless the context needs it or the site register calls for it (TerenceWaters.com keeps first person for personal essays). Recounting what a source says is fine when it carries content. Full rules: `CLAUDE.md`, Drafting Content.
- **Capitalize constructs exactly as listed** in `CLAUDE.md` (Capitalization of Constructs). When "the" comes before a construct, capitalize it too (The Window of Choice). General words like empathy and attunement stay lowercase, including where section 4 glosses them.

## 6. Hard constraints

- **Trade secrets.** Do not name any unreleased app, code name or internal system, and do not describe how an unreleased product works. The only allowed description is generic: the Fluxline Ecosystem supports SMART goal-setting, journaling, and DII scoring tied to the RCF. No technology choices, feature lists or security mechanics.
- **No unsupported claims.** No new statistics, outcomes, testimonials or superlatives. No medical, therapeutic or clinical claims. The RCF is a decision and identity framework, and life coaching is not therapy.
- **No** "WCAG certified" and **no** "official Microsoft partner."
- **No personal narrative.** No health or personal-life anecdotes in marketing copy. Leave case studies marked as personal narratives alone.
- **Out of scope:** anything under `/legal`, and the Glossary page. Note any mismatch you see between the Glossary page and this file in the PR description.
- Keep metadata in sync with any copy you change: page titles, descriptions, Open Graph and Twitter text, JSON-LD, `llms.txt`, sitemap labels.

## 7. Shared cross-sell block (add to each site's footer, same order)

**Not used on fluxline.pro or theresonantidentity.com (owner, 2026-11-11 and 2026-11-12).** The owner found the long footer links unhelpful: both footers now hold only the copyright and a short link row. Do not add this block back to either. The wording below still applies wherever the three lines are used in body copy.

Reuse the existing footer link list or nav. Do not build a new component. On the site you are already on, that line is plain text, not a link.

```
Listen: The Resonant Identity Podcast. Where the Framework is spoken.   -> https://theresonantidentity.com/start-here/
Read: The Resonance Core Framework™. Where the Framework is mapped.     -> https://fluxline.pro/resonance-core-framework/
Work: Fluxline. Fluxline builds systems that work, brands that connect, and practices that last.  -> https://fluxline.pro/
By Terence Waters.                                                       -> https://terencewaters.com/about/
```

## 8. Repo and PR standards (FRG-ENG-STD-001)

- Branch off `develop`: `docs/voice-congruence-pass`. Open the PR to `develop`. Never commit to `main`, `test` or `develop`.
- Conventional Commits, imperative, 72 characters or fewer, e.g. `docs(copy): replace Late Fall 2026 with targeted Q1 2027`. One commit per concern.
- Update `CHANGELOG.md` under `## Unreleased`. Update `copilot-instructions.md` only if you change a pattern.
- No hard-coded hex, pixel or font values. Copy only; if a copy change needs styling, stop and flag.
- Build, lint, type-check and tests must pass. Update snapshots only where the diff is a copy change, and explain each snapshot diff in the PR.
- PR description must include: **What Changed, Why, How, Testing, Screenshots/Preview, CHANGELOG entry, DoD checklist**, plus:
  - **Applied:** every file changed.
  - **Held:** every Hold item with file, line and current text.
  - **Left alone:** every file deliberately untouched, with the reason.
  - **Questions for the owner:** anything you could not trace to this file.
- This PR is AI-generated and needs human review before merge.

## 9. Do not decide

If any of these come up, leave the text as is and list it for the owner: a claim, number or date you cannot trace to this file; a rewrite that would change the meaning of a framework term; a page where the best fix is structural; a term that needs a tooltip or glossary link instead of an inline gloss.
