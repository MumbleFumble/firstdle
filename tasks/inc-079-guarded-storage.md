# Task: inc-079 — game-path storage survives a browser that refuses it

Tier: Sous
Branch: master
Base commit: HEAD after inc-078 is reviewer-passed (run after inc-078, not
in parallel: both touch tests.html and bump CACHE_NAME)

## Goal

Theme and motion prefs already wrap `localStorage` in try/catch, but the
game paths call `window.localStorage` directly. Where the browser refuses
storage (site data blocked — accessing `window.localStorage` itself then
throws — or a full quota on `setItem`), the throw lands in the middle of
a Daily or Timeline completion and the end screen can fail to render.
Make every game-path storage access safe, without changing what is
stored or how existing players' records read.

## Scope

1. **One guarded accessor in `script.js`.** e.g. `gameStorage()` that
   returns `window.localStorage` when it can be read AND written (probe
   once per page load with a throwaway key, removed immediately), and
   otherwise an in-memory object with the same
   `getItem/setItem/removeItem/key/length` surface, for this page load
   only. Also wrap `setItem` on the real store so a quota error on one
   write is caught (the write is skipped; play continues).
2. **Route every game-path call site through it.** At least: 619
   (`saveDailyProgress`), 1038 (stats panel), 1700-1705 (Daily
   completion), 1746, 1794-1795, 1879, 1886, 2366-2368, 2427, 2557,
   2693, 2708-2709, 2741-2742, 2767, 2784, 2813, 3039 — grep for every
   `window.localStorage` and `localStorage` and account for each one in
   the report (routed, or already guarded, with the line).
3. **Pure functions keep their `storage` parameter.** Functions such as
   `saveDailyResult(storage, …)` already take storage as an argument and
   are tested with stubs; leave their signatures and logic alone — only
   the callers change what they pass.
4. **No visible UI change.** When storage is unavailable, play works and
   records simply don't persist past the page load. At most one
   `console.warn` per page load naming the reason. (A player-facing
   notice is a separate, visual decision for the owner.)
5. **`tests.html` assertions**, using stubs, not the real browser store:
   - a store whose every method throws: a full Daily run reaches the end
     screen path without throwing (exercise the completion functions the
     end screen calls, the way existing assertions do);
   - a store whose `setItem` throws a QuotaExceededError: Daily
     completion and Timeline Daily save do not throw, and reads still work;
   - the accessor returns the in-memory fallback when the probe fails,
     and the real store when it succeeds;
   - first-result-kept still holds through the accessor (an existing
     record is never overwritten by a replay);
   - existing keys and record formats unchanged (an existing v61-format
     record reads back identically).
6. `CACHE_NAME` bump to the next version (script.js is a shell file).
   Update the suite's CACHE_NAME pin and handover assertion.
7. CLAUDE.md Tests line: the new suite count, dated.

## Out of scope

- Any change to storage keys, record shapes, stats maths, streak rules,
  or the stats-worker submission.
- Theme/motion pref code (already guarded) beyond routing it through the
  accessor if that is the cleaner diff — say which you chose.
- A player-facing "progress can't be saved" message (owner decision).
- Deploying.

## Acceptance criteria

- Report lists every `localStorage` occurrence in script.js with its
  disposition (routed / already guarded / pure function with injected
  storage), with line numbers at the pushed commit. Zero unguarded
  game-path accesses remain.
- New assertions in tests.html as in Scope 5, each failing against the
  pre-change code (show this: run the new assertions against the
  inc-078 script.js and quote the failures, then the passes after).
- Full suite green: tests.html N/N (served locally and opened in a
  browser, quote the summary line — no browser in your environment ⇒ say
  so and mark PARTIAL) and every `scripts/` check as in inc-078.
- A manual check in a real browser is listed as OUTSTANDING for the
  owner: Chrome with site data blocked for firstdle.io (Settings >
  Privacy > Site settings > firstdle.io > block) — play a Daily to the
  end screen. The worker cannot claim this.
- Committed and pushed on master; report names the pushed hash and says
  a deploy is needed and a hard-refresh may be needed.

## Landmines

- This code holds every player's streaks. Read-path regressions are worse
  than the bug being fixed: prove existing records read identically.
- First-result-kept rule (Daily): a replay never overwrites the day's
  first result.
- Don't probe storage on every call (performance, and the probe writes);
  once per page load.
- Windows checkout: `core.autocrlf` is false; keep LF line endings.
- Tier Sous: edge cases first. A bug that resists one round of debugging
  is reported BLOCKED, not quietly retried.
