# Report: inc-082 — Cabinet, a new daily mode (game and share)

Status: DONE (visual verification outstanding)
Commit: FIXHASH (branch: inc-082-cabinet; first pass e28614a)
Suite: tests.html 278/278 passing (headless Chrome, stats.firstdle.io blocked);
scripts: test_validate PASSED, validate_dataset 12/12, test_stats_worker ALL PASS,
check_deploy --self-test ALL PASS, precache_window --check PASS.

## What changed

- `script.js`: Cabinet section before the Node exports. Pure helpers
  (`cabinetPoints`, `cabinetTier`, `cabinetRank`, `formatPoints`,
  `cabinetPuzzleNumber`, `cabinetAnchorPool`, `generateCabinet`,
  `saveCabinetPicks`/`loadCabinetPicks`, `scoreCabinetPicks`,
  `buildCabinetShareText`, `buildCabinetScaleHTML`), exported. Screen
  logic (`startCabinet`, `showCabinetRound`, `handleCabinetPick`,
  `showCabinetEnd`, `handleCabinetShare`), wired in the page bootstrap.
  `showStartScreen` also hides `#cabinet-screen`. Storage goes through
  `gameStorage()`. `CABINET_START = "2026-12-16"` is a placeholder for the
  owner.
- `index.html`: `Cabinet` button on the start screen; `#cabinet-screen`
  (round, reveal, end panel, share, Change mode).
- `style.css`: "Gallery III" room, cabinet buttons added to the existing
  plaque selectors, tier tags (Masterpiece filled vermilion, Same Gallery
  vermilion outline, the rest ink/grey), reveal scale, display case.
  Start screen: the right-hand label now reads "Galleries II · III" with
  Cabinet under Timeline (desktop) or beside it (phone).
- `sw.js`: `CACHE_NAME` firstdle-v66 (v65 is inc-081's). No SHELL change.
- Review fix (reviewer FAIL on e28614a): the reveal now lists all six
  options closest first (`buildCabinetListHTML`, `#cab-list`), each with
  year, years before/after, tier and points, the pick outlined.
- `tests.html`: 14 Cabinet assertions; the three cache-version tests
  moved from v64 to v66 (as inc-081 did for v65).

## Verification

- New tests on old code: base 854855c with the new tests.html gives
  260/265; the Cabinet "helpers exist" check fails and the other Cabinet
  checks are skipped (they need the helpers); the other 4 failures are the
  cache-version tests expecting v66.
- Generator over 365 days from 2026-12-16: 0 bad days (7 rounds, 6 options,
  unique closest within 6 years, no repeats in a day, anchors 15+ years
  apart).
- Headless play-through at 390x664 (mobile) and 1280x800: a full day
  played, 0 page errors, no horizontal overflow, the end panel reopens
  after a reload, Share falls back to clipboard ("Copied to clipboard.").
  Screenshots looked at for round, reveal, end and start screens.
- Visual verification outstanding — needs a live look (desktop + mobile,
  play a round). Dark (after-hours) theme not looked at.

## Caveats

- `CABINET_START` decides "Cabinet No. N"; owner to set before deploy.
- Merging with inc-081 will conflict on `CACHE_NAME` and the cache tests:
  keep the higher number.
- Mode, tier and rank names are working names for the owner to change.

## Noticed, not done

- No pixel characters walk the Cabinet room (afterhours.js only knows the
  start, game and timeline walls).
- Leaderboards and "top X% today" need the stats worker (next step).
- The reveal scale's year labels can crowd when two options are a year
  apart (e.g. 1836 and 1837); readable in the screenshots, worth a look.
