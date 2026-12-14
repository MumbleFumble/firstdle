#!/usr/bin/env node
// Firstdle photo precache window (inc-078).
//
// Host-side tooling only — never loaded by the game.
// Usage: node scripts/precache_window.js [YYYY-MM-DD] [--write]
//        node scripts/precache_window.js --check
//   (default date: today, local)
//
// Computes the exhibit photographs played on the given date and the
// next 7 days, and prints sw.js's IMG_PRECACHE array, sorted, one
// entry per line. With --write it rewrites, in sw.js, only the
// IMG_PRECACHE array and the "// Window:" line above it. With
// --check it regenerates the list for the start date on sw.js's
// "// Window:" line and exits 1 unless sw.js matches it exactly
// (the suite's proof that the shipped list is the generated one).
//
// What counts as played on a date — the game's own selection code,
// reused through script.js's exports, never a second copy:
//  - the Daily: getDailyPairs(date, merged schedule), first
//    TOTAL_ROUNDS pairs; the merged schedule is puzzles.json with
//    puzzles-v2.json on top, exactly as loadFrozenSchedule merges them;
//  - the Daily Timeline: timelineDailySequence(date, timelinePool(…),
//    avoid) — anchor plus cards. The game builds `avoid` from the day's
//    Daily items; both the with-avoid and the no-avoid sequence are
//    included (a few extra photos at most), so the list stays right
//    whichever one the game actually serves.
// Items with no photograph in images.json (typographic plates) are
// skipped. Colour photographs only: the -cy cyanotype variants were
// retired in inc-052 and nothing requests them.

"use strict";

const fs = require("fs");
const path = require("path");
const game = require("../script.js");

const ROOT = path.join(__dirname, "..");
const WINDOW_DAYS = 8; // the date itself + the next 7 days

function todayLocalString() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function addDays(dateString, n) {
  const [y, m, d] = dateString.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

function readJSON(name) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, name), "utf8"));
}

function precacheList(startDate) {
  const schedule = Object.assign({}, readJSON("puzzles.json"), readJSON("puzzles-v2.json"));
  const index = readJSON("images.json");
  game.setImageIndex(index);
  const pool = game.timelinePool(game.INVENTIONS, index);
  const names = new Set();
  const dates = [];
  for (let i = 0; i < WINDOW_DAYS; i++) {
    const date = addDays(startDate, i);
    dates.push(date);
    const pairs = game.getDailyPairs(date, schedule).slice(0, game.TOTAL_ROUNDS);
    const avoid = new Set();
    for (const [a, b] of pairs) {
      names.add(a.name); names.add(b.name);
      avoid.add(a.name); avoid.add(b.name);
    }
    for (const avoidNames of [avoid, null]) {
      const seq = game.timelineDailySequence(date, pool, avoidNames);
      if (!seq) continue;
      names.add(seq.anchor.name);
      for (const c of seq.cards) names.add(c.name);
    }
  }
  const files = new Set();
  for (const name of names) {
    const entry = game.imageFor({ name });
    if (entry) files.add(entry.file);
  }
  return { dates, files: [...files].sort() };
}

function renderArray(files) {
  return "const IMG_PRECACHE = [\n" + files.map((f) => `  "${f}"`).join(",\n") + "\n];";
}

function check() {
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const win = sw.match(/^\/\/ Window: (\d{4}-\d{2}-\d{2}) \.\. (\d{4}-\d{2}-\d{2}) \((\d+) photographs\)$/m);
  const arr = sw.match(/const IMG_PRECACHE = \[([^\]]*)\];/);
  if (!win || !arr) {
    console.error("PRECACHE CHECK: FAIL — sw.js has no \"// Window:\" line or no IMG_PRECACHE array");
    process.exit(1);
  }
  const shipped = [...arr[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const { dates, files } = precacheList(win[1]);
  const ok = JSON.stringify(shipped) === JSON.stringify(files) && win[2] === dates[dates.length - 1] && Number(win[3]) === files.length;
  if (!ok) {
    const missing = files.filter((f) => !shipped.includes(f));
    const extra = shipped.filter((f) => !files.includes(f));
    console.error(`PRECACHE CHECK: FAIL — sw.js list differs from the generated list for ${win[1]}; missing: ${missing.join(", ") || "(none)"}; extra: ${extra.join(", ") || "(none)"}; window line: ${win[0]}`);
    process.exit(1);
  }
  console.log(`PRECACHE CHECK: PASS — sw.js IMG_PRECACHE is exactly the generated list for ${dates[0]} .. ${dates[dates.length - 1]} (${files.length} photographs, colour only)`);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--check")) return check();
  const write = args.includes("--write");
  const startDate = args.find((a) => !a.startsWith("--")) || todayLocalString();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    console.error(`precache_window: bad date "${startDate}" (want YYYY-MM-DD)`);
    process.exit(2);
  }
  const { dates, files } = precacheList(startDate);
  const missing = files.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  if (missing.length) {
    console.error(`precache_window: ${missing.length} file(s) not on disk: ${missing.join(", ")}`);
    process.exit(1);
  }
  const windowLine = `// Window: ${dates[0]} .. ${dates[dates.length - 1]} (${files.length} photographs)`;
  if (!write) {
    console.log(windowLine);
    console.log(renderArray(files));
    return;
  }
  const swPath = path.join(ROOT, "sw.js");
  const sw = fs.readFileSync(swPath, "utf8");
  const arrayRe = /const IMG_PRECACHE = \[[^\]]*\];/;
  const windowRe = /^\/\/ Window: .*$/m;
  if (!arrayRe.test(sw) || !windowRe.test(sw)) {
    console.error("precache_window: sw.js has no IMG_PRECACHE array or no \"// Window:\" line to rewrite");
    process.exit(1);
  }
  const out = sw.replace(windowRe, windowLine).replace(arrayRe, renderArray(files));
  fs.writeFileSync(swPath, out);
  console.log(`sw.js updated: ${windowLine.slice(3)}`);
  console.log("Remember: bump CACHE_NAME in the same commit (sw.js versioning rule).");
}

if (require.main === module) main();
module.exports = { precacheList, renderArray, WINDOW_DAYS };
