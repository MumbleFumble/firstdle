# Report: inc-086 — Cabinet: sourced and much larger catalogue

Status: DONE
Commit: ead44be (branch: inc-086-cabinet-catalogue); this report is the next commit
Suite: tests.html 294/294 (headless Chrome, stats blocked)

## What changed

- `script.js`: `CABINET_EXTRA` 196 -> 1,383 entries; with the 150-item bank
  the catalogue goes from 346 to 1,533. No game logic changed.
- Eleven of the 196 remembered years were wrong or unsupported and changed:
  Jigsaw Puzzle 1767 -> 1760, Fire Extinguisher 1818 -> 1816, Morse Code
  1838 -> 1837, Oil Well 1859 -> 1846, Plastic 1856 -> 1862, Paper Clip
  1899 -> 1867, Washing Machine 1908 -> 1904, Pop-up Toaster 1919 -> 1921,
  Electric Razor 1928 -> 1930, Digital Watch 1970 -> 1972, Windmill
  1185 -> 850 (first in Persia; 1185 was northern Europe).
- `scripts/cabinet-sources.json`: a record for each extra entry (Wikipedia
  article, revision read, Wikidata item, what states the year).
- `scripts/check_cabinet_sources.js`: checks the game against the records.
- `tests.html`: two new checks.

## Verification

- New tests on the old code (8178e08): 292/294, exactly the two new ones
  fail. On this branch: 294/294.
- scripts: test_validate, validate_dataset 12/12, test_stats_worker,
  check_deploy --self-test, precache_window --check, check_cabinet_sources:
  all pass.
- Prompts: 129 inventions can be prompts (was 124); each has at least one
  answer in every tier (suite: 365 days).
- Headless typed round of seven with new entries at 390x664 and 1280x800:
  all accepted, no page errors, no sideways overflow.

## Caveats

- How years were checked: a script pulled the sentence containing the year
  from each article, plus Wikidata's dates; the sentences were then read.
  They were not checked against a third source.
- 63 entries are marked approximate (ancient things, "around", "the 1880s").
  For seven of them neither source states the exact year: Wheel, Abacus,
  Astrolabe, Bifocals, Strimmer, Aeolipile, CT Scanner.
- "Invented" is a choice where sources list several firsts (patent, first
  sale, first working one). Notes are not shown to players.
- script.js is 44 KB bigger, about 17 KB compressed, for every visitor.
- Daily prompts differ from the inc-085 preview (Cabinet is not live).
- CACHE_NAME stays v67 (not deployed yet).
- Visual verification outstanding — needs a live look (desktop + mobile,
  play a round).

## Noticed, not done

- Common words still unknown because the sources gave no usable year:
  sandwich, plough, crossbow, toothpaste, nail polish, stapler, fireworks.
- Some unlisted words are read as a near spelling, as before this change:
  "mouse" -> Morse Code, "bridge" -> Refrigerator (via "fridge").
- The 150-item bank was not re-checked; Wikidata differs on some years.
