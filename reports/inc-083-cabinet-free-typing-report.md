# Report: inc-083 — Cabinet: type any invention (Krillion style)

Status: DONE (visual verification outstanding)
Commit: 1b63282 (branch: inc-082-cabinet)
Suite: tests.html 285/285 passing (headless Chrome, stats.firstdle.io blocked);
scripts: test_validate PASSED, validate_dataset 12/12, test_stats_worker ALL PASS,
check_deploy --self-test ALL PASS, precache_window --check PASS.
Reviewer: PASS.

## What changed

- `script.js`: six-option round replaced by free typing. Catalogue of 343
  dated inventions (150 bank items + `CABINET_EXTRA`, with aliases);
  `cabinetResolve` (exact/alias, then one close spelling, ties refused),
  `cabinetSuggest`, `cabinetRefusal` (unknown / anchor / repeat),
  `cabinetClosest`, storage `{v:2}`. Reveal shows the answer card, "Read as X"
  when a slip was corrected, the scale and the 5 closest entries plus the answer.
- `index.html`: `#cab-form` (input, Place it, suggestions, hint) and
  `#cab-answer` replace `#cab-options`.
- `style.css`: typing box, suggestion chips, hint, answer card, small
  specification plates for the many answers with no photograph.
- `tests.html`: Cabinet block rewritten (21 checks). The new tests error out
  against 2f065d9 (old code lacks the catalogue helpers).

## Checks

Headless typed play-through, 390x664 phone and 1280x800 desktop: unknown
answer refused with hint; "refrigerater" read as Refrigerator; suggestion tap
works; repeat refused; mid-game reload resumes at round 3; finished day
reopens on the end panel; share copies; no page errors; no horizontal overflow.

## Open

- Extra catalogue years are unsourced (from memory); a sourcing pass is
  needed. Reviewer flags: Cyclotron 1932 (often 1930/31); broad aliases on
  specific entries ("pen", "lock", "computer", "clock").
- The 5-letter one-slip rule lets through odd matches ("rotor" -> Electric Motor).
- No tie-case regression test for two-way slips.
- Reveal scale: the anchor's own-year tick label can sit under the anchor line.

Visual verification outstanding — needs a live look (desktop + mobile, play a round).
