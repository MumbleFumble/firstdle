# Report: inc-084 — Cabinet: every tier reachable + timeline reveal

Status: DONE (visual verification outstanding)
Commit: see branch tip (first pass 8b90a69; review fixes in the next commit)
Suite: tests.html 291/291 (headless Chrome, stats blocked); scripts: all five PASS.
Reviewer: FAIL on 8b90a69 (dark-theme token unreadable; inverse untested), both fixed.

## What changed

- Anchors need a catalogue answer in all five tiers (`cabinetTierCounts`);
  pool 124 anchors, 730 days all full. Added Optical Telegraph 1792, Carbon
  Paper 1806, Pyrex 1915. "clock" now means Mechanical Clock (1300), not
  Pendulum Clock; Cyclotron 1932 -> 1931 (from the inc-083 review).
- Reveal track replaces the scale: tier bands either side of the anchor
  (fixed widths, far band log-scaled to 6,000 years), real years at band
  edges, three closest catalogue answers as ghost dots after landing.
  Sequence: drop 420ms (overshoot), hold 160, travel 1100 (ease-out, year
  counter tied to the marker's position), land (band flashes), tier stamps
  320, points and HUD score count up 520, rest 260; then verdict, list, Next
  fade in. Click or Enter/Space/Escape on the track skips. Reduced motion:
  end state at once.
- Token and end-case plaque use the button colours, readable in both themes.

## Checks

Headless frames (390x664 phone, 1280x800 desktop, light and dark) at
150/700/1100/1700/2300/3000ms: drop, travel, land, count, done; skip works
mid-flight; no page errors; no horizontal overflow.

## Open

- Labels at +-1 year are about 26px apart on phones: tight.
- Catalogue years beyond the bank remain unsourced.

Visual verification outstanding — needs a live look (desktop + mobile, play a round).
A stated animation cadence is only real when felt: feel check outstanding.
