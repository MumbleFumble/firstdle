# Report: inc-086 — Cabinet: sourced and much larger catalogue

Status: DONE
Commit: ead44be, 0724495 and 7d1b21c (review fixes) (branch: inc-086-cabinet-catalogue);
this report is the next commit
Suite: tests.html 295/295 (headless Chrome, stats blocked)

## What changed

- `script.js`: `CABINET_EXTRA` 196 -> 1,402 entries; with the 150-item bank
  the catalogue goes from 346 to 1,552. No game logic changed.
- 23 of the 196 remembered years were wrong or unsupported and changed:
  Windmill 1185 -> 850, Jigsaw Puzzle 1767 -> 1760, Carbon Paper 1806 -> 1801,
  Fire Extinguisher 1818 -> 1723, Morse Code 1838 -> 1837, Plastic
  1856 -> 1862, Can Opener 1858 -> 1855, Oil Well 1859 -> 1846, Reinforced
  Concrete 1867 -> 1853, Roller Coaster 1884 -> 1817, Fountain Pen
  1884 -> 1827, Paper Clip 1899 -> 1867, Safety Razor 1901 -> 1880, Washing
  Machine 1908 -> 1904, Tea Bag 1908 -> 1903, Pop-up Toaster 1919 -> 1921,
  Loudspeaker 1925 -> 1861, Electric Razor 1928 -> 1915, Ballpoint Pen
  1938 -> 1888 (Biro, 1938, is its own entry), Electric Toothbrush
  1954 -> 1937, Rice Cooker 1955 -> 1923, Cruise Control 1958 -> 1948,
  Digital Watch 1970 -> 1972.
- Some general names now say which first they mean: Electric Washing
  Machine, TV Remote Control, Spring Mousetrap, Electric Passenger Train,
  IBM Selectric. The general word still finds them, except "electric
  typewriter".

## Review

The first review (of 8383476) failed the data. A scan of every article for
an earlier "invented / patented / first" date then found more of the same
kind. In 0724495: 54 years changed, about 120 misleading other names
removed (for example "othello" on Reversi, "pizza" on Pizza Margherita), 18
entries added so that common ones have their own year (Othello, Nescafe,
Smarties, Paracetamol, Cigarette, Tram and others), and the entries whose
year no source states marked `approximate`.

The second review (of 4b4ee68) passed everything except two years and five
brand names. In 7d1b21c: Golf Tee 1899 -> 1889, Scrabble 1938 -> 1948, Potato
Chips 1853 -> 1817; brand names dropped where the brand is much later than
the entry (Gillette, Nurofen, Advil, Ski-Doo, Splenda and a few more);
Whisky added.

## Files

- `scripts/cabinet-sources.json`: a record for each extra entry (Wikipedia
  article, revision read, Wikidata item, what states the year).
- `scripts/check_cabinet_sources.js`: checks the game against the records.
- `tests.html`: three new checks.

## Verification

- New tests on the old code (8178e08): 292/295, exactly the three new
  ones fail. On this branch: 295/295.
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
- 67 entries are marked approximate (ancient things, "around", "the 1880s").
  For 21 of them neither source states the exact year (`basis:
  "approximate"`): Mirror, Skis, Wheel, Abacus, Kite, Yo-Yo, Chain Mail, Pipe
  Organ, Astrolabe, Aeolipile, Windmill, Trebuchet, Harpsichord, Coffee,
  Trombone, Diving Suit, Bifocals, Cigarette, Catalytic Converter, CT
  Scanner, Strimmer.
- "Invented" is a choice where sources list several firsts (patent, first
  sale, first working one). Notes are not shown to players.
- script.js is 43 KB bigger, about 17 KB compressed, for every visitor.
- Daily prompts differ from the inc-085 preview (Cabinet is not live).
- CACHE_NAME stays v67 (not deployed yet).
- Visual verification outstanding — needs a live look (desktop + mobile,
  play a round).

## Noticed, not done

- Common words still unknown because the sources gave no usable year:
  sandwich, plough, crossbow, toothpaste, nail polish, stapler, fireworks. Others were
  removed as too general to date: pizza, chocolate, ice cream, razor, kettle.
- Some unlisted words are read as a near spelling. The matching rule is
  unchanged, but a bigger catalogue gives it more to hit: "mouse" -> Morse
  Code and "bridge" -> Refrigerator (both as before), and now "pottery" ->
  Lottery, "toffee" -> Coffee, "glove" -> Globe, "station" -> Statins.
- Defensible but debatable: Snowboard 1965 (a 1939 patent exists), Flash
  Memory 1984 (invented 1980), Smoke Detector 1965 (first home model), Air
  Fryer 2010, Virtual Reality Headset 1968, Ophthalmoscope 1851.
- The 150-item bank was not re-checked; Wikidata differs on some years.
