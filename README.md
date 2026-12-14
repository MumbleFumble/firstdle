# Firstdle

**Which was invented first?** A daily browser game at
[firstdle.io](https://firstdle.io), presented as the Museum of First
Things: each round hangs two inventions side by side, you pick the
earlier one, and the reveal shows both years, a note on what the earlier
year denotes, and its source.

Plain HTML, CSS and JavaScript — no framework, no build step, no
dependencies.

## Modes

**Gallery I — which came first?**

- **Daily Puzzle** — six pairs, the same for everyone on a given date.
  Answered rounds stay locked if you reload; a completed Daily locks until
  tomorrow. Your result, day streak and a Daily record (games, streaks,
  score distribution) are kept in the browser. The end screen can show
  how today's score compares with other players' (anonymous counter; the
  game works without it).
- **Free Play** — a fresh six-pair run each time, with a difficulty
  (Easy / Standard / Hard) and an optional theme. Not recorded.
- **Practice** — endless, unscored, unrecorded; stop with *End practice*.

**Gallery II — Timeline**

- **Daily Timeline** — place ten cards on a timeline; no strikes, scored
  out of 10, and a wrong placement settles into its true slot.
- **Endless Timeline** — keep placing until you lose three lives.

## Sharing

After a Daily, *Share result* copies (or opens the system share sheet
with) a spoiler-free summary — puzzle number, score, one green/black
square per round and `firstdle.io`, never the answers:

```
🏛️ Firstdle No. 24 · 5/6
🟩🟩⬛🟩🟩🟩
firstdle.io
```

The Daily Timeline shares the same way (`Firstdle Timeline #N · X/10`).

## Schedule

Daily puzzles are frozen in `puzzles.json` and `puzzles-v2.json` (the
game merges the two) from 2026-11-21 to 2027-11-26, so a published day
never changes. After that, Daily falls back to a seeded generator that
gives everyone the same deterministic puzzle for the date.

## Settings

*Motion* (full / reduced) and *Theme* (light / dark — the "after hours"
gallery) are on the start screen; both follow the system setting until
you choose. Pixel-art museum
characters wander the galleries while you play.

The game is fully keyboard-operable, and round outcomes, scores and
completion are announced to screen readers.

## Running locally

Serve the folder over HTTP — the frozen schedule and the photograph index
load by fetch, so a page opened straight from disk falls back to the
seeded Daily (which can differ from the published one) and shows no
photographs:

```sh
python3 -m http.server     # or any static server
```

then open http://localhost:8000. The service worker is disabled on
localhost, so local edits are never served from a cache.

## Tests

- **`tests.html`** — the browser assertion suite. Serve the folder and
  open `/tests.html`; the summary line reports N passed / N failed.
- **`scripts/`** (Node):
  - `node scripts/test_validate.js` and `node scripts/validate_dataset.js`
    — dataset, schedule, image licences and size caps;
  - `node scripts/test_stats_worker.mjs` — the stats Worker;
  - `node scripts/precache_window.js --check` — the service worker's
    photo precache matches its generated list;
  - `node scripts/check_deploy.js --self-test`, and after a deploy
    `node scripts/check_deploy.js https://firstdle.io --expect-cache <name>`;
  - `node scripts/runway.js` — how long the frozen schedule lasts.

## Deploying

Deploys are manual uploads to Cloudflare Pages, always staged from
`git archive <commit>` (never the working tree). Before each deploy:
regenerate the photo precache with
`node scripts/precache_window.js <deploy date> --write`, bump
`CACHE_NAME` in `sw.js`, and expect players to need a hard refresh once.
`stats-worker/` holds the separate anonymous score counter and its own
deploy notes.
