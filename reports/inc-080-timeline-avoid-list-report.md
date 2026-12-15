# Report: inc-080 — the Daily Timeline avoids the day's Daily items, from a set date

Status: DONE (owner's on-the-day check outstanding — see Verification)
Commit: 639579a (branch: master) — pushed (`cafa6f3..639579a master -> master`)
Suite: tests.html **264 passed, 0 failed (264 assertions)** (served on localhost, run in Claude's built-in browser; 259 before + 5 new); `test_validate.js` TEST_VALIDATE PASSED; `validate_dataset.js` VALIDATION PASSED: 12/12 checks; `test_stats_worker.mjs` STATS WORKER TEST: ALL PASS; `check_deploy.js --self-test` CHECK-DEPLOY SELF-TEST: ALL PASS; `precache_window.js --check` PRECACHE CHECK: PASS (2026-12-14 .. 2026-12-21, 131 photographs)

TIMELINE_AVOID_FROM used: **2026-12-21** (matches the brief's header, set by the owner).

## What changed

- `script.js`
  - New `TIMELINE_AVOID_FROM = "2026-12-21"` (line 3168) and `timelineDailyAvoidSet(dateString, schedule)` (line 3173), next to `TIMELINE_DAILY_START`. It returns `null` before the date or without a schedule; otherwise a Set of the names in the first `TOTAL_ROUNDS` pairs the Daily serves, read by destructuring the array pairs. Both are exported for Node.
  - `beginTimelineDaily` (line 2907): `try { avoid = timelineDailyAvoidSet(date, frozenSchedule); } catch (_) { avoid = null; }`. This replaces the old loop that read `pair.a.name`.
  - **The Daily Timeline button (line 3362) now waits for `Promise.all([tlIndexPromise, loadFrozenSchedule()])` before dealing.** This is outside the brief's Scope; see Deviations.
  - Comment at line 899 now says "as reading window.localStorage does", fixing the inc-079 caveat.
  - `timelineDailySequence` is unchanged.
- `sw.js`: `CACHE_NAME` firstdle-v63 → **firstdle-v64**.
- `tests.html`:
  - 5 new "Timeline avoid list" assertions, in the Daily Timeline block;
  - 11 version pins moved to v64: the CACHE_NAME pin, handover v63→v64, rescue `fdv=v64`, and the kill-switch seed list, which now includes v64.
- `CLAUDE.md`: Tests line now reads 264/264 at v64, Dec 14.
- `tasks/inc-080-timeline-avoid-list.md`: the brief, committed with the work.

## Measured effect (script, at 639579a vs cafa6f3, as each version deals)

| Range | Old code (avoid always null) | New code |
|---|---|---|
| 2026-12-21 + 365 days: Daily Timelines sharing ≥1 item with that day's Daily | 213 of 365 | **0 of 365** |
| 2026-12-06 + 15 days (before the date) | 13 of 15 | 13 of 15 (identical sequences) |

- From the date, every Daily Timeline sequence changes, because the anchor is drawn from the filtered pool.
- The filtered pool never drops below `TIMELINE_DAILY_CARDS + 1`, so the fallback in `timelineDailySequence` is never used.
- **Correction (reviewer):** an earlier version of this report, repeating the brief, said every schedule entry has exactly `TOTAL_ROUNDS` (6) pairs. That is wrong: the 11 classic-segment days (2026-11-21..2026-12-01) have 10 pairs each. Every date from 2026-12-21 has 6, so `.slice(0, TOTAL_ROUNDS)` changes nothing for any date the fix affects. It guards against longer entries.

## Verification

- **The old loop throws on real data:** on a `getDailyPairs("2026-12-21", merged schedule)` result, `pair.a` is `undefined` and the loop throws `TypeError: Cannot read properties of undefined (reading 'name')`.
- **The new tests on the pre-change code:** I served the new tests.html with the cafa6f3 script.js (byte-exact, 184130 B). The suite halts at the first new assertion with `ReferenceError: TIMELINE_AVOID_FROM is not defined`, so none of the following assertions run.
  - That run used the tests.html from before the 5th assertion (the button pin) was added. The 5th checks for `Promise.all([tlIndexPromise, loadFrozenSchedule()])`, which the old code doesn't have, so it would fail there too.
  - The behaviour on the old code is shown by the clash table above (213 of 365).
- **After the change:** 264/264. The 5 new assertions:
  1. The helper returns `null` for 2026-12-20 and for a null schedule, and a 12-name Set for 2026-12-21 matching that day's Daily names.
  2. All 15 days from `TIMELINE_DAILY_START` to 2026-12-20 deal exactly `timelineDailySequence(date, pool, null)`.
  3. 60 days from 2026-12-21: no anchor or card is one of that day's Daily items (60 dealt, 0 clashes).
  4. Source pin: `beginTimelineDaily` calls the helper and has no `pair.a` / `pair.b`.
  5. Source pin: the Daily Timeline button waits for `loadFrozenSchedule()`.
- **Real game page** (localhost, built-in browser), opening Timeline > Daily Timeline straight from the menu without opening the Daily first:
  - `frozenSchedule` was null on page load and loaded when `beginTimelineDaily` ran;
  - today's (2026-12-14) deal equals the no-avoid sequence (anchor Pacemaker, as before the change);
  - `timelineDailyAvoidSet("2026-12-21", frozenSchedule)` has 12 names;
  - **no console errors**.
- **Records:** no storage key, record format or first-result-kept code was touched (the diff is limited to the lines above). Resumed Timeline Daily records for days before the date replay against the same sequence they were dealt, which assertion 2 shows.
- **Line endings:** 0 CRs in every changed file.
- **OUTSTANDING (owner), on 2026-12-21:** open the Daily Timeline and check that none of its cards appear in that day's Daily. I can't claim this.

## Deviations

- **The Daily Timeline button now waits for the frozen schedule.** This was not in the brief's Scope.
  - The schedule is only loaded once the Daily (pairs) game starts. Opening the Daily Timeline straight from the menu ran `beginTimelineDaily` with `frozenSchedule === null`, which would give no avoid list.
  - From 2026-12-21 that would have dealt a different sequence depending on whether the player had opened the Daily first, breaking "everyone gets the same sequence".
  - The old code dealt no avoid list in every case, so the problem only appeared with the fix.
  - `loadFrozenSchedule()` never rejects. On a failed fetch it gives `null` and the run deals without the avoid list; with the service worker, `puzzles*.json` are shell files and cached.
- Precache: no change was needed. `precache_window.js` already lists both the with-avoid and the no-avoid sequences, and `--check` passes.

## Caveats

- **Deploy needed; hard refresh may be needed (cache bumped to v64).**
  - **v64 must be live by 2026-12-19 at the latest.** Dates are the player's local date, so 2026-12-21 must still be in the future in every time zone when v64 goes live.
  - Deploying a few days earlier gives clients still on v63, which deals the no-avoid sequence, time to update.
  - v64 also carries inc-078 and inc-079 if v62/v63 haven't been deployed yet.
  - The precache window is 2026-12-14..21. If you deploy later, regenerate it with `node scripts/precache_window.js <deploy date> --write`.
- A player whose schedule fetch fails on or after 2026-12-21 gets the no-avoid deal. This is rare, because the files are cached shell files.
  - The null result is kept for the rest of that page load.
  - If only one of the two schedule files loads, the avoid set comes from that partial schedule.
- **Mid-run mismatch (reviewer):** a resumed run takes its remaining cards by index (script.js:2935). So a run started on or after 2026-12-21 under one avoid set and resumed under another gets cards from a different sequence for the rest of that run. This happens if the player later reloads with a good schedule after a failed fetch, or updates from v63 to v64 mid-run. Deploying v64 by 2026-12-19 keeps the v63 case to almost no one.
- `TIMELINE_AVOID_FROM` must never move earlier. A date that has already been dealt would change mid-day and break resumed runs, which take upcoming cards by index.

## Noticed, not done

- Once 2026-12-21 has passed, the no-avoid branch in `precache_window.js` can be dropped for dates on or after it (out of scope per the brief).
