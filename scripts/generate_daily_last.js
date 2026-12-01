#!/usr/bin/env node
// generate_daily_last.js — host-only generator for the "Last" mode
// schedule segment (inc-042). Writes puzzles-last.json: 6 close
// pairs per day for 360 days from 2026-12-03, all 12 items in a day
// distinct, no item reappearing within 7 days of its last
// appearance IN THIS SEGMENT, and — per date — completely disjoint
// from First's items for the same date (read from the committed
// puzzles.json + puzzles-v2.json, merged exactly as the game
// merges them; the final day falls past the frozen range, where
// First's seeded fallback supplies its items).
//
// Pair selection: the day is built from a precomputed graph of
// candidate pairs (gap <= 60, never a pair First has used), chosen
// greedily with the v2 scoring (gap, photograph bonus, staleness,
// per-appearance fairness). No item is ever forced into a day —
// an item whose close partners are all unavailable simply sits
// out and grows staler until they return — so a >60 pair can only
// enter through the declared relaxation ladder (gap <= 80, then
// <= 120, then any pair), each rung counted and reported. A pair
// already used anywhere in First's committed schedules (either
// file, as committed) is banned from the graph; if a day cannot
// complete without one, the generator takes the best-scoring
// banned pair and COUNTS the exception (never silent). If a day
// cannot complete 6 pairs at all under the hard rules (distinct,
// fresh, disjoint), generation stops and the segment ships at
// the last full day.
//
// Eligibility matches the v2 segment: an item needs a partner
// within 60 years in the bank (the same five ancient outliers sit
// out). Determinism: no randomness; re-running reproduces the file
// byte for byte.
//
// Usage: node scripts/generate_daily_last.js [--write]
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const game = require(path.join(ROOT, "script.js"));
const images = JSON.parse(fs.readFileSync(path.join(ROOT, "images.json"), "utf8"));
const classic = JSON.parse(fs.readFileSync(path.join(ROOT, "puzzles.json"), "utf8"));
const v2 = JSON.parse(fs.readFileSync(path.join(ROOT, "puzzles-v2.json"), "utf8"));
const mergedFirst = Object.assign({}, classic, v2);

const START = "2026-12-03";
const DAYS = 360;
const PAIRS_PER_DAY = 6;
const BAN_DAYS = 7;
const GAP_CAP = 50;
const MIN_GAP_ELIGIBLE = 60;
const PHOTO_BONUS = 26;
const STALE_WEIGHT = 0.5;
const COUNT_WEIGHT = 0.25;

const PHOTO = new Set(Object.keys(images));
const items = game.INVENTIONS;
const pairKeyOf = (a, b) => [a, b].sort().join("|");

// Every unordered pair used anywhere in First's committed files.
const firstPairs = new Set();
for (const sched of [classic, v2]) {
  for (const date of Object.keys(sched)) {
    for (const [a, b] of sched[date]) firstPairs.add(pairKeyOf(a.name, b.name));
  }
}
// First's item names per date, via the production path.
function firstItemsOn(date) {
  return new Set(game.getDailyPairs(date, mergedFirst).flatMap(([a, b]) => [a.name, b.name]));
}

function minGapOf(item) {
  let m = Infinity;
  for (const o of items) if (o !== item) m = Math.min(m, Math.abs(o.year - item.year));
  return m;
}
const eligible = items.filter(it => minGapOf(it) <= MIN_GAP_ELIGIBLE);

