# Firstdle

A browser game: you are shown two inventions, pick which was invented first, see the reveal with both years, and play a 10-round run keeping score and streak.

Modes: **Daily Puzzle** — everyone who plays on the same calendar day gets the same 10 pairs in the same order (seeded from the local date); **Free Play** — a random run every time.

Daily results are saved in your browser (`localStorage`, keys like `firstdle.daily.2026-11-21`) and the start screen shows your day streak — consecutive days with a completed daily. Replaying a day's daily is allowed, but the **first** result for that day is the one kept; replays do not overwrite it. Free Play results are never saved.

After a Daily run, the end screen has a **Share result** button that copies a spoiler-free summary (date, score, day streak — no answers), with a selectable text fallback if clipboard access is unavailable. Free Play has no share button.

## How to run

Open `index.html` directly in a browser:

- Double-click `index.html`, or
- Serve the folder statically:

```sh
python3 -m http.server
```

then visit http://localhost:8000

No framework, build step, or dependencies — plain HTML/CSS/JS.
