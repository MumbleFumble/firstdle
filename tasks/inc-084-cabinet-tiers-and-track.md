# Brief: inc-084 — Cabinet: every tier reachable + timeline reveal

Tier: Sous (UI judgement: animation)
Branch: inc-082-cabinet

Owner's ask (Dec 16): "for each item given as a prompt there should always be at
least one invention for each distance mode, also after you choose there should be
smoother animations showing how you did, like Krillion's dropping animation or
Wonderhop's movement; it should go along a timeline, then you get your score."

## Do

- Anchor pool: an anchor is eligible only if the catalogue (anchor excluded)
  has at least one entry in each of the five tiers (Masterpiece <=1 year
  included). Keep the existing rules (photo, >=1700, 4+ bank neighbours, 15+
  years apart). A few well-known entries may be added to keep the pool wide.
- Reveal track replaces the scale: a timeline centred on the anchor with a
  fixed-width band per tier on each side (far band log-scaled), real years at
  band edges. The answer drops onto the anchor, travels to its year with the
  year counting along, lands; the band flashes, the tier stamps in, points
  count up and the HUD score with them; then the verdict, list and Next fade
  in. Tap the track to skip. Reduced motion: end state at once.
- Pure helpers exported and tested: position mapping (symmetric, monotonic,
  each whole-year gap in its own tier's band), inverse, track markup, timings.

## Acceptance

- Suite green; 365-day check that every anchor has all five tiers.
- Headless frames show drop, travel, land and count; no page errors.
- Visual verification outstanding — needs a live look (desktop + mobile, play a round).
