#!/usr/bin/env node
// Host test harness for scripts/validate_dataset.js (inc-025).
//
// The validator is only evidence if it can fail: this harness runs it
// over the real dataset/schedule (all checks must PASS) and over
// deliberately corrupted in-memory fixtures — one per major check
// class — each of which must FAIL with the named check among the
// failures. No files are written; fixtures are deep copies mutated in
// memory. Exits non-zero if any expectation is unmet.
// Run: node scripts/test_validate.js

"use strict";

const fs = require("fs");
const path = require("path");
const game = require("../script.js");
const { validateDataset } = require("./validate_dataset");

const realSchedule = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "puzzles.json"), "utf8"));
const realThemes = Object.fromEntries(Object.entries(game.THEMES).map(([id, t]) => [id, t.items]));
const clone = (x) => JSON.parse(JSON.stringify(x));

let failures = 0;
function expect(label, condition, detail) {
  console.log(`${condition ? "PASS" : "FAIL"}  ${label}${detail ? " — " + detail : ""}`);
  if (!condition) failures++;
}
function failingIds(checks) {
  return checks.filter((c) => !c.pass).map((c) => c.id);
}
function runCase(label, mutate, expectedFailId) {
  const items = clone(game.INVENTIONS);
  const themes = clone(realThemes);
  const schedule = clone(realSchedule);
  mutate({ items, themes, schedule });
  const checks = validateDataset({ items, themes, schedule });
  const ids = failingIds(checks);
  expect(`negative control: ${label}`,
    expectedFailId ? ids.includes(expectedFailId) : ids.length > 0,
    `failing checks: ${ids.join(", ") || "(none)"}${expectedFailId ? ` — expected "${expectedFailId}" among them` : ""}`);
  return checks;
}

// Baseline: the real tree validates clean.
const realChecks = validateDataset({ items: game.INVENTIONS, themes: realThemes, schedule: realSchedule });
expect("real dataset + schedule: all checks pass",
  realChecks.every((c) => c.pass),
  `${realChecks.filter((c) => c.pass).length}/${realChecks.length} checks pass`);

// Negative controls — one per major check class.
runCase("duplicate year", ({ items }) => { items[10].year = items[9].year; }, "unique-years");
runCase("missing yearNote field", ({ items }) => { delete items[3].yearNote; }, "fields");
runCase("theme name not in dataset", ({ themes }) => { themes.computing.push("No Such Invention"); }, "theme-names");
runCase("schedule gap (one date deleted)", ({ schedule }) => { delete schedule["2026-12-25"]; }, "schedule-contiguity");
runCase("schedule entry names an unknown item", ({ schedule }) => { schedule["2026-11-21"][0][0].name = "No Such Item"; }, "schedule-entries");
runCase("schedule entry year disagrees with dataset", ({ schedule }) => { schedule["2026-11-21"][0][0].year += 1; }, "schedule-entries");
runCase("unsorted dataset (two entries swapped)", ({ items }) => { const t = items[20]; items[20] = items[21]; items[21] = t; }, "sorted");

if (failures > 0) {
  console.log(`TEST_VALIDATE FAILED: ${failures} expectation(s) unmet`);
  process.exit(1);
}
console.log("TEST_VALIDATE PASSED: validator passes the real tree and fails every corrupted fixture with the named check");
