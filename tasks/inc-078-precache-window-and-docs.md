# Task: inc-078 — rolling photo precache, retired cyanotypes out, README current

Tier: Line
Branch: master
Base commit: 4371dc9

## Goal

The service worker's offline photo precache is pinned to 2026-12-02..09
and still downloads 112 retired cyanotype (`-cy`) files nobody sees.
Make the window regenerable by script, refresh it, stop precaching the
cyanotypes, and bring README.md and CLAUDE.md up to the current game.

## Scope

1. **`scripts/precache_window.js` (new).** Usage:
   `node scripts/precache_window.js [YYYY-MM-DD]` (default: today, local
   date). Computes the exhibit photos needed for that date and the next
   7 days, across everything that is played on those dates (Daily pairs
   from the frozen schedule, both `puzzles.json` and `puzzles-v2.json`
   segments as the game merges them, plus the Daily Timeline cards if
   they are date-scheduled — read the game's own selection code to find
   out, do not assume). Resolve names to files through `images.json`.
   Skip items with a typographic plate (no photo). Output the
   `IMG_PRECACHE` array, sorted, one entry per line, ready to paste;
   with `--write`, rewrite the array in `sw.js` in place (and nothing
   else in the file). Reuse the game's own functions where `script.js`
   exposes them, the way `runway.js` / `check_deploy.js` do — no second
   copy of the schedule logic.
2. **`sw.js`.** Regenerate `IMG_PRECACHE` with the script for the date
   this increment is built, colour photos only (no `-cy`). Rewrite the
   comment above it: the window dates, "regenerate with
   `node scripts/precache_window.js --write` before each deploy", and no
   mention of the removed "Last" segment. Bump `CACHE_NAME` to
   `firstdle-v62` (versioning rule: sw.js and the precache list changed).
3. **`tests.html`.** Update the precache assertion (~line 553): colour
   only, zero `-cy` entries, every entry exists in `images.json`, the
   count the script produced, the new window dates in the detail text.
   Update the CACHE_NAME pin and the v61→v62 handover assertion. Add one
   assertion that the list equals the script's output for the window
   start date recorded in the sw.js comment (or, if the script cannot run
   in the browser suite, a node-side check in `scripts/` that the report
   runs and quotes).
4. **`README.md`.** Rewrite to the game as it is at v62: six-pair Daily
   (locks when complete, answered rounds persist), Free Play, Practice,
   Daily Timeline (ten cards, scored /10, no strikes) and Endless
   Timeline (three lives), the inc-076 share format, frozen schedule to
   2027-11-26 then seeded fallback, After Hours / Motion / Theme toggles,
   how to run (`serve the folder`, `tests.html`), and the `scripts/`
   suite. Facts from the code and CLAUDE.md, not from this brief alone.
   Keep it short — it is a README, not a design document.
5. **`CLAUDE.md`.** Tests section: the standing reference becomes the
   suite count this increment ends at (it was 246; 250 at v61), dated.

## Out of scope

- Deleting `-cy` files from `img/` (bank cleanup is a separate decision).
- Any change to which photo a card shows, the images themselves, or
  `images.json`.
- Deploying. The worker never deploys (owner step: git-archive staging,
  marker grep, Pages upload, hard-refresh note).
- The Cloudflare analytics beacon (owner decision, C1 in the review).
- D-09 / dataset edits.

## Acceptance criteria

- Before dropping `-cy` from the precache: grep proves no code path
  requests a `-cy` file (script.js:2176 says retired since inc-052;
  script.js:1256 mentions a cyanotype fallback — confirm it is dead or
  report it and keep the `-cy` entries). Quote the evidence.
- `node scripts/precache_window.js 2026-12-02` is compared with the
  colour half of the old list (proves the script against known output).
  Quote the diff; every difference must be explained — the old list was
  built in inc-051 while the "Last" segment still existed, so Last-only
  photos are an expected difference. An unexplained difference is a FAIL.
- `IMG_PRECACHE` contains only files that exist on disk.
- `CACHE_NAME` is `firstdle-v62`.
- Full suite green: tests.html N/N (served locally and opened in a
  browser, quote the summary line — if your environment has no browser,
  say so and mark the report PARTIAL; never claim a run that did not
  happen), `test_validate.js`, `validate_dataset.js`,
  `test_stats_worker.mjs`, `check_deploy.js --self-test`.
- Report says: "Deploy needed for this to take effect; hard-refresh may
  be needed (cache bumped to v62)".
- Committed and pushed on master; report names the pushed hash.

## Landmines

- Versioning rule in sw.js: shell or image-list change ⇒ CACHE_NAME bump
  in the same commit.
- Deploy staging rule: never from the working tree. Not this worker's
  job, but nothing here may assume the working tree is what ships.
- Windows checkout: `core.autocrlf` is false; keep LF line endings in
  every file you write (puzzles hashes are pinned).
- Visual hard rule: this increment has no visual change. If anything
  you touch would change what a player sees, stop and report.
