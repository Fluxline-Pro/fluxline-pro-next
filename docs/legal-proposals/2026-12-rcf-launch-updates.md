# Proposed legal updates for the December 2026 RCF launch

**Status:** proposal only, for Terence to verify with counsel. No live legal document was edited in this change.
**Prepared:** December 12, 2026 (issue [#489](https://github.com/Fluxline-Pro/fluxline-pro-next/issues/489)).
**Scope:** `src/assets/legal/*` (live documents) and `content/legal/2026-11-20/*` (source copies and notes). Anything uncertain is marked **Counsel to confirm**.

## The new facts these changes must reflect

- Volume 1 releases **December 21, 2026**. The audiobooks (Volume 1 and the three-volume series) are available **January 4, 2027**, sold direct on Fluxline.
- Pre-order pricing ends **January 4, 2027, 23:59 Mountain Time**. Regular prices apply from **January 5, 2027**.
- Kindle ($12.99) and the color softcover and hardcover are **live on Amazon**. The black-and-white softcover is **not live yet**.
- Founders Pass: $89 for the first year (one-time), then **optional** $99 renewal, **limited to 20 seats**, United States only. The community group, cohort sessions and CMS content **start mid-February 2027**. No automatic renewal.
- The Everything Bundle is retired.

## How to read the line references

- `src/assets/legal/preorder-terms.ts` carries the same text on the same line numbers as `preorder-terms.md`.
- The Terms of Use copy under `content/legal/2026-11-20/` has the **same** line numbers as `src/assets/legal/terms-of-use.md` (5.1 is line 89, 9.5 is line 170).
- The Preorder Terms copy under `content/legal/2026-11-20/02_RCF_Preorder_Terms_v2.md` matches `src/assets/legal/preorder-terms.md` up to line 35 and then sits one line earlier (for example 5.1 is line 73 in `src/assets/legal/` and line 72 in `content/legal/`).
- **The two Preorder Terms copies are not identical today.** The `content/legal/` copy is older. It still says "Preorder prices and perks end | January 15, 2027. We email a cancellation reminder the same day." (line 35) and "Preorder prices and perks end on January 15, 2027. After that date, some bundles and offers stop selling..." (3.3, line 50), where the live copy says "last until release" (lines 35 and 51). Its Last Updated line (6) and the Section 4.4 checkbox text (line 64) also differ. The live text is quoted below; counsel should decide whether `content/legal/` is brought up to the new live text or regenerated from it, so the two end up identical.

---

## Preorder Terms (`src/assets/legal/preorder-terms.md`, `.ts`; `content/legal/2026-11-20/02_RCF_Preorder_Terms_v2.md`)

### 1. Plain-language summary: release window and delay rule

- **Where:** Section 1 summary bullets, `preorder-terms.md:22-23`.
- **Current text:**
  - "The **expected release** is late February to mid-March 2027, **subject to change.**"
  - "If the release is **delayed beyond the late February to mid-March 2027 window,** cancellation reopens until the new release date."
- **Suggested replacement:**
  - "Volume 1 releases **December 21, 2026**, **subject to change.** The audiobooks are available **January 4, 2027.**"
  - "If Volume 1 is **delayed beyond December 21, 2026** (or the audiobooks beyond January 4, 2027), cancellation reopens until the new date."
- **Reason:** the published window no longer matches the launch.
- **Counsel to confirm:** whether the delay rule should trigger on the exact date or keep a grace window (the old rule used a multi-week window as the trigger); whether each volume or edition has its own trigger.

### 2. Key dates table

- **Where:** Section 2, `preorder-terms.md:35-39` (and `.ts:35-39`).
- **Current text:**
  - "| Preorder prices and perks last | Until release |"
  - "| Cancellation reminder email | January 15, 2027 |" (`.md:36`)
  - "| Self-serve cancellation closes | February 1, 2027 |"
  - "| Expected release (public window) | Late February to mid-March 2027 (subject to change) |"
  - "| Delay rule applies if release is later than | The late February to mid-March 2027 window |"
  - Following paragraph (`:41`): "We publish only the release window, not a release day. If the release moves beyond that window, the delay rule in Section 5.3 applies."
- **Suggested replacement:**
  - "| Preorder prices and perks last | Through January 4, 2027, 11:59 p.m. Mountain Time (regular prices from January 5, 2027) |"
  - "| Volume 1 release | December 21, 2026 (subject to change) |"
  - "| Audiobooks available | January 4, 2027 (subject to change) |"
  - "| Delay rule applies if Volume 1 is later than | December 21, 2026 |"
  - Self-serve cancellation and reminder rows: **Counsel to confirm** (see item 5).
  - Paragraph: "We publish the release dates. If a date moves, the delay rule in Section 5.3 applies."
- **Reason:** "last until release" is now a hard date, and the release and delay trigger are now fixed dates. The old text deliberately published only a window (COUNSEL_DECISIONS, release date item); the owner has now chosen to publish dates. **Counsel to confirm** that decision.

### 3. Prices lasting "until release"

- **Where:** Section 3.3, `preorder-terms.md:51`; Section 2 table row `:35`.
- **Current text:** "Preorder prices and perks last until release. After release, some bundles and offers stop selling and prices return to their regular amounts."
- **Suggested replacement:** "Preorder prices last through January 4, 2027 (11:59 p.m. Mountain Time). From January 5, 2027, prices return to their regular amounts and some bundles and offers stop selling. Prices for the Founders Pass, the audiobooks and the Volume 1 eBook ($14.99 on Fluxline in both windows) are not preorder discounts and do not change on that date."
- **Reason:** release is December 21, so "until release" would end preorder pricing on December 21, two weeks before the January 4 end date.
- **Counsel to confirm:** whether an order placed before January 4 but after release (December 21 to January 4) is still a "preorder", and whether the refund rules in Section 5 (written around a pre-release purchase) should still apply to orders placed after December 21. This is the main legal gap the new dates open.

### 4. Print and Kindle (Section 3.2)

- **Where:** `preorder-terms.md:49`.
- **Current text:** "**3.2 Print and Kindle are not sold here.** Printed editions and Kindle editions are sold by third-party retailers (for example, Amazon and bookstores through IngramSpark distribution) on their own schedule, with their own terms. The store links out to them. The printed book is expected to ship separately around May 2027 as three individual volumes. The printed Workbook is expected around the same time. Those dates are estimates and are not part of this preorder. The eBook (EPUB) is also expected to be available through Apple Books at release."
- **Suggested replacement:** "**3.2 Print and Kindle are not sold here.** Printed editions and Kindle editions are sold by third-party retailers on their own terms. The Kindle edition (Volume 1), the color softcover and the color hardcover are available now on Amazon. A black-and-white softcover is coming soon on Amazon and is not available yet. The printed Workbook is expected later. Those dates are estimates and are not part of this preorder. The store links out to the retailer."
- **Reason:** Kindle and color print are live; "around May 2027" is stale; the black-and-white softcover is not live.
- **Counsel to confirm:** whether to keep or drop the Apple Books sentence and the printed Workbook estimate (not in the new facts; left as is above only where the facts are silent).

### 5. Cancellation window (Sections 5.1 to 5.3 and key dates)

- **Where:** `preorder-terms.md:19` (summary), `:37` (table), `:73` (5.1), `:75` (5.2), `:77` (5.3).
- **Current text:** "You can **cancel the whole order for a full refund until February 1, 2027.**" and "**5.1 Cancel until February 1, 2027.**" and "**5.2 From February 1 until release.** Self-serve cancellation closes on February 1, 2027." and "**5.3 If the release is delayed.** If the release moves beyond the **late February to mid-March 2027** window, cancellation reopens until the new release date..."
- **Suggested replacement:** none proposed. **Counsel to confirm.** With release on December 21 and pricing ending January 4, February 1, 2027 is now six weeks after release. Section 5.2 ("From February 1 until release") describes a gap that no longer exists, and Section 5.4 (14-day refund after delivery if no edition was downloaded) overlaps with 5.1 for orders placed before release. Options for counsel: (a) keep February 1 as the self-serve cancellation date and rewrite 5.2 to "From February 1, 2027"; (b) move self-serve cancellation to a date tied to January 4 or release; (c) keep 5.1 only through release (December 21) and rely on 5.4 afterward.
- **Reason:** the date was chosen against a late-February release and now sits after delivery.

### 6. Release-day delivery (Section 6.2)

- **Where:** `preorder-terms.md:21` (summary) and `:101` (6.2).
- **Current text:** "**6.2 Release day.** On release day, your eBook, Workbook, and Audiobook (as included in your order) are delivered by email and appear in Account > Library."
- **Suggested replacement:** "**6.2 Delivery.** On release day (December 21, 2026), your eBook and Workbook (as included in your order) are delivered by email and appear in Account > Library. Your Audiobook is delivered the same way when it becomes available on January 4, 2027."
- **Reason:** audiobooks are not available on release day. Summary bullet `:21` ("Your **release-day files** are delivered by email and in your account on release day.") needs the same split.
- **Counsel to confirm:** the Section 5.4 refund rule ("full refund within 14 days if you have not downloaded any release edition") when the audiobook arrives 14 days after the other files; whether the 14 days should run from each file's delivery.

### 7. Founders Pass (Section 9)

- **Where:** `preorder-terms.md:25` (summary), `:152` (9.1), `:154` (9.2), `:158` (9.4), `:160-167` (9.5), `:169` (9.6).
- **Current text (9.1):** "...access to the private Facebook Group, the Discord Server, and Monthly Group Cohort sessions..."
- **Current text (9.5):** "During your first year, you can turn on yearly renewal from Account > Founders Pass. If you do, your pass becomes the RCF All-Access Pass when your first year ends and renews each year at the price shown in the renewal consent, until you cancel... a separate consent with its own checkbox, which states the yearly price and that the pass renews automatically until you cancel."
- **Suggested replacement (9.1):** add after the first sentence: "The Founders Pass is limited to 20 seats. The community group, cohort sessions and CMS content start in mid-February 2027." Replace "Monthly Group Cohort sessions" with "cohort sessions".
- **Suggested replacement (9.5):** "At the end of your first year you can choose to renew for $99 for another year. Renewal is optional and is never automatic: nothing is charged unless you choose to renew." Remove the automatic-renewal-until-cancelled mechanics (the separate checkbox "renews automatically", the 15-day renewal notice, one-tap cancel, 7-day renewal refund) **or** keep the notice and refund mechanics as a courtesy. **Counsel to confirm.**
- **Reason:** renewal is now an opt-in $99 purchase, with no auto-renew and no $149 price (the live documents state no renewal price; the old marketing copy said $149). The 20-seat limit and mid-February start are new.
- **Counsel to confirm:**
  - Whether "RCF All-Access Pass" still exists as a name.
  - Whether the pass year (9.2: starts on the day you pay) should instead run from mid-February 2027, since the community, cohorts and CMS content start then. Selling a year that starts at payment while major benefits begin mid-February is a promised-benefits risk.
  - What happens to a buyer if the mid-February start slips (refund or extension right).
  - Whether the 20-seat cap needs an express statement of what happens when seats run out (waitlist, no oversell).
  - **Whether Companion inclusion still holds.** Section 9.1 and 9.6 say the pass includes the RCF AI Companion First-Year Pass, and 7.2 starts that pass on release day. The new facts do not mention the Companion. Confirm it is still included. If so, 7.2 and 7.4 timing ("starts on release day", "On release day, and by email, we ask 'Continue after your first year?'") should be re-checked against December 21, and 7.4 has no renewal price either.

### 8. Companion First-Year Pass timing (Section 7)

- **Where:** `preorder-terms.md:117` (7.2), `:121` (7.4).
- **Current text:** "Your year starts on **release day**..." and "On release day, and by email, we ask 'Continue after your first year?'"
- **Suggested replacement:** none proposed. **Counsel to confirm** whether the Companion also launches December 21 or later; the existing fallback ("the date we first make the Companion available") already covers a later start.
- **Reason:** release day moved from a late-February window to December 21.

### 9. Release timing and delay notice (Section 10)

- **Where:** `preorder-terms.md:177` (10.1), `:179` (10.2).
- **Current text:** "**10.1 Release timing.** We give the release window and not a promised day. Dates can move." and "**10.2 ...** If the release is delayed beyond the late February to mid-March 2027 window, your right to cancel for a full refund reopens (see 5.3)."
- **Suggested replacement:** "**10.1 Release timing.** We give release dates for Volume 1 and the audiobooks. Dates can move." and "...If Volume 1 is delayed beyond December 21, 2026, or the audiobooks beyond January 4, 2027, your right to cancel for a full refund reopens (see 5.3)."
- **Reason:** same as item 1.
- **Counsel to confirm:** the same grace-window question.

---

## Terms of Use (`src/assets/legal/terms-of-use.md`, `.ts`; `content/legal/2026-11-20/01_Terms_of_Use_v2.md`)

### 10. Section 5.1 cancellation and release window

- **Where:** `terms-of-use.md:89` (content copy `:89`).
- **Current text:** "**5.1 What a preorder is.** A preorder is a purchase of a digital edition before its release. Your card is charged on the day you place the order. You may cancel the whole order for a full refund until **February 1, 2027**. The expected release window is **late February to mid-March 2027, and it is subject to change.**"
- **Suggested replacement:** "...Volume 1 releases **December 21, 2026**, and the audiobooks are available **January 4, 2027**. These dates are subject to change. Preorder pricing ends January 4, 2027." and the cancellation date per item 5.
- **Reason:** the stated release window and the February 1 cancellation date conflict with the Dec 21 and Jan 5 dates.
- **Counsel to confirm:** same questions as item 5. Keep this section identical to Preorder Terms 5.1 and 2.

### 11. Section 9.5 First-Year Pass

- **Where:** `terms-of-use.md:170`.
- **Current text:** "The First-Year Pass is a one-time payment, not a subscription. Nothing renews automatically. After launch, you may choose to continue for another year, with its own consent."
- **Suggested replacement:** none required for the Companion pass itself. **Counsel to confirm** only if item 7 changes the Companion or Founders Pass renewal wording, so the two documents stay consistent.
- **Reason:** consistency with Preorder Terms Section 9.

---

## Other documents under `content/legal/2026-11-20/`

### 12. `00_README.md`

- **Where:** `00_README.md:23`.
- **Current text:** "Only the release window (late February to mid-March 2027) is published, including as the delay-rule trigger. The internal release target is never published."
- **Suggested replacement:** record the new owner decision: release dates (December 21, 2026 and January 4, 2027) are now published and are the delay-rule trigger.
- **Reason:** the editorial rule it states is reversed by the new dates.
- **Counsel to confirm:** that publishing exact dates is acceptable.

### 13. `COUNSEL_DECISIONS.md`

- **Where:** `COUNSEL_DECISIONS.md:97` and `:105`; `:42-46` (Founders Pass section).
- **Current text (:97):** "Release date (owner, November 13, 2026): the internal target is never published. The delay rule in Preorder 1, 2, 5.3 and 10.2 reads 'beyond the late February to mid-March 2027 window'..." and (:105) "the delay rule (Preorder 5.3) now also shows after February 1, 2027 (storefront#150)."
- **Suggested replacement:** add a dated entry (December 2026) superseding both: release dates published, delay rule keyed to December 21, 2026 and January 4, 2027, and the Founders Pass changes in item 7 recorded as owner decisions pending counsel.
- **Reason:** the decision log should show the supersession instead of silently contradicting it.
- **Note:** the storefront storefront#150 refund summary and the public catalog API also carry these dates and need the same update in the store repository (outside this repo).

### 14. `06_Legal_Index_v2.md`

- **Where:** `06_Legal_Index_v2.md:18`.
- **Current text:** "...what you receive on release day, and what happens if the date moves."
- **Suggested replacement:** "...what you receive on release day and when the audiobooks arrive, and what happens if a date moves."
- **Reason:** audiobooks are not delivered on release day.

### 15. `src/assets/legal/preorder-terms.ts` "Cancellation reminder email" row

- **Where:** `preorder-terms.ts:36` and `preorder-terms.md:36`.
- **Current text:** "| Cancellation reminder email | January 15, 2027 |"
- **Suggested replacement:** none proposed. **Counsel to confirm** with item 5; the reminder was set for two weeks before February 1.
- **Reason:** January 15, 2027 is also the old pre-order end date in the earlier press release, now superseded by January 4.

### 16. Effective date and version

- **Where:** header lines of the Preorder Terms and Terms of Use ("Effective Date: November 20, 2026", "Last Updated: November 21, 2026").
- **Suggested replacement:** new effective date and "Replaces" line when the revised text is published; archive the previous version under `src/assets/legal/archive/` following the existing convention.
- **Counsel to confirm:** whether these changes are material enough to require notice to people who already preordered (Section 10.3 gives cancellation rights for material changes to an order).

---

## Items outside the legal documents that carry the same dates (updated in this change)

The press release, books pages, `public/llms.txt` and the offerings catalog were updated to the new facts. The store repository's own refund summary and public catalog API (storefront#150, storefront#151) carry the old dates and are not in this repository.