function dateRange(start, count) {
  const out = [];
  const d = new Date(start + "T12:00:00Z");
  for (let i = 0; i < count; i++) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

const segment = {};
const lastUsed = new Map();
const appearanceCount = new Map();
let dupExceptions = 0;
let capExceptions = 0;
const allGaps = [];
let stoppedAt = null;

const dates = dateRange(START, DAYS);

// Candidate pair graph, built once: every unordered eligible pair
// whose gap fits a ladder rung and which First has never used.
// Rung 0 is the quality bar (gap <= 60); higher rungs exist only
// so a day can always complete, and every use is counted.
const LADDER = [60, 80, 120, Infinity];
const candidates = [];
for (let x = 0; x < eligible.length; x++) {
  for (let y = x + 1; y < eligible.length; y++) {
    const a = eligible[x], b = eligible[y];
    if (firstPairs.has(pairKeyOf(a.name, b.name))) continue;
    const gap = Math.abs(a.year - b.year);
    const rung = LADDER.findIndex(cap => gap <= cap);
    candidates.push({ a, b, gap, rung });
  }
}
const ladderUse = LADDER.map(() => 0);

for (let dayIdx = 0; dayIdx < dates.length; dayIdx++) {
  const date = dates[dayIdx];
  const firstToday = firstItemsOn(date);
  const banned = new Set();
  for (const [name, usedDay] of lastUsed) if (dayIdx - usedDay <= BAN_DAYS) banned.add(name);
  const availNames = new Set(
    eligible.filter(it => !banned.has(it.name) && !firstToday.has(it.name)).map(it => it.name));
  const pairScore = (cand) => {
    const photos = (PHOTO.has(cand.a.name) ? 1 : 0) + (PHOTO.has(cand.b.name) ? 1 : 0);
    // Staleness is the SUM of both items' idle days (capped), so a
    // long-neglected item pulls its pair up the order instead of
    // being diluted by a frequently-used partner.
    const stale = Math.min(
      (dayIdx - (lastUsed.has(cand.a.name) ? lastUsed.get(cand.a.name) : -999)) +
      (dayIdx - (lastUsed.has(cand.b.name) ? lastUsed.get(cand.b.name) : -999)), 60);
    const counts = (appearanceCount.get(cand.a.name) || 0) + (appearanceCount.get(cand.b.name) || 0);
    return cand.gap - PHOTO_BONUS * photos - STALE_WEIGHT * stale + COUNT_WEIGHT * counts;
  };
  const pairs = [];
  const inDay = new Set();
  let dayFailed = false;
  for (let rung = 0; rung < LADDER.length && pairs.length < PAIRS_PER_DAY; rung++) {
    const tier = candidates
      .filter(c => c.rung === rung && availNames.has(c.a.name) && availNames.has(c.b.name))
      .map(c => ({ c, score: pairScore(c), key: "" }))
      .sort((p, q) => (p.score - q.score) || (p.c.gap - q.c.gap) ||
        (p.c.a.name < q.c.a.name ? -1 : 1) || (p.c.b.name < q.c.b.name ? -1 : 1));
    for (const { c } of tier) {
      if (pairs.length >= PAIRS_PER_DAY) break;
      if (inDay.has(c.a.name) || inDay.has(c.b.name)) continue;
      ladderUse[rung]++;
      if (c.gap > GAP_CAP) capExceptions++;
      allGaps.push(c.gap);
      const [first, second] = c.a.year <= c.b.year ? [c.a, c.b] : [c.b, c.a];
      pairs.push([{ name: first.name, year: first.year }, { name: second.name, year: second.year }]);
      inDay.add(c.a.name); inDay.add(c.b.name);
      lastUsed.set(c.a.name, dayIdx); lastUsed.set(c.b.name, dayIdx);
      appearanceCount.set(c.a.name, (appearanceCount.get(c.a.name) || 0) + 1);
      appearanceCount.set(c.b.name, (appearanceCount.get(c.b.name) || 0) + 1);
    }
  }
  // Last resort (counted, never silent): a pair First already used,
  // if the day still cannot complete from the graph.
  if (pairs.length < PAIRS_PER_DAY) {
    const rest = eligible.filter(it => availNames.has(it.name) && !inDay.has(it.name));
    for (let x = 0; x < rest.length && pairs.length < PAIRS_PER_DAY; x++) {
      for (let y = x + 1; y < rest.length && pairs.length < PAIRS_PER_DAY; y++) {
        const a = rest[x], b = rest[y];
        if (inDay.has(a.name) || inDay.has(b.name)) continue;
        dupExceptions++;
        const gap = Math.abs(a.year - b.year);
        allGaps.push(gap);
        const [first, second] = a.year <= b.year ? [a, b] : [b, a];
        pairs.push([{ name: first.name, year: first.year }, { name: second.name, year: second.year }]);
        inDay.add(a.name); inDay.add(b.name);
        lastUsed.set(a.name, dayIdx); lastUsed.set(b.name, dayIdx);
        appearanceCount.set(a.name, (appearanceCount.get(a.name) || 0) + 1);
        appearanceCount.set(b.name, (appearanceCount.get(b.name) || 0) + 1);
      }
    }
  }
  if (pairs.length < PAIRS_PER_DAY) { stoppedAt = date; break; }
  segment[date] = pairs;
}

// --- Achieved statistics (independently re-verified) ---
const segDates = Object.keys(segment).sort();
let disjointOk = 0;
for (const d of segDates) {
  const firstSet = firstItemsOn(d);
  const mine = segment[d].flatMap(([a, b]) => [a.name, b.name]);
  if (mine.every(n => !firstSet.has(n))) disjointOk++;
}
const appearances = new Map();
for (const d of segDates) for (const pair of segment[d]) for (const it of pair) {
  if (!appearances.has(it.name)) appearances.set(it.name, []);
  appearances.get(it.name).push(d);
}
let minReturn = Infinity;
for (const list of appearances.values()) for (let i = 1; i < list.length; i++) {
  const ret = (new Date(list[i]) - new Date(list[i - 1])) / 86400000;
  if (ret < minReturn) minReturn = ret;
}
let dupRecheck = 0;
for (const d of segDates) for (const [a, b] of segment[d]) if (firstPairs.has(pairKeyOf(a.name, b.name))) dupRecheck++;
const sorted = [...allGaps].sort((a, b) => a - b);
const gaps30 = segDates.slice(0, 30).flatMap(d => segment[d].map(([a, b]) => Math.abs(a.year - b.year))).sort((a, b) => a - b);
let photo30 = 0, slots30 = 0, photoAll = 0, slotsAll = 0;
for (const d of segDates.slice(0, 30)) for (const pair of segment[d]) for (const it of pair) { slots30++; if (PHOTO.has(it.name)) photo30++; }
for (const d of segDates) for (const pair of segment[d]) for (const it of pair) { slotsAll++; if (PHOTO.has(it.name)) photoAll++; }

const stats = {
  days: segDates.length,
  range: segDates.length ? `${segDates[0]}..${segDates[segDates.length - 1]}` : "(none)",
  stoppedEarlyAt: stoppedAt,
  gapMedian: sorted[Math.floor(sorted.length / 2)], gapMax: sorted[sorted.length - 1],
  gapP90: sorted[Math.floor(sorted.length * 0.9)], capExceptions,
  first30: { median: gaps30[Math.floor(gaps30.length / 2)], max: gaps30[gaps30.length - 1], photoCoverage: `${photo30}/${slots30} (${Math.round(100 * photo30 / slots30)}%)` },
  photoCoverageSegment: `${photoAll}/${slotsAll} (${Math.round(100 * photoAll / slotsAll)}%)`,
  minReturnGapDays: minReturn,
  disjointDays: `${disjointOk}/${segDates.length}`,
  ladderUse: ladderUse.join("/"),
  firstPairDupExceptions: dupExceptions, dupRecheck,
  appearancesMin: Math.min(...[...appearances.values()].map(v => v.length)),
  appearancesMax: Math.max(...[...appearances.values()].map(v => v.length)),
};
console.log(JSON.stringify(stats, null, 1));

if (process.argv.includes("--write")) {
  const text = JSON.stringify(segment, null, 1) + "\n";
  fs.writeFileSync(path.join(ROOT, "puzzles-last.json"), text);
  console.log("wrote puzzles-last.json", text.length, "bytes");
}
