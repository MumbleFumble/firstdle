#!/usr/bin/env node
// generate_daily_v2.js — host-only generator for the harder daily
// segment (inc-041). Writes puzzles-v2.json: 6 close pairs per day
// for 2026-12-02..2027-11-26, all 12 items in a day distinct, no
// item reappearing within 7 days of its last appearance (the ban
// window is seeded from the classic schedule's final week, so the
// rule holds across the seam), pairs chosen greedily for the
// smallest year gap with a photograph bonus.
//
// Selection: greedy pair choice scored on gap (small wins), a
// photograph bonus, staleness, and a per-appearance fairness
// penalty — with a most-constrained-first rescue so sparse-pocket
// items are paired before their only close partners are taken.
//
// Eligibility: an item enters the segment only if the bank holds a
// genuinely close partner for it (minimum possible gap <= 60
// years). Five ancient outliers fail that test — Paper (105),
// Gunpowder (1044), Magnetic Compass (1190), Eyeglasses (1286),
// Printing Press (1440) — their closest possible pairings are
// 96..939 years, pure giveaways, so they sit this segment out
// (they remain in the dataset, Free Play/Practice and the classic
// segment). Everything else has a partner within 40 years.
//
// Determinism: the selection is a pure greedy with total-order
// tie-breaking — no randomness anywhere. Re-running reproduces the
// file byte for byte.
//
// Usage: node scripts/generate_daily_v2.js [--write]
// Without --write it prints the achieved statistics only.
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const game = require(path.join(ROOT, "script.js"));
const images = JSON.parse(fs.readFileSync(path.join(ROOT, "images.json"), "utf8"));
const classic = JSON.parse(fs.readFileSync(path.join(ROOT, "puzzles.json"), "utf8"));

const START = "2026-12-02";
const END = "2027-11-26";
const PAIRS_PER_DAY = 6;
const BAN_DAYS = 7;          // no reappearance within 7 days
const GAP_CAP = 50;          // preferred maximum pair gap
const MIN_GAP_ELIGIBLE = 60; // bank must hold a partner this close
const PHOTO_BONUS = 26;
const STALE_WEIGHT = 0.5;    // score credit per day since last use (capped)
const COUNT_WEIGHT = 0.25;    // score penalty per prior appearance this segment

const PHOTO = new Set(Object.keys(images));
const items = game.INVENTIONS;

function minGapOf(item) {
  let m = Infinity;
  for (const o of items) if (o !== item) m = Math.min(m, Math.abs(o.year - item.year));
  return m;
}
const eligible = items.filter(it => minGapOf(it) <= MIN_GAP_ELIGIBLE);
const retired = items.filter(it => minGapOf(it) > MIN_GAP_ELIGIBLE);

function dateRange(start, end) {
  const out = [];
  const d = new Date(start + "T12:00:00Z");
  const last = new Date(end + "T12:00:00Z");
  while (d <= last) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}
