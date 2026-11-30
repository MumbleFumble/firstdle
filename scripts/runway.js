#!/usr/bin/env node
// Firstdle schedule runway calculator (inc-025, v2.2 step 1).
//
// Host-side tooling only — never loaded by the game, writes no files.
// Usage: node scripts/runway.js [YYYY-MM-DD]   (default: today, local)
//
// Reports, from the given date forward:
//  - how many frozen-schedule days remain defined in puzzles.json
//    (the Daily runway), and the frozen range's end date;
//  - the Free Play / Practice generation runway proxy: the pair-pool
//    sizes per difficulty band over the whole dataset, and per theme
//    x band (pools are what generation draws from; they do not shrink
//    as days pass, so they are reported as standing capacities).
//
// The computation is exported (computeRunway / loadSchedule /
// todayLocalString) so the enforcement test (scripts/test_runway.js,
// inc-032) runs THIS code rather than a second implementation that
// could drift from the report. CLI behaviour and output are unchanged.

"use strict";

const fs = require("fs");
const path = require("path");
const game = require("../script.js");

function todayLocalString() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function loadSchedule() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, "..", "puzzles.json"), "utf8"));
}

// The Daily runway from fromDate: how many frozen-schedule days are
// defined on/after it, and where the frozen range ends.
function computeRunway(schedule, fromDate) {
  const dates = Object.keys(schedule).sort();
  const remaining = dates.filter((d) => d >= fromDate);
  return {
    rangeStart: dates[0],
    rangeEnd: dates[dates.length - 1],
    totalDays: dates.length,
    fromDate,
    remainingDays: remaining.length,
    runwayEnd: remaining.length > 0 ? remaining[remaining.length - 1] : null,
  };
}

function bandPoolCounts(pool) {
  const counts = { easy: 0, standard: 0, hard: 0 };
  for (let a = 0; a < pool.length; a++)
    for (let b = a + 1; b < pool.length; b++)
      counts[game.difficultyBand(pool[a], pool[b])]++;
  return counts;
}

function main() {
  const fromDate = process.argv[2] || todayLocalString();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
    console.error(`runway: bad date "${fromDate}" (want YYYY-MM-DD)`);
    process.exit(2);
  }

  const schedule = loadSchedule();
  const r = computeRunway(schedule, fromDate);

  console.log(`Firstdle runway report — from ${fromDate}`);
  console.log("");
  console.log("Daily (frozen schedule):");
  console.log(`  Frozen range: ${r.rangeStart} .. ${r.rangeEnd} (${r.totalDays} days)`);
  console.log(`  Defined days from ${fromDate} forward: ${r.remainingDays}`);
  if (r.remainingDays > 0) {
    console.log(`  Runway ends: ${r.runwayEnd} (after that date the seeded fallback serves Daily, deterministically)`);
  } else {
    console.log(`  ${fromDate} is past the frozen range — Daily is served by the seeded fallback`);
  }
  console.log("");
  console.log(`Free Play / Practice generation pools (dataset: ${game.INVENTIONS.length} items):`);
  const all = bandPoolCounts(game.INVENTIONS);
  console.log(`  All themes: easy ${all.easy}, standard ${all.standard}, hard ${all.hard} pairs`);
  for (const [themeId, theme] of Object.entries(game.THEMES)) {
    const pool = game.themeItems(themeId);
    const c = bandPoolCounts(pool);
    console.log(`  ${theme.label} (${pool.length} items): easy ${c.easy}, standard ${c.standard}, hard ${c.hard} pairs`);
  }
}

if (require.main === module) main();

module.exports = { todayLocalString, loadSchedule, computeRunway, bandPoolCounts };
