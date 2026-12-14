# Report: inc-079 — game-path storage survives a browser that refuses it

Status: DONE (owner's real-browser check outstanding — see Verification)
Commit: 4e65d39 (branch: master) — pushed (`e1fa4d3..4e65d39 master -> master`)
Suite: tests.html **259 passed, 0 failed (259 assertions)** (served on 127.0.0.1, run in Claude's built-in browser; 250 before + 9 new); `test_validate.js` TEST_VALIDATE PASSED; `validate_dataset.js` VALIDATION PASSED: 12/12 checks; `test_stats_worker.mjs` STATS WORKER TEST: ALL PASS; `check_deploy.js --self-test` CHECK-DEPLOY SELF-TEST: ALL PASS; `precache_window.js --check` PRECACHE CHECK: PASS

## What changed

- `script.js` — new "Guarded game storage" section (lines 818-923): `makeMemoryStorage()`, `guardStorage(real, onWriteError)`, `resolveGameStorage(getReal)`, `gameStorage()` (resolves once per page load, then returns the same object), `warnStorageOnce()` (one `console.warn` per page load). Every game-path `window.localStorage` routed through `gameStorage()`.
- `sw.js` — `CACHE_NAME` firstdle-v62 → **firstdle-v63** (script.js is a shell file).
- `tests.html` — 9 new assertions (block before the Summary); the existing "Lockout: startGame guards…" source pin updated from `isDailyLocked(window.localStorage, …)` to `isDailyLocked(gameStorage(), …)`; CACHE_NAME pin v63, handover v62→v63, rescue `fdv=v63`, kill-switch seed list + v63.
- `CLAUDE.md` — Tests line: 259/259 at v63.
- `tasks/inc-079-guarded-storage.md` — the brief, committed with the work.

## Behaviour

- **Storage unreadable** (reading `window.localStorage`, or a read on it, throws — site data blocked): in-memory store for the visit. Play works; nothing persists past the page; a just-finished Daily still locks for the rest of the visit.
- **Writes refused** (setItem/removeItem throw — full quota): the real store stays in use for **reads** (existing records, streaks and stats all still show); a refused write is held in a per-visit overlay so the visit stays consistent; nothing is written to the real store.
- Healthy storage: the real store, unchanged behaviour; the probe key `firstdle.storage-probe` is written and removed once per page load.

## localStorage inventory (script.js at 4e65d39)

| Line(s) | Use | Disposition |
|---|---|---|
| 619 | saveDailyProgress | routed |
| 1145 | computeDailyStats (stats panel) | routed |
| 1807, 1808, 1809, 1812 | Daily completion: getSavedDailyDates, streakEndingOn, completeDailyRun, clearDailyProgress | routed |
| 1853 | startGame Daily lock | routed |
| 1901, 1902 | resume: clearStaleDailyProgress, loadDailyProgress | routed |
| 1986, 1993 | start screen: isDailyLocked, loadDayStreak | routed |
| 2534 | loadTimelineBest | routed |
| 2664 | saveTimelineDailyRecord | routed |
| 2800 | timelineDailyStats (end panel) | routed |
| 2815, 2816 | loadTimelineBest, saveTimelineBest | routed |
| 2848, 2849 | timelineDailyStats in announcements | routed |
| 2874, 2891, 2920 | loadTimelineDailyRecord / timelineDailyStats | routed |
| 3146 | submitDailyStats | routed |
| 921 | `resolveGameStorage(() => window.localStorage)` | the accessor itself |
| 1402, 1405, 3385, 3403 | theme/motion prefs | already guarded (try/catch), left as-is (Scope allowed either; left alone for the smaller diff) |
| index.html:12 | theme read before paint | already guarded, not in script.js |
| other matches (819, 823, 833, 899, 925) | comments | — |

Pure functions (`saveDailyResult`, `completeDailyRun`, `computeDailyStats`, … ) keep their `storage` parameter and logic unchanged; only callers changed. No `window.localStorage` remains on any game path (asserted in the suite: exactly 5 non-comment hits, all the accessor or try-wrapped prefs).

## Verification

- **New assertions fail on the pre-change code:** the new tests.html + sw.js served beside the inc-078 script.js (`git archive HEAD` before this commit) → **249 passed, 10 failed (259)**: all 9 new assertions (ReferenceError: resolveGameStorage is not defined, or the source assertion) + the updated Lockout source pin. After the change: 259/259.
- **The bug is real on the pre-change code** (same old-code page, direct calls with stub stores): `completeDailyRun(blocked store)` THROWS SecurityError; `completeDailyRun(full-quota store)`, `saveTimelineDailyRecord(full-quota store)`, `saveDailyProgress(full-quota store)` THROW QuotaExceededError — each would have landed mid-completion.
- **New assertions cover:** blocked store → memory fallback; throwing getter → memory fallback; full Daily completion path + Timeline Daily save/stats + Timeline best on blocked storage, and the Daily locks for the visit; full quota keeps existing history readable (streak 2 from seeded days); full-quota completion stays consistent and writes nothing to the real store; healthy store persists and leaves no probe key; first-result-kept through the accessor on healthy and full-quota stores (3 kept over a replay's 6); existing records read identically through the accessor (stats, streak, in-progress Daily, Timeline Daily record/stats, best, saved dates); source check that game paths use only the accessor.
- **Real game page** (localhost, built-in browser): loads, Free Play round played to the reveal, `gameStorage()` resolved persistent and returns the same object each call, probe key absent afterwards, **no console errors**.
- **OUTSTANDING (owner):** Chrome with site data blocked for firstdle.io (Settings > Privacy and security > Site settings > View permissions and data stored across sites > firstdle.io, or block cookies/site data for it) — play a Daily to the end screen after the v63 deploy. I cannot claim this.
- Line endings: CRLF 0 in all changed files.

## Caveats

- **Deploy needed for this to take effect; hard-refresh may be needed (cache bumped to v63).** inc-078 (v62) and inc-079 (v63) can ship in one deploy; the precache window is still 2026-12-14..21 — regenerate with `node scripts/precache_window.js <deploy date> --write` if deploying later.
- **Deviation from the brief, deliberate:** the brief's accessor returned the real store only if it "can be read AND written", else memory. I made write-refusal keep the real store for reads (with the overlay) instead: under the brief's version a full quota would have hidden every existing record — the streak would read 0 and a completed Daily would unlock — which is the read-path regression the brief's own Landmines rank as worse than the bug. Only an unreadable store falls back to memory.
- **Defect I introduced, comment only:** script.js:899 reads "as reading gameStorage() does when site data is blocked" — it should say `window.localStorage` (my mechanical rename touched my own new comment; I fixed the same slip at 823 before committing but missed 899). No behavioural effect; fixing it changes a shell file, which under the sw.js versioning rule needs another CACHE_NAME bump, so it should ride the next script.js increment rather than get its own v64.
- No player-facing notice when storage is refused (out of scope; owner decision).

## Noticed, not done

- script.js:899 comment (above).
- The Daily Timeline avoid-list bug from inc-078's report (script.js `pair.a.name`, now line ~2910) is still open.