function shiftDate(dateStr, delta) {
  const d = new Date(dateStr + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

// Seed the rotation state from the classic schedule's last
// BAN_DAYS days so freshness holds across the seam.
const lastUsed = new Map(); // name -> day index (segment day 0 = START; negative = classic days before)
{
  const seam = [];
  for (let k = BAN_DAYS; k >= 1; k--) seam.push(shiftDate(START, -k));
  seam.forEach((date, i) => {
    for (const pair of classic[date] || []) for (const it of pair) lastUsed.set(it.name, i - BAN_DAYS);
  });
}

const segment = {};
const appearanceCount = new Map(); // name -> appearances so far (live fairness pressure)
let capExceptions = 0;
let totalPairs = 0, gapSum = 0;
const allGaps = [];

const dates = dateRange(START, END);
dates.forEach((date, dayIdx) => {
  const banned = new Set();
  for (const [name, usedDay] of lastUsed) if (dayIdx - usedDay <= BAN_DAYS) banned.add(name);
  const pool = eligible.filter(it => !banned.has(it.name));
  const pairs = [];
  const inDay = new Set();
  for (let p = 0; p < PAIRS_PER_DAY; p++) {
    const avail = pool.filter(it => !inDay.has(it.name));
    // Most-constrained-first: an available item whose best remaining
    // partner is far away gets paired NOW, before that partner is
    // taken — otherwise sparse-pocket items strand at huge gaps.
    let best = null;
    const pairScore = (a, b) => {
      const gap = Math.abs(a.year - b.year);
      const photos = (PHOTO.has(a.name) ? 1 : 0) + (PHOTO.has(b.name) ? 1 : 0);
      const stale = Math.min(
        dayIdx - (lastUsed.has(a.name) ? lastUsed.get(a.name) : -999),
        dayIdx - (lastUsed.has(b.name) ? lastUsed.get(b.name) : -999), 30);
      const counts = (appearanceCount.get(a.name) || 0) + (appearanceCount.get(b.name) || 0);
      return { gap, score: gap - PHOTO_BONUS * photos - STALE_WEIGHT * stale + COUNT_WEIGHT * counts };
    };
    let atRisk = null; // { item, partner, gap } for the item with the worst best-option
    for (const it of avail) {
      let bestGap = Infinity, bestPartner = null, bestPairScore = Infinity;
      for (const o of avail) {
        if (o === it) continue;
        const ps = pairScore(it, o);
        if (ps.gap < bestGap || (ps.gap === bestGap && ps.score < bestPairScore)) { bestGap = ps.gap; bestPartner = o; bestPairScore = ps.score; }
      }
      if (bestPartner && (!atRisk || bestGap > atRisk.gap)) atRisk = { item: it, partner: bestPartner, gap: bestGap };
    }
    if (atRisk && atRisk.gap > 25) {
      best = { a: atRisk.item, b: atRisk.partner, gap: atRisk.gap };
    } else {
      for (let x = 0; x < avail.length; x++) {
        for (let y = x + 1; y < avail.length; y++) {
          const a = avail[x], b = avail[y];
          const ps = pairScore(a, b);
          const key = [ps.score, ps.gap, a.name, b.name].join("|");
          if (!best || key < best.key) best = { a, b, gap: ps.gap, key };
        }
      }
    }
    if (!best) throw new Error(`day ${date}: pool exhausted at pair ${p}`);
    if (best.gap > GAP_CAP) capExceptions++;
    totalPairs++; gapSum += best.gap; allGaps.push(best.gap);
    const [first, second] = best.a.year <= best.b.year ? [best.a, best.b] : [best.b, best.a];
    pairs.push([{ name: first.name, year: first.year }, { name: second.name, year: second.year }]);
    inDay.add(best.a.name); inDay.add(best.b.name);
    lastUsed.set(best.a.name, dayIdx); lastUsed.set(best.b.name, dayIdx);
    appearanceCount.set(best.a.name, (appearanceCount.get(best.a.name) || 0) + 1);
    appearanceCount.set(best.b.name, (appearanceCount.get(best.b.name) || 0) + 1);
  }
  segment[date] = pairs;
});

// --- Achieved statistics ---
allGaps.sort((a, b) => a - b);
const median = allGaps[Math.floor(allGaps.length / 2)];
const appearances = new Map();
for (const date of dates) for (const pair of segment[date]) for (const it of pair) {
  if (!appearances.has(it.name)) appearances.set(it.name, []);
  appearances.get(it.name).push(date);
}
let minReturnGap = Infinity;
for (const list of appearances.values()) for (let i = 1; i < list.length; i++) {
  const d = (new Date(list[i]) - new Date(list[i - 1])) / 86400000;
  if (d < minReturnGap) minReturnGap = d;
}
const first30 = dates.slice(0, 30);
let slots30 = 0, photo30 = 0;
for (const date of first30) for (const pair of segment[date]) for (const it of pair) { slots30++; if (PHOTO.has(it.name)) photo30++; }
let slotsAll = 0, photoAll = 0;
for (const date of dates) for (const pair of segment[date]) for (const it of pair) { slotsAll++; if (PHOTO.has(it.name)) photoAll++; }
const gaps30 = first30.flatMap(d => segment[d].map(([a, b]) => Math.abs(a.year - b.year))).sort((a, b) => a - b);

const stats = {
  days: dates.length, range: `${START}..${END}`,
  eligible: eligible.length, retired: retired.map(r => `${r.name} (${r.year})`),
  pairs: totalPairs, gapMedian: median, gapMean: +(gapSum / totalPairs).toFixed(1), gapMax: allGaps[allGaps.length - 1],
  gapP90: allGaps[Math.floor(allGaps.length * 0.9)], capExceptions,
  next30: { median: gaps30[Math.floor(gaps30.length / 2)], max: gaps30[gaps30.length - 1], photoCoverage: `${photo30}/${slots30} items (${Math.round(100 * photo30 / slots30)}%)` },
  photoCoverageSegment: `${photoAll}/${slotsAll} items (${Math.round(100 * photoAll / slotsAll)}%)`,
  minReturnGapDays: minReturnGap,
  appearancesMin: Math.min(...[...appearances.values()].map(v => v.length)),
  appearancesMax: Math.max(...[...appearances.values()].map(v => v.length)),
};
console.log(JSON.stringify(stats, null, 1));

if (process.argv.includes("--write")) {
  // Same on-disk shape as puzzles.json (1-space indent, trailing newline).
  const text = JSON.stringify(segment, null, 1) + "\n";
  fs.writeFileSync(path.join(ROOT, "puzzles-v2.json"), text);
  console.log("wrote puzzles-v2.json", text.length, "bytes");
}
