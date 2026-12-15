# Report: inc-081 — both works of the pair above the fold on phones

Status: DONE (layout option A built; owner's layout choice and visual check outstanding)
Commit: eab6f77 (branch: inc-081-mobile-pair) — pushed (`* [new branch] inc-081-mobile-pair -> inc-081-mobile-pair`)
Suite: tests.html **265 passed, 0 failed (265 assertions)** (served on localhost, headless Google Chrome via Playwright; 264 before + 1 new); `test_validate.js` TEST_VALIDATE PASSED; `validate_dataset.js` VALIDATION PASSED: 12/12 checks; `test_stats_worker.mjs` STATS WORKER TEST: ALL PASS; `check_deploy.js --self-test` CHECK-DEPLOY SELF-TEST: ALL PASS; `precache_window.js --check` PRECACHE CHECK: PASS (2026-12-14 .. 2026-12-21, 131 photographs)

**Visual verification outstanding — needs a live look (desktop + mobile, play a round).**

## What changed

- `style.css`, `@media (max-width: 480px)` (~586–613): the pair hangs side
  by side. `.choices` is a row (gap 4px, `align-items: start`); each
  `.choice` is `flex: 1 1 0; min-width: 0`. Faces go in flow as on
  desktop (`.card-inner { display: grid; min-height: 0 }`,
  `.card-face { position: relative; grid-area: 1 / 1 }`), replacing the
  stacked `min-height: calc((100vw - 54px) * .75 + 138px)` reservation.
  Values picked (look — owner may change):
  - mat 6px (was 10), moulding 5px (was 7), plate padding trimmed;
  - wall label 64px tall (was 48), name .9rem (was 1.06rem), room for
    three lines; catalogue line 22px, .6rem;
  - back label: name .78rem, year 1.2rem; EARLIEST tag .5rem;
  - spec plate: name 1rem, claim .7rem clamped to 2 lines;
  - `.vs` a 22px column, .95rem, 26px vertical hairlines, 18px from the
    top of the pair.
- `style.css`, new `@media (max-width: 340px)`: back-label name .7rem and
  year 1.1rem, so the two longest names fit at 320px.
- `gallery-architecture.css` ~392: comment only ("stacked" → narrow pair);
  rule unchanged, both pools keep `--pl-out`.
- `sw.js`: `CACHE_NAME` firstdle-v64 → **firstdle-v65**.
- `tests.html`: new pin "Phones: the pair hangs side by side…"; the
  Exhibit mounting pin now looks for the 64px mobile label instead of
  48px; 11 version pins moved to v65 (CACHE_NAME, handover v64→v65,
  rescue `fdv=v65`, kill-switch seed list now includes v65).
- `CLAUDE.md`: Tests line now reads 265/265 at v65, Dec 15.
- `tasks/inc-081-mobile-pair-above-fold.md`: the brief.

## Verification

Measured in headless Chrome (isMobile, DPR 2), served locally, with
`https://stats.firstdle.io` blocked so nothing submitted. Heights are
visible heights with browser bars shown.

| Mode | Viewport | Before: B top–bottom | After: A and B top–bottom | Fits |
|---|---|---|---|---|
| Daily | 360x560 | 626–993 | 213–432 | yes |
| Daily | 375x553 | 637–1016 | 213–437 | yes |
| Daily | 390x664 | 648–1038 | 213–443 | yes |
| Daily | 414x715 | 666–1074 | 213–452 | yes |
| Practice | 360x560 | 643–1010 | 230–449 | yes |
| Practice | 375x553 | — | 230–454 | yes |
| Practice | 390x664 | 665–1055 | 230–460 | yes |
| Practice | 414x715 | 683–1091 | 230–469 | yes |
| Free Play | all four | as Daily | same as Daily | yes |

- After the reveal (Practice and Free Play, card A picked, 3.5s wait):
  card rects unchanged, both fit, no `.plaque` or `.accession-line`
  overflows (scrollHeight/scrollWidth vs client).
- All 150 `INVENTIONS` names rendered into the front and back labels at
  320, 360 and 414px: 0 clipped at each width (before the 340px rule,
  2 back labels clipped at 320px: Internal Combustion Engine,
  Electronic Computer (ENIAC)).
- No new horizontal overflow: scrollWidth equals innerWidth at 360–414.
  At 320px both 854855c and this branch widen to 332px (pre-existing,
  not from this change).
- Card and "vs" rects at 481x800, 640x900, 1024x768 and 1440x900 (Daily,
  Practice, before and after the reveal): identical to 854855c.
- Red/green: the branch's tests.html run against 854855c's CSS gives
  263 passed, 2 failed — the new "Phones: the pair hangs side by side"
  pin and the updated Exhibit mounting pin. On the branch: 265/265.
- The live Daily was not played.

## Caveats

- Option A was built before the owner chose a layout (decision card in
  the project thread). If the owner picks B or C, this branch is
  replaced, not amended.
- Photos are smaller on phones: about 123x89px of image at 360px wide
  (was 286x210). Whether that reads well is a visual call.
- "Above the fold" is measured with the visible heights listed above;
  real browser bar heights vary by phone and browser.
- The after-hours wall lane is measured from the pair's top in
  `afterhours.js`; the pair's top is unchanged (213px Daily), so the
  lane is the same height. Characters crossing during play not looked at.
- Dark (after-hours) theme not screenshotted.

## Noticed, not done

- At 320px the page is 332px wide on 854855c too (something on the
  start/game screen overflows by 12px).
- The masthead, Gallery I plaque and HUD take 213px above the pair on
  phones; shrinking them would give the photos more room.
- Deploy is the owner's: after this merges, `CACHE_NAME` is v65 and a
  hard refresh may be needed to see it.
