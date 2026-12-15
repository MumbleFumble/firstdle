# Task: inc-081 — both works of the pair above the fold on phones

Tier: Sous
Branch: inc-081-mobile-pair
Base commit: 854855c (v64)
Layout direction (owner decides): ______  (worker builds option A,
"side by side, like desktop", unless the owner picks otherwise —
options: A side by side / B stacked with shorter cards / C keep stacked)

## Goal

On a phone the second card (choice B) of a round is below the fold:
the player has to scroll to see, read or tap it. Make both works,
wall labels included, fully visible on the first screen of a round at
common phone sizes, without touching desktop or 481–640px layouts.

## Measured on 854855c (headless Chrome, isMobile, DPR 2, local serve)

Window sizes are CSS viewport; "fold" in the acceptance criteria uses
the visible height with browser bars shown (Android Chrome 360x640 →
~560; iPhone SE Safari 375x667 → ~553; iPhone 12–15 Safari 390x844 →
~664; iPhone Plus/Max-class Safari 414x896 → ~715).

| Mode      | Viewport | Card A top–bottom | Card B top–bottom | B on first screen |
|-----------|----------|-------------------|-------------------|-------------------|
| Daily     | 360x640  | 213–581           | 626–993           | 14px of 368       |
| Daily     | 375x667  | 213–592           | 637–1016          | 30px of 379       |
| Daily     | 390x844  | 213–603           | 648–1038          | 196px of 390, label not visible |
| Daily     | 414x896  | 213–621           | 666–1074          | 230px of 408, label not visible |
| Practice  | 360x640  | 230–598           | 643–1010          | none              |
| Practice  | 390x844  | 230–620           | 665–1055          | 179px, label not visible |

(Practice/Free Play HUD wraps to two lines, so cards start 17px lower.)
With browser bars shown, card B's name is off screen at every size
measured. Card B's wall label ends at ~1000px even on a 390x844 phone.

Cause: `style.css` `@media (max-width: 480px)` (~588–600) stacks the
pair in a column (`.choices { flex-direction: column }`) and reserves
`.card-inner { min-height: calc((100vw - 54px) * .75 + 138px) }` per
card — 368–408px each, plus a 45px "vs" row.

## Scope (option A)

1. `style.css`, the `@media (max-width: 480px)` block (~586–600):
   - The pair hangs side by side: `.choices` stays a row, narrow gap,
     `align-items: start`; each `.choice` `flex: 1 1 0; min-width: 0`.
   - The faces go in flow the way the desktop block does (~572–584):
     `.card-inner { display: grid; height: auto; min-height: 0 }`,
     `.card-face { position: relative; grid-area: 1 / 1; height: auto }`,
     so a card is exactly as tall as its frame plus label and the flip
     machinery is unchanged.
   - Slimmer mat/moulding and a smaller wall label so the longest name
     ("Electronic Computer (ENIAC)", 27 chars) is never clipped;
     the label's height is fixed for a pair so the two labels line up.
     Exact sizes: owner/look — worker picks values that meet the
     criteria and lists them in the report.
   - `.vs` becomes a slim column between the works.
   - Comment above the block updated (it says the works hang one above
     the other).
2. `gallery-architecture.css` ~392: comment "stacked" updated; the
   rule itself (both pools face the edge) stays.
3. `tests.html`: update the "Exhibit mounting" pin (~1203) only as far
   as the 48px value changes, and add a source pin that the ≤480 block
   no longer has `flex-direction: column` on `.choices` and puts the
   faces in flow (`position: relative`, `grid-area: 1 / 1`).
4. `sw.js` `CACHE_NAME` → `firstdle-v65`; update the suite's pin (~567).

## Out of scope

- Desktop (≥641px) and 481–640px layouts; landscape phones.
- Masthead, title, "Gallery I" plaque, HUD — even though they take
  213px above card A. Not to be shrunk in this increment.
- Timeline mode, start screen, end screen.
- Name, branding, colours (vermilion stays the only accent).

## Acceptance criteria

- At 360x560, 375x553, 390x664, 414x715 (isMobile, Daily, Practice and
  Free Play, round 1): both `#choice-a` and `#choice-b` have
  `getBoundingClientRect().bottom <= innerHeight` with no scrolling.
  Report the measured tops/bottoms per size.
- The same after the reveal (back faces shown): both years visible,
  no label overflow (`scrollHeight <= clientHeight` on every `.plaque`).
- No `.plaque` clips its text at 360px for all 145 dataset names
  (measured by rendering each name).
- No horizontal page overflow at 320–480px
  (`documentElement.scrollWidth <= innerWidth`).
- Layout at 481, 640, 1024 and 1440px wide is pixel-identical to
  854855c for the pair (card rects unchanged).
- New pins fail on 854855c and pass on the branch (quote both).
- tests.html all pass; the five Node checks pass.
- Committed as Wilf Allison, pushed; report names the pushed hash.
- Report says: "Visual verification outstanding — needs a live look
  (desktop + mobile, play a round)."

## Landmines

- Visual work: never call it good from tests alone. Place from
  measured layout, not assumed.
- Do not play the live Daily; local measuring must block
  `https://stats.firstdle.io` so nothing submits.
- The WAAPI flip owns `.choice` and `.card-inner` transforms — set no
  transform on them.
- The pools (`.choice::before`) spill sideways; with the works side by
  side they must not widen the page (keep `--pl-out` on both sides).
- Keep files LF. Commit only as Wilf Allison
  <180695735+MumbleFumble@users.noreply.github.com>. No deploy, no
  force-push, no hard reset.
