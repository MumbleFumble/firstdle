# Task: inc-080 — the Daily Timeline avoids the day's Daily items, from a set date

Tier: Sous
Branch: master
Base commit: HEAD after inc-079 (cafa6f3 or later)
Effective date (owner-set, 2026-12-14): TIMELINE_AVOID_FROM = `2026-12-21`
— the worker never changes this date. v64 must be deployed by 2026-12-19
at the latest (two days ahead, see Landmines); if the work can't be
pushed in time for that, mark BLOCKED and ask the owner for a new date.

## Goal

`beginTimelineDaily` (script.js ~2906-2913) is meant to keep the day's
Daily items out of the Daily Timeline. It builds the avoid set with
`pair.a.name`, but `getDailyPairs` returns array pairs `[a, b]`
(`pairsFromFrozen`, ~804), so it always throws, the `catch` sets
`avoid = null`, and the avoid list has never worked. Fix it, but only for
dates on or after an owner-set effective date, so no Daily Timeline that
has already been dealt (or is in progress) changes.

Measured on cafa6f3 (scratch script, 145-item pool, merged schedule):
- 2026-12-06..12-14: 8 of 9 Daily Timelines shared at least one item with
  that day's Daily.
- 2026-12-15 + 365 days: 215 of 365 would share an item as things stand;
  0 with the fix. Every one of the 365 sequences changes (the anchor is
  drawn from a different array), which is why the date matters.
- The filtered pool never drops below `TIMELINE_DAILY_CARDS + 1`, so the
  existing fallback is never used. Every schedule entry has exactly
  `TOTAL_ROUNDS` (6) pairs.

## Scope

1. **A pure helper in `script.js`**, e.g.
   `timelineDailyAvoidSet(dateString, schedule)`: returns `null` when
   `dateString < TIMELINE_AVOID_FROM` (or no schedule), else a `Set` of
   the names in `getDailyPairs(dateString, schedule).slice(0, TOTAL_ROUNDS)`,
   destructuring the array pairs. Export it the way the other helpers are
   exported for Node.
2. **`beginTimelineDaily` uses it.** Keep a try/catch around it (a broken
   schedule must still deal a Timeline, with `avoid = null`).
   `timelineDailySequence` itself does not change.
3. **`TIMELINE_AVOID_FROM` constant** next to `TIMELINE_DAILY_START`, set
   to the effective date in this brief's header.
4. **Comment fix, script.js:899:** "as reading gameStorage() does" →
   "as reading window.localStorage does" (inc-079 caveat).
5. **`tests.html` assertions:**
   - the helper returns `null` for `TIMELINE_AVOID_FROM` minus one day, and
     a 12-name Set for `TIMELINE_AVOID_FROM` (real frozen schedule, no
     throw);
   - every date from `TIMELINE_DAILY_START` to the day before
     `TIMELINE_AVOID_FROM`: the sequence `beginTimelineDaily` would deal
     equals `timelineDailySequence(date, pool, null)` (past days
     unchanged);
   - 60 dates from `TIMELINE_AVOID_FROM`: no anchor or card is one of that
     day's Daily items;
   - source pin: `beginTimelineDaily` calls the helper and no longer reads
     `pair.a` / `pair.b`.
   Show the old loop throws on a real `getDailyPairs` result (quote it),
   then the passes after.
6. `CACHE_NAME` → `firstdle-v64`; update the suite's CACHE_NAME pin,
   handover assertion (v63→v64), `fdv` pin and kill-switch seed list.
7. **Precache:** `scripts/precache_window.js` already lists both the
   with-avoid and no-avoid sequences, so the list stays correct. Run
   `--check`; if the Window start is stale relative to the commit date,
   regenerate with `--write <commit date>` and say so. No change to the
   script itself.
8. CLAUDE.md Tests line: new suite count, dated.

## Out of scope

- Changing `timelineDailySequence`, the pool, guard years, card count or
  the RNG seed.
- Dropping the no-avoid branch from `precache_window.js` (a later cleanup
  once the date has passed).
- Any Free Play Timeline change; any Daily (pairs) change.
- Deploying.

## Acceptance criteria

- Report quotes the `TIMELINE_AVOID_FROM` value used (matching this
  header) and the measured clash counts re-run at the pushed commit
  (before vs after, for 365 days from the effective date).
- Scope 5 assertions present; fail-before / pass-after shown.
- Full suite green: tests.html N/N (served locally and opened in a
  browser, summary line quoted — no browser ⇒ say so, mark PARTIAL) and
  every `scripts/` check, including `precache_window.js --check`.
- OUTSTANDING for the owner: on the effective date, open the Daily
  Timeline and check none of its cards appear in that day's Daily.
- Committed and pushed on master; report names the pushed hash and says a
  deploy is needed, and that the deploy must land before the date (see
  Landmines).

## Landmines

- **In-progress resume.** A resumed Daily Timeline replays the stored
  line but takes upcoming cards from the recomputed sequence by index
  (`tlDailyIndex = rec.history.length`, ~2940). If the sequence for a date
  changes after someone started it, their run continues with the wrong
  cards. That is why the date gate exists: never let the fix apply to a
  date that may already have been dealt.
- **Dates are the player's local date** (`getTodayDateString`). The
  effective date must be at least two days after the deploy, so it is in
  the future in every time zone (UTC−12 to UTC+14) when the code goes live.
- **Stale service workers.** A player still on v63 deals the no-avoid
  sequence. Deploy a few days ahead of the date so most clients have
  updated; say this in the report.
- First-result-kept and stored record formats are untouched; prove the
  Timeline Daily record for a pre-date day reads back identically.
- Windows checkout: `core.autocrlf` is false; keep LF line endings.
- Tier Sous: a bug that resists one round of debugging is reported
  BLOCKED, not quietly retried.
