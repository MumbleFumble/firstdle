# Firstdle — project instructions

Firstdle is a live browser game at https://firstdle.io — "which was invented
first?", presented as the Museum of First Things (Grand Gallery). Built
increment by increment under a manager system: brief -> work -> report ->
reviewer pass -> manager visual verification -> deploy. You are the worker
(or reviewer) in that loop.

## Standing rules (never break these)

- **Git identity:** every commit is authored as Wilf Allison
  <180695735+MumbleFumble@users.noreply.github.com>. Check
  `git config user.email` before your first commit in a fresh checkout.
- **Push rule:** every change is committed AND pushed. Every report names
  the pushed commit hash.
- **Update order:** GitHub first, then the live site. Never the reverse.
- **Deploy staging:** NEVER stage a Pages deploy from the shared working
  tree (a half-edited file shipped that way once). Stage from
  `git archive <commit>` or a clean worktree of the exact commit, and grep
  the staged files for a known marker before deploying. Deploys are manual
  (direct-upload Cloudflare Pages), never automatic — the worker never
  deploys. Also confirm the staged tree contains NO `CLAUDE.md`, `.claude/`,
  `tasks/` or `reports/`: `.gitattributes` marks them `export-ignore`, and
  if that line is ever removed they would be published on the live site.
- **Cache:** bump the service-worker CACHE name on every deploy, and say in
  the report that a hard-refresh may be needed — the sticky service-worker
  cache has hidden a live change from the owner more than once.
- **Scope discipline:** implement exactly the brief. The site's name and
  branding are never touched unasked. Mode names stay plain ("Timeline",
  never a rebrand).

## Visual changes — the hard rule

You cannot see the rendered site the way the manager pass does. Therefore:

- NEVER report a visual change as "good" from tests or deploy checks alone.
- In every report for visual work, state plainly: "Visual verification
  outstanding — needs a live look (desktop + mobile, play a round)."
- Place visual elements from MEASURED live layout, never from an assumed
  layout. (Characters placed from an assumed card position were invisible
  in play while the suite passed.)
- A stated animation duration/cadence is only real when the experienced
  interval matches it. Report what the code does AND flag the feel check
  as outstanding.

## Design system (Grand Gallery)

- Museum gallery: putty-stone walls, ebonised frames with museum-board mats
  and a brass hairline slip, wall labels under frames, picture rail, dado
  and wainscot, Source Serif 4 exhibition type (self-hosted, OFL).
- **Vermilion is the only accent colour.** White/charcoal base. Dark theme
  is the after-hours theme.
- Pixel-art museum characters (guard, T-rex skeleton, legionary, blinking
  moai) wander the start screen and cross during play — frequent and
  visible during play is the requirement.
- Photos: full colour, museum standard. **Photo sourcing rule: the thing
  itself, in a neutral register — never distressed people** (a crying-child
  vaccination photo shipped once; never again). Image bank cap 8 MB.
  "Email" is a typographic plate by design; CRISPR Gene Editing keeps its
  typographic plate (no Commons photo meets the standard).

## Game facts (do not regress)

- Daily: six pairs; completed daily locks until tomorrow; answered rounds
  stay locked after reload, score/streak persist.
- Daily Timeline: no strikes, ten cards, scored /10, wrong placements
  settle into their true slot. Endless Timeline: three lives.
- 'Last' mode was removed entirely (Dec 4) — do not re-add it.
- A year-slider quiz mode is DEAD (already exists elsewhere) — never
  propose or build it.
- Share format: plain green and black only (puzzle number, score, six
  squares, no spoilers).
- Catalogue numbers are a pure hash of the name, not the year.

## Tests

Run the project suite and quote the actual result in the report:
`tests.html` (served, opened in a browser — 250/250 at v62, Dec 14) plus
the `scripts/` checks (`test_validate.js`, `validate_dataset.js`,
`test_stats_worker.mjs`, `check_deploy.js --self-test`,
`precache_window.js --check`). No browser available ⇒ say so and mark
the report PARTIAL. A green suite is necessary, never sufficient, for
visual work — see the hard rule above.

## Tiers

Every brief carries a Tier line — Prep / Line / Sous / Head. UI judgement
calls never below Sous. Match effort to the tier.
