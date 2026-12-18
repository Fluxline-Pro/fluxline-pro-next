# Changelog

Notable changes to fluxline.pro (`fluxline-pro-next`). Releases are tagged on `master` as `v<major>_<minor>[_<patch>].PROD` (tags through v3_3 end in `_PROD`) after promotion `develop` → `test` → `master`, and each has a matching [GitHub Release](https://github.com/Fluxline-Pro/fluxline-pro-next/releases).

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Amazon links corrected and completed: the color softcover now links to `/dp/B0HVGC27ZY` (the earlier softcover link was the hardcover listing), the color hardcover links to `/dp/B0HVGN29FL`, and the Volume 1 audiobook (`/dp/B0HWGKS154`) is listed on the Books page. The black-and-white softcover link is added once it shows on Amazon.
- The site-wide book bar and the home and RCF page announcement now say the RCF book is out now ("Get the book") instead of pre-order. Volume 1 is available on the Fluxline Store.
- Home page book copy, the Books page subhead and chips, and `llms.txt` now say Volume 1 is out now instead of pre-order or release-date wording.
- RCF Volume 1 facts follow the store: the audiobooks are available December 21, 2026 (was January 4, 2027) on `/books`, the book page, the offerings catalog and `llms.txt`; the book page lists Volume 1 as 698 pages, 7 x 10 inches, with its real ISBNs (black-and-white softcover 979-8-9944063-9-7, color softcover 979-8-9944063-0-4, hardcover 979-8-9944063-1-1, EPUB 979-8-9944063-3-5) instead of the placeholder ISBN, 342 pages and 6 x 9; the color hardcover no longer shares the softcover's Amazon link (its own link is still to be added); Barnes & Noble links added for the color softcover and hardcover.
- Retired the "We build congruence" and "Modular by design, resonant by nature" taglines in favor of STRUCTURE THE SHIFT (web alignment plan, Phase 1).
- Dropped the repeated tagline line under the home page callout; the callout body is now optional.
- Retired the `/cue-cards` page (web alignment plan, Phase 1). `/cue-cards` now redirects (301) to the TRI Library at theresonantidentity.com/library/, and the page leaves the search index. The shared cue-card theme component stays for now.
- Retired the "Modular by design. Resonant by nature." variant on the home page and Services subhead (now STRUCTURE THE SHIFT).
- The glossary now follows the book. A new `/resonance-core-framework/glossary/` page lists all 265 entries of Glossary – Part I from *The Resonance Core Framework™*, First Edition, Volume I, word for word with their chapter tags, dated December 13, 2026 (`src/assets/rcf/glossary-part-1.ts`). It replaces the Core Mythic Terms page, whose last version is archived in `src/assets/legal/archive/2026-12-13/glossary-mythic-terms.md`; `/legal/glossary/core-mythic-terms*` now redirects (301) to the new page. The older combined glossary (`src/assets/legal/glossary.md`, unused by any page) is archived as `src/assets/legal/archive/2026-12-13/glossary.md`, and its unused copy `src/assets/legal/glossary.ts` is removed. The glossary landing page links to the new page, and the search index lists it in place of the old one. Technical & Professional Terms is unchanged.
- The RCF page links to the new glossary from its Core Concepts section ("Read the full RCF Glossary →").

## [v3_7_1.PROD] - 2026-12-12

Ecosystem search is turned on in production (#501), plus the end-to-end test fix (#504). Tag: `v3_7_1.PROD`.

### Changed

- Ecosystem search is on in PROD (#501): the header search icon, the `/search/` page and fluxline.pro's own `/search-index.json` now work in production builds. PROD builds merge the other sites' production `/search-index.json` files and never use sample data. A sibling file that is missing, slow, invalid or from the wrong site or environment is still left out with a warning, never a build failure.

## [v3_7_0.PROD] - 2026-12-12

Ecosystem search (dev and test only), the shared AI gateway, the Support Center, the December 2026 launch book facts, and the Volume 1 eBook at $14.99. Tag: `v3_7_0.PROD`.

### Added

- Ecosystem search, in dev and test builds only (off in PROD) (#466): a header search icon and a `/search/` results page that search fluxline.pro's pages, posts, portfolio, case studies, press releases, books and Support Center articles in the browser, built at deploy time into `/search-index.json` (search document contract v2, `docs/search/CONTRACT.md`) and validated during the build. Store, CMS, TerenceWaters.com and TheResonantIdentity.com results come from sample data until those sites publish their own indexes.
- Shared AI gateway (`api/lib/ai-gateway`) with `mock`, `azure` (test only) and `wynet` upstreams, a Table storage AI quota store, and `/api/search-summary` on top of them (#467). Off by default everywhere; no AI calls run in PROD.
- Support Center at `/support`: browse by topic, search, and article pages built at deploy time from public Sanity `supportArticle` content, with a footer link, sitemap entries and a "Still Need Help?" contact band (#453). Builds empty until `SANITY_PROJECT_ID` is set; see `docs/SUPPORT_CENTER.md` and `ENVIRONMENT_VARIABLES.md`.
- "I Want to Be a Guest on The Resonant Identity Podcast" as a Book a Conversation service option, with its own step-2 question ("What would you like to discuss on the show?"). A `?service=<key>` query param on `/book/` (e.g. `/book/?service=podcast_guest`) pre-selects a service when the dialog opens, so entry links from terencewaters.com and theresonantidentity.com land with the option already checked. `/contact/` links to it directly.
- `/api/lead-status?itemId=` — a read-only polling endpoint the booking flow uses to learn when TidyCal's webhook (`/api/tidycal-webhook`) has recorded a booking, returning only `{ confirmed: boolean }`.

### Changed

- The Fluxline Volume 1 eBook is $14.99 in both the pre-order and regular windows (#494). EPUB retailers stay at $19.99 and Kindle at $12.99.
- Book facts match the December 2026 launch (#489): Volume 1 releases December 21, 2026, pre-order pricing ends January 4, 2027 (regular prices from January 5), audiobooks are available January 4, Kindle and color print are live on Amazon, and the Founders Pass is $89 for the first year with an optional $99 renewal, 20 seats, and a mid-February 2027 start for the community group, cohort sessions and CMS content. The Everything Bundle is retired. Proposed legal wording changes are in `docs/legal-proposals/2026-12-rcf-launch-updates.md` for counsel review; the live legal documents are unchanged.
- Ecosystem search pulls the other sites' `/search-index.json` files in at build time (#483). A site whose file is missing, slow, invalid, or from the wrong site or environment is left out with a build warning, never a build failure. Test builds no longer include sample data; dev builds still do. Results refresh when fluxline.pro rebuilds.
- Analytics never sees search queries (#466): GA page views drop the `q` parameter from the path, location and referrer everywhere; GA is switched off on `/search/` (before the header search navigates there, and on Back/Forward); and Google Tag Manager does not load on a page load of `/search/`.
- Newsletter unsubscribe (`/api/newsletter-unsubscribe`) keeps the Email Distribution List row and marks it: `Status` = `Unsubscribed` and `UnsubscribedAt` = the time of the request, instead of deleting it. Fluxline Books reads those two columns to honour unsubscribes. Re-subscribing (`/api/newsletter-subscribe`) clears both columns on the existing row. Column names default to `Status` and `UnsubscribedAt`; override with `SHAREPOINT_STATUS_FIELD` / `SHAREPOINT_UNSUBSCRIBED_AT_FIELD`. The `Status` check is case-insensitive and ignores surrounding spaces, so a hand-typed `unsubscribed` still counts, and reactivation is logged as such.
- Book release copy on fluxline.pro now reads "The Resonance Core Framework: Volume 1 • Part I: The Self — Inner Alignment releases December 21, 2026. Volumes 2 and 3 follow through 2027." in place of "targeted for Q1 2027"; the book is 31 chapters in three parts, a three-volume set (#473, #477).
- The `/books` call-to-action band is cut to three sentences: the Volume 1 release line, then pre-orders and the newsletter in one (#480).

### Fixed

- Book a Conversation's calendar step (#448): the TidyCal calendar now loads automatically instead of waiting for a "Load the calendar" click, and "I've Scheduled My Time" stays disabled until `/api/lead-status` confirms the booking (a 3-minute safety valve unlocks it regardless, so a slow or missing webhook never traps a real booking). `/api/lead-status` also checks the last several leads for a match rather than only the single newest, so going back to tweak an answer and resubmitting can't leave the button stuck disabled.

### Security

- `/api/lead-status` now checks booking status by the opaque SharePoint item ID returned when the lead was saved, instead of by email address, so the endpoint can no longer be used to look up whether an arbitrary email has a booking (#448).

## [v3_6_1.PROD] - 2026-11-21

A security patch release: the Next.js 16.4.6 upgrade for the November 19, 2026 advisories, plus the pre-order wording brought in line with the store (press release and RCF Preorder Terms). It also records the store's checkout legal JSON and the Preorder Terms 4.4 wording, which reached production after v3_6.PROD without an entry. It reaches production through a `test` → `master` promotion.

### Added

- `/legal-content/<doc>.json` (`terms-of-use`, `preorder-terms`, `privacy-policy`): a force-static route that publishes the text of the documents a store buyer agrees to, built from the same `src/assets/legal` content the `/legal` pages render, so store.fluxline.pro can show the current version in a checkout modal. `staticwebapp.config.json` serves it with `Access-Control-Allow-Origin: *`.

### Security

- `next` 16.4.6 and `eslint-config-next` 16.4.6 ([#432](https://github.com/Fluxline-Pro/fluxline-pro-next/issues/432)), for the Next.js advisories of 2026-11-19 (SVG rejection bypass in image optimization, HttpOnly cookie exposure on Edge routes, cache disclosure and poisoning, cross-client response injection) that affect 16.0.0 through 16.4.4. The `eslint-plugin-react-hooks` 7.0.1 and `minimatch` ^10.2.3 `resolutions` pins stay, although the new lint packages ask for ^7.1.0 and ^11.0.1. The new `@next/next/no-location-assign-relative-destination` rule adds 4 lint warnings (49 in all, 0 errors).

### Changed

- RCF Preorder Terms 4.4 quotes the store's new checkout agreement sentence (owner, 2026-11-21); Last Updated moves to November 21, 2026.
- Pre-order press release ([#435](https://github.com/Fluxline-Pro/fluxline-pro-next/issues/435)) matches the simplified store: the retired Everything Bundle ($109.99) is removed, eBook + Workbook ($39.99) is listed as its own bundle, pre-order prices hold until release instead of ending January 15, 2027, and a dated update note says so.
- RCF Preorder Terms ([#438](https://github.com/Fluxline-Pro/fluxline-pro-next/issues/438), owner decision): preorder prices and perks last until release instead of ending January 15, 2027 (section 2 key dates and 3.3), matching the store. The cancellation reminder email stays on January 15, 2027. The page header's Last Updated date now matches the document (November 21, 2026). The counsel-final record in `content/legal/2026-11-20/` is unchanged.

## [v3_6.PROD] - 2026-11-20

The Resonance Core Framework™ book pre-order launch: the counsel-final legal documents, the pre-order announcements and site-wide bar, the press release, and the Book a Conversation dialog. It reaches production through PR #393 (`test` → `master`).

### Added

- Legal documents v2, counsel-final (effective November 20, 2026, preorder launch day): Terms of Use, RCF Preorder Terms, Privacy Policy, Responsible AI Usage, Stewardship Charter and the Personal Training Waiver replace the November 6, 2026 versions at the same `/legal/` URLs. Highlights: qualified "not stored" wording naming Microsoft Azure's 30-day abuse-detection logs (Terms 9.8, Preorder 7.8, Privacy 2, 3.4, 5.6, RAI 3.1 and consent statement 1); a bold class-action waiver with small-claims and public-injunctive carve-outs, mandatory AAA mediation (Fluxline pays the mediator) and a 30-day opt-out (Terms 20); the new checkout agreement sentence (Preorder 4.4); an RCF Founders Pass section (Preorder 9); U.S. availability including DC and the territories, APO/FPO/DPO excluded; retention periods; a short EU/UK notice; and the waiver as one two-part signed packet. Sources and counsel decisions are in `content/legal/2026-11-20/` with review PDFs.
- `yarn legal:pdf` (`scripts/legal-pdf/`): renders Markdown into Letter PDFs in the Fluxline print design (navy bar, gold kicker, bordered tables, Fluxline lockup). Adds `marked` as a dev dependency.
- Home page pre-order announcement (#368): a small Mythic Gold band directly under the Resonance Core Framework section says the book is open for pre-order on the Fluxline Store, with one "Pre-order the book" button to `/book` on the store (built from `NEXT_PUBLIC_STORE_URL`, so test builds link to the test store). New `FxAnnouncement` component and `--fx-mythic-gold`, `-ink`, `-text` and `-bg` tokens (`#F5C85C`), remapped in every theme: the light theme uses a darker gold (`#7F6300`, 5.1:1) for label text, and the grayscale and high-contrast themes follow their own gold. The old `--fx-gold` is unchanged.
- The same pre-order announcement on `/resonance-core-framework/` (#374), under the page's opening buttons. Both pages render one `PreorderAnnouncement` component, so the wording and the store link are written once.
- Site-wide pre-order bar (#383): a slim bar above the header on every page reads "Pre-order for the RCF book now open", gives the expected release (late February to mid-March 2027, subject to change, the store's wording), and links to the book's page on the Fluxline Store. Transparent, with Mythic Gold label, link and bottom rule; it wraps to a few centred lines on a phone.
- Google Tag Manager (`GTM-KX39NN6Q`): the standard container snippet loads in `<head>` right after the existing Consent Mode v2 defaults (so GTM respects consent from first load), with the `<noscript>` fallback iframe as the first element in `<body>`, per Google's documented install. Gated by `NEXT_PUBLIC_GTM_ID` (empty disables it, same pattern as `NEXT_PUBLIC_GA_MEASUREMENT_ID`). The CSP report-only header allow-lists `googletagmanager.com` for `script-src`, `frame-src`, and `connect-src`.
- Press release for the book pre-order opening, dated November 20, 2026 (#379, `/press-release/`): the owner's quote, the three-part structure, the pre-order offers and their prices, and the U.S.-only notes for the RCF Founders Pass, the Everything Bundle and Identity in Motion (#399).

### Changed

- `/services` shows the RCF book image in a left rail from desktop width, like `/contact` (#420); tablets and phones keep one column.
- QA polish (#417): the Book a Conversation dialog's open and close are now clearly visible (the panel rises and settles over about half a second and fades out over a quarter second) and each step slides in; reduced motion turns it off. Filter pills on the listing pages (`/portfolio`, `/blog`, `/case-studies`, `/github`, `/press-release`) truncate to two rows on desktop as well as three on phones, with Show all / Hide all; they're clamped from the first render (no shift after load), keyboard focus on a hidden pill opens the list, and a selected pill in a hidden row keeps the list open.
- `/resonance-core-framework` opens with a small hero (#414): the RCF banner behind a card like the home page's, with the page title, the one-liner, Book a Conversation, Listen to the Podcast and Download the RCF Preview. It replaces the logo beside the heading. `FxHero` gains `compact`, `tertiaryCta`, `backgroundAlt`, `backgroundPosition`, `backgroundOpacity` and `backgroundOverlay`.
- The Book a Conversation dialog fades in (the panel rises into place) and fades out before it closes; reduced motion turns both off (#411). Option titles in steps 1 and 3 are white and their descriptions a very light grey, as on terencewaters.com.
- "Book a Conversation" replaces "Book a Free Consultation" on every booking button (#408): the header (desktop and phone menu), the home hero, Strategy & Leadership card and closing band, `/contact`, `/book`, `/services`, each service page, `/resonance-core-framework`, `/cue-cards` and the Stewardship Charter. Each one opens a new full-screen booking dialog (`FxBookingModal` + `FxBookingFlow`, ported from terencewaters.com): the same three steps (services, your needs, contact and schedule), then the prefilled TidyCal calendar, loaded only when asked. The lead still goes to `/api/lead`; if saving it fails, the dialog still offers the prefilled TidyCal link and "Send us a message". Focus stays inside the dialog and returns to the opener; Escape, the X or a tap outside closes it; the page behind does not scroll. The buttons are links to `/book/`, which opens the dialog on load and links to TidyCal without JavaScript. The service names in step 1 now match `/services` (for example "Personal Training & Wellness"); the keys sent to `/api/lead` are unchanged, and so are the `consultation_*` GA event names. The old `ConsultationStepper` modal and `BookingsButton` are removed. `FxCTABand` and `FxHero` gain `primaryBooking`; `FxButton` links now pass `onClick` and `aria-*` through.
- Header and footer cleanup (#378): the footer is now just the copyright and the Legal & Governance, Press Releases and fluxline.pro links (the long Fluxline Ecosystem rows are gone). Display & Appearance moves from the footer to an icon button at the top right of the header, on desktop and in the phone layout. "Our Content" becomes a drop-down with Blog, Portfolio, Case Studies and Press Releases, so the separate Blog and Portfolio header links are removed.
- Older posts corrected (#386): the pre-order blog post and the two RCF case studies no longer say pre-orders open in early November 2026 or that the book has four parts. They say pre-orders are open on the Fluxline Store, link to the store's book page, and give three parts. Each carries a dated update note (November 20, 2026); the blog post's address is unchanged.
- The Stewardship Contract is now the **Stewardship Charter**, a public statement of commitments that is no longer part of the Terms of Use agreement. Its page moves to `/legal/stewardship-charter/`, and `/legal/stewardship-contract*` redirects there (301, `staticwebapp.config.json`).
- `/legal` landing cards use the v2 index copy and order. Legal archives move into one folder per effective date (`src/assets/legal/archive/<YYYY-MM-DD>/`), with the November 6, 2026 versions archived under `2026-11-06/`.
- Pre-order wording (#368): the home, books, framework and `llms.txt` copy no longer says pre-orders open in early November 2026; it says they are open on the Fluxline Store, and the home page status link now goes to the store book page. `RCF_PREORDER_WINDOW` is replaced by `RCF_STORE_BOOK_URL`.

### Fixed

- Signed-in calls to this site's API (#405). Azure Static Web Apps replaces the `Authorization` header on requests to its managed functions, so `/api/entitlements` never saw the user's token. The integration client now also sends the token in `X-Fluxline-Authorization` to this site, the account API and the CMS (not the storefront, whose API is not on SWA Functions); `validateToken` reads that header first and CORS allows it.
- Home page and `/resonance-core-framework` QA fixes (#402): the About callout reads "Fluxline: We Structure the Shift" / "Modular by design. Resonant by nature."; the stat tiles center their value and label vertically, and "Various / Industries served" is now "13 / Case studies"; the "Now open for pre-order" band moves up into the Resonance Core Framework section, under the intro paragraphs; the "What the Framework Is" heading uses the standard heading color instead of gold.
- Home header on phones (#396): the site name stays on one line beside the appearance, account and menu buttons from 360px up, and ends in an ellipsis on narrower screens. The buttons keep their size; other pages' headers are unchanged.
- RCF Preorder Terms (hotfix): the page no longer publishes an internal release date. The delay rule now reads "delayed beyond the late February to mid-March 2027 window" (At a glance, Key dates, 5.3, 9.2), and the sentence naming an internal release target is removed.
- Home page avatar menu, and the Mythic Gold tint on the pre-order bar (#389).

### Security

- Newsletter sign-up (`/api/newsletter-subscribe`): bot submissions were reaching the SharePoint distribution list unfiltered — the endpoint had no rate limiting and no bot check, only a loose email-format regex. Added the same per-IP rate limiting (5/hour) and reCAPTCHA v3 verification (action + hostname + score, matching `/api/contact`'s existing pattern) that the contact form already uses. `NewsletterSignup` now fetches a token via `useGoogleReCaptcha` before posting.

## [v3_5_PROD] - 2026-11-02

### Changed

- Contact form reCAPTCHA (owner, 2026-10-26): the keys now live in Google Cloud (Security → reCAPTCHA) after Google's move of classic reCAPTCHA keys into Google Cloud projects. New values are set for `RECAPTCHA_SITE_KEY` (GitHub Actions secret, read at build time as `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`) and `RECAPTCHA_SECRET_KEY` (Azure Static Web App settings, test and prod). This is configuration only, with no code change, and it takes effect on the next test and prod builds.
- Retired the Coaching, Education & Leadership service page (owner decision): `/services/education` now redirects (301) to `/services`, and the service is removed from the services catalog, sitemap, related-services links, service JSON-LD and the ethos list. The five current offerings are unchanged. The Education & Mentoring scroll under `/services/scrolls/` is not part of this change.
- SEO and AI-crawler terms: production `robots.txt` now names the major search and AI crawlers (OpenAI, Anthropic, Perplexity, Google, Bing, Apple, Amazon, Meta, DuckDuckGo, Mistral, Common Crawl) in one allow group that repeats the `/api/` disallow (dev/test still block everything; new `robots.test.ts`). `llms.txt` gains a site summary, Services, Key terms (the framework page's own definitions), the six core values, Questions this site answers, and cross-links to TerenceWaters.com and TheResonantIdentity.com. Metadata keywords on the root layout, home, framework, services, books, and podcasts pages add the RCF terms and real search phrases. Organization, Person, and WebSite JSON-LD gain `knowsAbout` / `keywords`, and the framework page adds a "The Six Core Values" `DefinedTermSet`.
- On-page search phrases: unique titles and meta descriptions (mirrored to Open Graph and Twitter) for home, `/services`, the five offering pages, `/resonance-core-framework`, `/contact`, `/books`, `/case-studies`, `/portfolio` and `/blog`, each aimed at one specific phrase (for example "coaching and consulting for founders", "business strategy and systems alignment consulting", "personal training in Salt Lake City"). `/books` no longer repeats the brand in its title, and the case studies description drops "measurable results". Service pages read optional `seoTitle`, `seoDescription` and `imageAlt` from `src/app/services/constants.ts`, falling back to the existing title and summary. `/services` now has an H1 (the existing heading). Listing subheads on case studies, portfolio and blog name what the work covers. `/contact` opens with where Fluxline is based and links each of the five offerings; the personal training page says sessions are in person along the Wasatch Front or remote; the RCF service page links to `/resonance-core-framework`. Descriptive alt text on the contact portrait, the home services image and the service page images.
- Shorter search titles and descriptions: `seoTitle` / `seoDescription` on 51 blog, case study, portfolio, press release and book posts now render at about 50 to 60 and 120 to 160 characters, all unique. Press release pages gain `generateMetadata` (all seven had shared the listing page's title and description), the case studies and press release layouts keep the `| Fluxline.pro` title template, and tag pages read "Blog posts tagged …" / "Projects tagged …".

## [v3_2_PROD] - 2026-10-26

### Added

- Blog post "Preorders for The Resonance Core Framework™ Open in Early November" (`/blog/rcf-preorders-early-november`): the preorder teaser, what is coming (book, workbook, author-narrated audiobook), why the date moved closer, and links to both RCF case studies and the `#notify` sign-up. No prices or edition SKUs until preorders open.
- Blog post "What is Fluxline?" (`/blog/what-is-fluxline`): an About Us post explaining Fluxline in plain terms — identity alignment and the "identity blocker" concept, how The Resonance Core Framework™'s Core Values underpin the work, and the business and individual services offered, with links to the RCF page, The Resonant Identity podcast, and contact.

### Changed

- CI: the "Smoke test built output" job runs on `ubuntu-24.04` instead of `ubuntu-latest`. `ubuntu-latest` moved to Ubuntu 26.04, which Playwright 1.57.0 cannot install Chromium on.
- Case study "Nine Phases, One Source of Truth" (`rcf-publishing-pipeline-alignment`): new "Update, October 2026: the bottleneck was print" section covering pipeline v1.1.3 (styled InDesign import) and v1.2 to v1.2.3 (eBook-first print build that generates the chapter and workbook exercise as 7×10 IDML files the author verifies). Description, SEO text, technologies, metrics, results and capabilities updated to match.
- Case study "Architecting a Multi-Modal Creative and Technical Ecosystem" (`rcf-infrastructure`): new Section 09, "Field Test, The System Builds the Book", on the book pipeline removing the manual print-layout bottleneck and the preorder date it makes possible. Version 1.1; description, technologies, metrics, results and keywords updated.

- Site UI fixes (owner, 2026-10-19):
  - Home stats: the first tile reads "5+ / Projects completed" (was "E2E / Projects, from concept to launch") and the industries tile reads "Various" (was "Diverse").
  - `/resonance-core-framework`: the "How it was developed" pill row (non-clickable chips that looked like links) is gone. Its content is folded into the FAQ as question-and-answer entries ("How was the RCF developed?", the six foundations under "What is the RCF built from?", and "What are the RCF's Universal Truths?"), styled like The Resonant Identity's FAQ (teal subheading with an accent rule, answer underneath). The FAQPage JSON-LD includes the new answers.
  - `/resonance-core-framework` "You'll recognize yourself here" is rebuilt from the book Introduction's five reader assumptions (from the RCF Preview PDF), each a heading with supporting text, instead of six small cards.
  - `/services/personal-training` (and the other priced services): the program tiers render as stacked cards on phones and as a table from 768px up, with every price on one line. The "What's Included" comparison shows a tier picker and that tier's feature list on phones (partial-inclusion notes spelled out), and the full table on larger screens. Status icons now have text for screen readers and use the DSM status tokens (the old `--fx-status-*` variables did not exist).
  - `/contact`: "Book a Free Consultation" is the standout featured callout (the same `FxFeatureCallout` that `/services` uses for the RCF and Business Strategy), and its button opens the consultation flow in place instead of linking back to `/contact`. The note form stays, styled as the secondary option. On phones the portrait is hidden and the Let's Connect card moves below the main column, so the callout comes first.
- Owner decisions (2026-10-19, round 4): the DRIVE Model wheel artwork now shows Embodiment as the sixth stage, and the step 6 and wheel images are renamed `embodiment_step.jpg` and `drive_model.jpg`. "DII" only ever means The Decision Integrity Index: "The Fluxline Philosophy" calls its three phases "Discover, Integrate, Impact" without the DII label, and the DRIVE case study no longer expands DII as "Desire-Integrity-Impact". The TEST deploy no longer builds PR preview environments; closing a PR still cleans up any leftover preview.
- Owner decisions (2026-10-19, round 3): "DII Protocol" is retired and the index is "The Decision Integrity Index (The DII)" at first use, then "The DII" (home, `/resonance-core-framework` concepts, FAQ, JSON-LD and keywords, `llms.txt`, the enterprise dashboard portfolio post, playbook and prompt). Creative Truth is a Core Value only and appears in no list of framework concepts (playbook updated). The book announcement's sixth DRIVE step image (`expansion_step.jpeg`) is replaced with the new EMBODIMENT artwork (same path).
- Voice and congruence pass (copy and links only), following `.github/rcf-voice-core.md` and `.github/prompts/fluxline-pro.prompt.md`, both added in this change:
  - The book date reads "targeted for Q1 2027" everywhere it said "Late Fall 2026": home, `/books`, the book detail page, `/resonance-core-framework`, `llms.txt` and the announcement post.
  - Home stats: the experience label names its scope ("Years in Design, Development, Architecture & Product Management"), and the offering count is "5 Offerings". The services intro and the 404 page say five modular offerings.
  - `/resonance-core-framework`: the loops are the Judgment Loop and the Data Loop, the sixth DRIVE stage is Embodiment (cards, image alt text, book contents), DRIVE is expanded at first use, "DRIVE System" is now "DRIVE Model", the DII is named "The Decision Integrity Index (The DII)", and the DAS gloss expands SSI, EROI and SI. Concept anchors (`#identity-distortion-loop`, `#identity-alignment-loop`, `#drive-system`, `#dii-protocol`) are unchanged so cross-site links keep working.
  - Behavioral Gravity uses the approved gloss in Core Concepts, the FAQ and the JSON-LD.
  - Claims: the FAQ "Is the RCF research-backed?" is now "What is the RCF built from?", the heading "Tested before it was written down" is "How it was developed", and Strategic Innovation reads "disciplined, repeatable practice" instead of "proven methodologies".
  - The Resonance Core Framework™ carries ™ at first use on the home, podcasts and book detail pages.
  - `/services` and the home services list open with the RCF in its own "Foundation" section (the method every engagement uses), followed by Strategy & Leadership, Brand & Digital Presence and Body & Practice. The RCF no longer sits under Body & Practice, and home no longer shows an empty Strategy & Leadership label above it.
  - Creative Truth appears only as a Core Value; it is no longer listed as a framework concept or named in the canonical RCF paragraph.
  - Home stats no longer show the unsourced "50+ Projects Delivered" and "10+ Industries Served": the tiles read "E2E / Projects, from concept to launch" and "Diverse / Industries served".
  - Every consultation CTA, the nav button and the `/book` title say "Book a Free Consultation".
  - "What It's Built On" names "The RCF's Universal Truths, which shape Fluxline's ethos and mission" instead of "Universal human truths".
  - Book announcements also say preorders open in early November 2026 (new `RCF_PREORDER_WINDOW` constant): the home framework summary and book card, the `/books` subhead, badges, preorder callout and "Want to know when it lands?" band, the book detail callout and book page copy, the RCF page `#notify` card and `llms.txt`.
  - Published posts use current RCF terms: the sixth DRIVE stage is Embodiment in the book announcement (gallery alt text and caption) and both DRIVE Model assessment posts (blog and case study), "Universal human truths" reads "The RCF's Universal Truths" in the book announcement, and "The Fluxline Philosophy" says "disciplined, repeatable practice" instead of "proven methodologies".
- Blog and Portfolio are in the main navigation. The desktop link row now starts at 1,240px (the hamburger menu covers narrower widths) so seven links fit without labels wrapping mid-word.
- The RCF page has a "Be notified when the book lands" sign-up (`/resonance-core-framework#notify`), and `/books` "Want to know when it lands?" embeds the same form. "Be notified at launch" links on fluxline.pro point to it instead of `/contact`.
  - Footer: the cross-sell nav is labelled "Fluxline Ecosystem" (was "The RCF Ecosystem") and lists the shared Listen, Read and Work lines; the author link reads "By Terence Waters: Founder & CEO, author, systems architect, and identity coach." and goes to terencewaters.com/about/. "Explore the Podcast" goes to theresonantidentity.com/start-here/. The TRI Newsletter description adds "Book launch updates included."

### Fixed

- The TRI Newsletter sign-up boxes on `/contact` and `/podcasts` never sent anything (the button had no handler and nothing called `/api/newsletter-subscribe`). A shared `NewsletterSignup` component now subscribes and shows the API's response.
- Detail-page CTA bands linked every primary button to `/contact` and dropped the second button: "Explore More Articles" (blog posts), "Resonance Core Services" (books) and "View Our Services" (case studies) now go where they say, and both buttons render.
- `yarn lint` is clean again (0 errors; 45 warnings remain, mostly `<img>` and hook-dependency advisories): the six `react-hooks/set-state-in-effect` cases are rewritten (hydration flags via `useSyncExternalStore` in `ConsentBanner`, `AuthContext` and `TestimonialCarousel`; the consultation draft is restored through lazy `useState` initializers; the stepper resets its status with the state-from-props pattern; the rail layout schedules its first measurement on the next frame), the four `any` casts are typed, the unescaped quotes are escaped, and the empty props interface is a `Record<string, never>`. ESLint now treats `api/`, `scripts/` and `jest.config.js` as CommonJS and ignores the vendored `docs/dsm_v1_0/` template bundles and local `.claude/` worktrees.
- `case-study-content.test.ts` checks for *quantitative* retention, return or churn claims again (a retention term together with a percentage, multiplier or month/year count on the same line) instead of failing on every qualitative mention; the suite is green (137/137).

### Removed

- The main site's own Stripe book-checkout path, redundant since the storefront took over purchase ([#260](https://github.com/Fluxline-Pro/fluxline-pro-next/issues/260)): the `create-checkout-session`, `get-order` and `stripe-webhook` Functions, the `stripe` dependency of the API, and the `STRIPE_*` entries in `local.settings.sample.json`. `/books` already hands off to the storefront. The `STRIPE_*` SWA settings are removed from TEST with this change and must be removed from PROD at the next production promotion, not before.
- Dead SWA settings `CMS_API_BASE_URL`, `LEAD_API_SECRET` and `ENTRA_ALLOWED_AUDIENCES` (no reader in `api/` or `src/`) are removed from TEST; PROD at the next promotion.

### Security

- Dependency audit ([#260](https://github.com/Fluxline-Pro/fluxline-pro-next/issues/260)): `next` 16.3.8, `axios` ^1.20.0, `dompurify` ^3.4.16, plus `resolutions` pinning the vulnerable transitive packages (`minimatch`, `picomatch`, `ajv`, `ws`, `flatted`, `source-map-js`, `esbuild`, `compression`, `diff`, `sharp`). `yarn audit` on `develop` goes from 184 advisories (1 critical, 122 high) to 20, all in `braces` and `sprintf-js`, for which no patched release exists. API: `nodemailer` ^10.1.0 and `jest` ^30; the 19 remaining API advisories are jest-internal (`js-yaml` 3 via `argparse`) with no fix available. The Dependabot tab counts against `master`, which has not been promoted since v3_1_PROD; those clear when this reaches `master`.

## [v3_1_PROD] - 2026-10-05

This is the first production deploy since 2026-09-23. A duplicate route in `staticwebapp.config.json` made Azure Static Web Apps reject every test and production deploy from 2026-09-26, so the work below (plus anything merged to `master` after the 2026-09-23 build) reaches the live site with this release.

### Added

- `/resonance-core-framework` is now the single source of truth for the Resonance Core Framework®, with crawlable JSON-LD rendered in the static HTML and updated RCF copy for SEO and AI visibility. `/resonance-core` redirects there. ([#282](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/282))
- `/llms.txt`: a plain-text site summary for AI crawlers. It was already on `master` but had never been deployed. ([#289](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/289))
- Case study *Nine Phases, One Source of Truth*: the RCF publishing pipeline alignment. ([#281](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/281))
- Blog post on role separation and platform duties across the Fluxline CMS ecosystem. ([#279](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/279))
- A deploy guard: the test and production workflows run `src/staticwebapp-config.test.ts` before building. It fails on duplicate routes, unsupported redirect codes, or a missing legal-PDF header override. ([#289](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/289), [#292](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/292))

### Fixed

- **Deploys:** removed the duplicate `/resonance-core/` route that SWA rejected as a duplicate of `/resonance-core`, which had blocked every deploy since 2026-09-26. ([#289](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/289))
- **Articles of Conversion:** restored the Articles of Conversion and Statement of Conversion PDFs, with inline previews and downloads. ([#288](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/288))
- **Legal PDF previews:** `/assets/legal/*` is served with `X-Frame-Options: SAMEORIGIN`, so the inline previews aren't blocked by the site-wide `DENY`. Every other path keeps `DENY`. ([#292](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/292))
- **Auth:** the API's token validation now defaults `ENTRA_API_AUDIENCE` to `api://fluxline-account`, the Application ID URI that actually exists in the External ID tenant. ([#286](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/286))
- **Tech debt:** image imports are typed as `StaticImageData`, taxonomy redirects are fixed, and dead environment variables are removed. ([#285](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/285))
- **Storybook:** upgraded to 10.6 so `yarn build-storybook` works again. ([#284](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/284))

### Security

- Resolved all 118 open Dependabot alerts (8 critical, 53 high, 51 moderate, 6 low), including Next.js 16.3.3 and the API's nodemailer 9.1.1, plus a lockfile refresh. ([#283](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/283))

### Operations

- **PR preview cleanup:** PR preview environments are now reliably deleted. A per-PR `concurrency` group queues the close behind any in-flight upload instead of racing it. The `pull_request` trigger is unfiltered, so retargeting a PR away from `master`/`test` also removes its preview. The close step drops build inputs that did nothing. ([#294](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/294))
- Removed six stale PR preview environments (from PRs closed or merged as far back as December 2025) from the test and production Static Web Apps. They had used every Free-tier staging slot, which made PR deploy checks fail.

## [v3_0_1_PROD] - 2026-09-19

### Changed

- Sign-in is delegated to the Fluxline Account Portal, and MSAL is removed from the site. ([#274](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/274))
- The signed-out sign-in entry is hidden from the production navigation. ([#277](https://github.com/Fluxline-Pro/fluxline-pro-next/pull/277))

## [v3_0_PROD] - 2026-08-27

The first production release of the Next.js rebuild of fluxline.pro, migrated from the legacy React SPA.

### Added

- **Foundation:** Next.js App Router with static export to Azure Static Web Apps, an SSR-safe theme system on Fluent UI with SCSS, AA-compliant button theming, and the Inter font.
- **Pages:** home, services and service details, about, contact (Azure Functions plus SMTP), Scrolls (white papers), press releases, case studies, testimonials, the Fluxline Ethos, and the legal and reference pages.
- **Content engine:** a unified Markdown renderer, the file-based blog with tag and category filtering, portfolio with MDX, and SSG throughout.
- **Layout:** `UnifiedPageWrapper`, which consolidates the page wrappers; `ViewportGrid`; the settings panel; and the CueCard component and archive page.
- **SEO foundation:** metadata, `robots.txt`, `sitemap.xml`, and route layouts.

See the [v3_0_PROD release](https://github.com/Fluxline-Pro/fluxline-pro-next/releases/tag/v3_0_PROD) for the full PR list.

[v3_6_1.PROD]: https://github.com/Fluxline-Pro/fluxline-pro-next/compare/v3_6.PROD...v3_6_1.PROD
[v3_6.PROD]: https://github.com/Fluxline-Pro/fluxline-pro-next/compare/v3_5_PROD...v3_6.PROD
[v3_5_PROD]: https://github.com/Fluxline-Pro/fluxline-pro-next/compare/v3_4.PROD...v3_5_PROD
[v3_2_PROD]: https://github.com/Fluxline-Pro/fluxline-pro-next/compare/v3_1_PROD...v3_2_PROD
[v3_1_PROD]: https://github.com/Fluxline-Pro/fluxline-pro-next/compare/v3_0_1_PROD...v3_1_PROD
[v3_0_1_PROD]: https://github.com/Fluxline-Pro/fluxline-pro-next/compare/v3_0_PROD...v3_0_1_PROD
[v3_0_PROD]: https://github.com/Fluxline-Pro/fluxline-pro-next/releases/tag/v3_0_PROD
