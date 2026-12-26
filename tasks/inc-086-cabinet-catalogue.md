# Brief: inc-086 — Cabinet: sourced and much larger catalogue

Tier: Line
Branch: inc-086-cabinet-catalogue
Base commit: 8178e08 (tip of inc-085-cabinet-main, PR #2)

Owner's ask (Dec 20): "update the item catalogs to include as much as possible".

## Goal

Check the 196 `CABINET_EXTRA` years written from memory (inc-083) against
Wikipedia and Wikidata, correct the wrong ones, and add as many well-known
dated inventions as those sources support.

## Scope

- `script.js` `CABINET_EXTRA`: corrected years, new entries with other names,
  oldest first. Same `[name, year, other names]` shape; no game logic change.
- `scripts/cabinet-sources.json`: one record per extra invention (article,
  revision read, Wikidata item, what states the year, approximate flag).
- `scripts/check_cabinet_sources.js`: offline check that game and records match.
- `tests.html`: tests for the size, the records and the corrected years.

## Out of scope

- The 150-item bank (years, notes, photos) and its other names.
- Scoring, tiers, reveal, layout, `CABINET_START`, CACHE_NAME (v67 is not
  deployed yet, so it stays).

## Acceptance criteria

- 1,500+ inventions in the catalogue; no name or other name on two entries.
- Every extra entry has a source record with the same year; a year that
  neither source states exactly is marked approximate.
- Every prompt over 365 days still has an answer in all five tiers.
- New tests fail on 8178e08 and pass on the branch; full suite and all
  scripts/ checks green.
- Committed and pushed; report names the pushed hash.

## Landmines

- Anchors come from a pool that depends on the catalogue, so the daily
  prompts change. Fine only because Cabinet is not live.
- Do not play the live Daily; block stats.firstdle.io in headless runs.
- Keep files LF.
