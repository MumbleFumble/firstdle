# Report: inc-078 — rolling photo precache, retired cyanotypes out, README current

Status: DONE
Commit: 8d6b0c3 (branch: master) — pushed, `git ls-remote origin refs/heads/master` = 8d6b0c357ad300313aa290a322ccac271d686207
Suite: tests.html **250 passed, 0 failed (250 assertions)** (served on 127.0.0.1, run in Claude's built-in browser); `test_validate.js` TEST_VALIDATE PASSED; `validate_dataset.js` VALIDATION PASSED: 12/12 checks; `test_stats_worker.mjs` STATS WORKER TEST: ALL PASS; `check_deploy.js --self-test` CHECK-DEPLOY SELF-TEST: ALL PASS; `precache_window.js --check` PRECACHE CHECK: PASS (131 photographs, 2026-12-14 .. 2026-12-21)

## What changed

- `scripts/precache_window.js` (new) — `node scripts/precache_window.js [date] [--write | --check]`. Reuses script.js exports (`getDailyPairs`, `timelineDailySequence`, `timelinePool`, `imageFor`, `setImageIndex`, `TOTAL_ROUNDS`) — no second copy of the schedule logic. For each of the 8 days: the Daily's first TOTAL_ROUNDS pairs from puzzles.json merged with puzzles-v2.json (same precedence as `loadFrozenSchedule`), plus the Daily Timeline anchor + cards. Colour files only, sorted, each verified on disk. `--write` rewrites only the `// Window:` line and the `IMG_PRECACHE` array; `--check` regenerates for the Window line's start date and exits 1 on any difference.
- `sw.js` — IMG_PRECACHE regenerated for 2026-12-14 .. 2026-12-21: 131 colour photographs (was 224 = 112 colour + 112 `-cy`). Comment rewritten (no "Last" segment; how to regenerate). `CACHE_NAME` firstdle-v61 → **firstdle-v62**.
- `tests.html` — precache assertion rewritten (Window line present, 8-day span, count matches the Window line, colour only, zero `-cy`, every entry in images.json, sorted, unique); CACHE_NAME pin, handover (v61 → v62), rescue `fdv=v62`, and kill-switch seed list updated. Assertion count unchanged (250).
- `README.md` — rewritten to the v62 game (modes, sharing, schedule, settings, running, tests, deploy).
- `CLAUDE.md` — Tests section: 250/250 at v62, the full list of checks, PARTIAL rule when no browser.
- `tasks/inc-078-precache-window-and-docs.md` — the brief, committed with the work.

## Verification

- **`-cy` is unreferenced (evidence before dropping):** `backMediaHTML` (script.js:2180-2183) renders `entry.file` — the colour photo — on the back window; the only `-cy` mentions outside sw.js/tests are comments (script.js:2176-2177 "the -cy files remain in the bank, unreferenced"), and the image-tooling scripts that create them (fetch_images.js, grade_image.py). script.js:1256 names a "cyanotype" fallback, but the handler at 1274-1281 targets `.back-window img.plate-img`, whose src is the colour file — the comment is stale, the code requests no `-cy` file.
- **Script vs the old list (Dec 2 window):** `precache_window.js 2026-12-02` → 120 photos vs the colour half of `4371dc9:sw.js` (112). The diff, every line explained:
  - **Only in old (11)** — `3d-printing, bicycle, electronic-computer-eniac, hot-air-balloon, hypodermic-syringe, mobile-phone, neon-lamp, pasteurization, phonograph, steam-locomotive, thermometer` — all in the removed Last schedule for Dec 2-9 (`puzzles-last.json` at the commit before its deletion). Expected per the brief.
  - **Only in new (19)** — `bessemer-process, cotton-gin, dynamite, lightning-rod, matches, pendulum-clock, piano, post-it-note, power-loom, pressure-cooker, safety-pin, space-shuttle, steam-turbine, steamboat, stethoscope, tabulating-machine, vaccination, vacuum-cleaner, velcro`:
    - 4 are Daily photos (Safety Pin, Bessemer Process, Post-it Note, Velcro), not photographed at inc-051 (8142ab5) — added in inc-063 (d1d5e7a);
    - 15 are Daily Timeline photos — the Daily Timeline (TIMELINE_DAILY_START 2026-12-06) post-dates the inc-051 list.
    - None of the 19 was in images.json at 8142ab5.
  - Unexplained: none. (Correction after review: an earlier version of this report said "20 old-only"; that figure compared the old list with the Daily photos only, not with the full generated list. The reviewer's count, 11 / 19, is the right one and is reproduced above.)
- **`--check` negative control:** removing one entry from sw.js → `PRECACHE CHECK: FAIL … missing: img/3d-printing.webp` (exit 1); original bytes restored → PASS (exit 0); restored file byte-identical.
- **Line endings:** CRLF count 0 in all five changed files.
- **Not verified:** the live deploy — no deploy was made (worker never deploys).

## Caveats

- **Deploy needed for this to take effect; hard-refresh may be needed (cache bumped to v62).** The window is set for 2026-12-14; if the deploy is on a later date, run `node scripts/precache_window.js <deploy date> --write` first (and keep v62 if not yet deployed, or bump again if it has been).
- Deviations from the brief, both deliberate:
  - `--write` also rewrites the `// Window:` line (not only the array), so the dates in the comment can never drift from the list.
  - The tests.html assertion doesn't hardcode 131; it checks the count against the generator's Window line, so each regeneration doesn't need a test edit. Exact equality with the generator is the node-side `--check` (the generator can't run in the browser suite), as the brief's fallback allowed.
- The precache includes the Daily Timeline both with and without the Daily-item avoid set (≤ a handful of extra photos), because of the bug below: the list stays right whether or not it is fixed.
- No visual change: no file a player sees rendered was touched (sw.js precache list and docs only).

## Noticed, not done

- **Bug — Daily Timeline never avoids the day's Daily items.** script.js:2803 reads `pair.a.name` / `pair.b.name`, but `getDailyPairs` returns `[a, b]` arrays (`pairsFromFrozen`, script.js:804-808), so the line throws, the catch sets `avoid = null`, and `timelineDailySequence` runs unfiltered every day. Player-visible effect: the Daily Timeline can repeat items from that day's Daily. One-line fix (`for (const [a, b] of …)`), but it changes which cards every future Daily Timeline deals, so it needs its own brief and an owner decision on when it lands.
- script.js:1256 comment still describes a cyanotype fallback (stale since inc-052).
- `img/*-cy.webp` (112 files) remain in the bank, unreferenced — removing them would cut the bank size; separate owner decision (Out of scope here).
