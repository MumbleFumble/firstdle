# Task: inc-082 — Cabinet, a new daily mode (game and share; leaderboards later)

Tier: Sous
Branch: inc-082-cabinet
Base commit: 854855c (master, v64)
Owner decision (2026-12-16): build the game and the share first, leaderboards
later; the owner will play it and expect changes. Design and mockup:
https://claude.ai/artifact/4BKjowC8TAZj5CeiqWdC9F and
https://claude.ai/artifact/EHUCTPi19xduxtBLMWAHWZ

## Goal

A third daily mode. Each round names an invention (year hidden) and shows
six photographed inventions; the player picks the one invented closest in
date. Points by years off, a museum-themed tier per pick, a rank for the
day, and a spoiler-free share. Same seven rounds for everyone on a date.

Measured on 854855c (scratch generator below, 730 days from 2026-12-16):
- 129 of 150 items qualify as anchors (year >= 1700, at least 4 other
  items within 10 years).
- 730 of 730 days generate 7 rounds; 0 failures.
- Closest option per round: 1 yr 33%, 2 yrs 30%, 3 yrs 20%, 4 yrs 12%,
  5 yrs 5%.

## Scope

1. **Pure helpers in `script.js`** (exported for Node like the others):
   - `CABINET_ROUNDS = 7`, `CABINET_OPTIONS = 6`, `CABINET_START`
     (date of Cabinet No. 1; **owner sets it before deploy**, the worker
     uses `2026-12-16` as a placeholder).
   - `cabinetPoints(gap)` = `round(1000 * e^(-(gap-1)/8))`, 1000 for gap <= 1.
   - `cabinetTier(gap)`: 1 Masterpiece, 2-4 Same Gallery, 5-10 Same Wing,
     11-30 Gift Shop, 31+ Lost in Storage.
   - `cabinetRank(total)`: < 1500 Visitor, < 3000 Docent, < 4500 Curator,
     < 6000 Keeper, else Director.
   - `generateCabinet(dateString)`: seeded from `"cabinet:" + date`
     (mulberry32 + seedFromDate). Per round: an eligible anchor at least
     15 years from the day's other anchors; options = 2 within 6 years,
     2 at 7-20, 2 at 21-150; the closest option is unique; no item
     appears twice in a day; options shuffled.
   - Storage: `firstdle.cabinet.<date>` holds `{ v: 1, picks: [names] }`;
     load validates each pick against that round's options and stops at
     the first invalid one.
   - `buildCabinetShareText`: `Firstdle Cabinet No. N` (no number before
     `CABINET_START`), `3,499 / 7,000 · Curator`, seven squares (🟩 within
     10 years, ⬛ otherwise), `firstdle.io`. No names or years.
2. **Screen** `#cabinet-screen` in `index.html`, button `Cabinet` on the
   start screen. Round: anchor card (year hidden), six option cards
   (reuse `timelineCardHTML`), HUD round and score. After a pick: years on
   every card, verdict line (tier, years before/after, points), a small
   scale with the anchor and in-range options, all options listed by gap.
   End: rank, total, a display case of the seven picks with tier tags,
   Share (reuse `shareText`, textarea fallback), "Next cabinet tomorrow".
   Change mode returns to the start screen.
3. **Daily rules.** Answered rounds stay answered after a reload; a
   finished day reopens on its end panel.
4. **Styles** in `style.css`, Grand Gallery tokens only, vermilion the only
   accent, both themes.
5. **Cache:** add nothing to SHELL (all in existing files); bump
   `CACHE_NAME` to `firstdle-v66` (v65 is taken by inc-081's branch).

## Out of scope

- Leaderboards, percentiles, any stats-worker change, any network call.
- The Daily, Free Play, Practice and Timeline: no behaviour change.
- An image share card. Pixel characters on the Cabinet screen.
- The mode's final name and the tier and rank names (owner's call; plain
  "Cabinet" for now).

## Acceptance criteria

- New tests in `tests.html` for points, tiers, ranks, generator rules over
  365 days, determinism, storage round trip and validation, share text
  (green/black only, 7 squares, no item names); shown failing on 854855c
  and passing after.
- Full suite green: tests.html plus the five `scripts/` checks.
- Committed as Wilf Allison and pushed; report names the hash.
- Report says: "Visual verification outstanding — needs a live look
  (desktop + mobile, play a round)."

## Landmines

- Not a year-slider mode: the player picks an object, never a year.
- Share stays green and black.
- Don't deploy. Don't touch the name or branding.
- Catalogue numbers stay a hash of the name.
- Keep files LF.
