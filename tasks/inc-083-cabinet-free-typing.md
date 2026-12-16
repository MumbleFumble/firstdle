# Brief: inc-083 — Cabinet: type any invention (Krillion style)

Tier: Sous (UI judgement: typing box, suggestions, refusals)
Branch: inc-082-cabinet (Cabinet is not merged yet; this replaces its six-option round)

Owner's ask (Dec 16): "let's have it Krillion style where you can type in any
invention, don't give a few options."

## Do

- Replace the six photo options with a typing box. The player types any
  invention; it is placed by its year against the round's anchor and scored
  with the existing formula, tiers and ranks (unchanged).
- Catalogue = the 150-item bank plus a curated list of extra dated
  inventions (`CABINET_EXTRA`, 300+ entries in total), each with other names
  (aliases). BC years are negative and shown as "N BC".
- Resolve typed text: case, punctuation, apostrophes and a leading
  "the/a/an" ignored; exact name or alias first; else one close spelling
  (1 slip from 5 letters, 2 from 9), refused if two entries fit equally.
- Suggestions under the box from 2 letters, at most 6 names, prefix matches
  first; names only, never years. Tapping one submits it.
- Refusals keep the round open with a hint: not in the catalogue, the
  anchor itself, an answer already used today.
- Reveal: the answer card beside the anchor, "Read as X" when a slip was
  corrected, the scale, and a list of the 5 closest catalogue entries plus
  the player's answer, nearest first.
- Anchors: as before (bank photos, year >= 1700, 15+ years apart), now
  needing 4+ catalogue neighbours within 10 years.
- Storage `{v:2, picks}`; v1 records load as nothing. Share format unchanged
  (no names, no years). CACHE_NAME stays v66 (not deployed yet).

## Acceptance

- Suite green with tests for catalogue integrity (no label on two entries),
  resolve, suggest, refusals, anchors over 365 days, v2 storage, share
  leaks against the whole catalogue, list and scale.
- Headless typed play-through on phone and desktop with no page errors.
- Visual verification outstanding — needs a live look (desktop + mobile, play a round).
