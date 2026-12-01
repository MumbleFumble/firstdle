#!/usr/bin/env node
// Firstdle dataset + frozen-schedule validator (inc-025, v2.2 step 1).
//
// Host-side tooling only — this file is never loaded by the game.
// Language choice: Node.js, because the repo is plain JavaScript with
// no build step; the validator can require() the game's own script.js
// and check the real INVENTIONS / THEMES data and the real
// difficultyBand() rule instead of re-implementing them.
//
// Library use:  const { validateDataset } = require("./validate_dataset");
//               validateDataset({ items, themes, schedule })
//               -> [{ id, label, pass, detail }]  (themes = { id: [names] })
// CLI use:      node scripts/validate_dataset.js
//               validates the repo's script.js + puzzles.json, prints
//               one PASS/FAIL line per check, exits 1 if any check fails
//               (with the failing check ids named).

"use strict";

const { difficultyBand } = require("../script.js");
const { licenceAllowed, MAX_BYTES, MAX_TOTAL_BYTES } = require("./fetch_images.js");

const BANDS = ["easy", "standard", "hard"];

function validateDataset({ items, themes, schedule, images, lastSeg }) {
  const checks = [];
  const add = (id, label, pass, detail) => checks.push({ id, label, pass: !!pass, detail });

  // 1. Every entry carries the four fields, to the dataset's own
  //    standards (source >= 10 chars, yearNote >= 20 chars — the same
  //    minima tests.html asserts).
  const badFields = items.filter((i) =>
    !i || typeof i.name !== "string" || i.name.trim() === "" ||
    !Number.isInteger(i.year) ||
    typeof i.source !== "string" || i.source.trim().length < 10 ||
    typeof i.yearNote !== "string" || i.yearNote.trim().length < 20);
  add("fields", "Every dataset entry has name / integer year / source (>=10 chars) / yearNote (>=20 chars)",
    badFields.length === 0,
    badFields.length === 0 ? `${items.length} entries complete` : `incomplete entries: ${badFields.map((i) => (i && i.name) || "(unnamed)").join(", ")}`);

  // 2/3. Years and names unique (distinct years are what make every
  // pair answerable; duplicate names would break theme resolution).
  const years = items.map((i) => i.year);
  const dupYears = years.filter((y, idx) => years.indexOf(y) !== idx);
  add("unique-years", "All dataset years are unique",
    dupYears.length === 0,
    dupYears.length === 0 ? `${years.length} unique years` : `duplicate years: ${[...new Set(dupYears)].join(", ")}`);
  const names = items.map((i) => i.name);
  const dupNames = names.filter((n, idx) => names.indexOf(n) !== idx);
  add("unique-names", "All dataset names are unique",
    dupNames.length === 0,
    dupNames.length === 0 ? `${names.length} unique names` : `duplicate names: ${[...new Set(dupNames)].join(", ")}`);

  // 4. Sorted ascending by year — the order the dataset is maintained
  //    in and the generation code expects.
  let sorted = true;
  for (let i = 1; i < items.length; i++) if (!(items[i - 1].year < items[i].year)) sorted = false;
  add("sorted", "Dataset entries are sorted strictly ascending by year",
    sorted, sorted ? `ascending ${items[0].year} .. ${items[items.length - 1].year}` : "order violation found");

  // 5. Every theme name exists in the dataset.
  const nameSet = new Set(names);
  const missingThemeNames = [];
  for (const [themeId, list] of Object.entries(themes || {})) {
    for (const n of list) if (!nameSet.has(n)) missingThemeNames.push(`${themeId}: ${n}`);
  }
  add("theme-names", "Every theme name exists in the dataset",
    missingThemeNames.length === 0,
    missingThemeNames.length === 0
      ? `${Object.values(themes || {}).reduce((a, l) => a + l.length, 0)} theme memberships resolve`
      : `unresolved: ${missingThemeNames.join("; ")}`);

  // 6. Every theme x band cell has at least one possible pair (a theme
  //    with an empty cell would force band relaxation on every draw).
  const byName = new Map(items.map((i) => [i.name, i]));
  const emptyCells = [];
  const cellCounts = {};
  for (const [themeId, list] of Object.entries(themes || {})) {
    const pool = list.map((n) => byName.get(n)).filter(Boolean);
    cellCounts[themeId] = {};
    for (const band of BANDS) {
      let count = 0;
      for (let a = 0; a < pool.length; a++)
        for (let b = a + 1; b < pool.length; b++)
          if (difficultyBand(pool[a], pool[b]) === band) count++;
      cellCounts[themeId][band] = count;
      if (count === 0) emptyCells.push(`${themeId}/${band}`);
    }
  }
  add("theme-band-cells", "Every theme x band cell has at least one possible pair",
    emptyCells.length === 0,
    emptyCells.length === 0
      ? Object.entries(cellCounts).map(([t, c]) => `${t} E${c.easy}/S${c.standard}/H${c.hard}`).join("; ")
      : `empty cells: ${emptyCells.join(", ")}`);

  // 7. Every schedule entry resolves to a dataset item whose year
  //    matches the frozen pair's year.
  const badScheduleEntries = [];
  let schedulePairCount = 0;
  for (const [date, pairs] of Object.entries(schedule || {})) {
    for (const pair of pairs) {
      for (const entry of pair) {
        schedulePairCount++;
        const item = byName.get(entry.name);
        if (!item) badScheduleEntries.push(`${date}: unknown item "${entry.name}"`);
        else if (item.year !== entry.year) badScheduleEntries.push(`${date}: "${entry.name}" frozen year ${entry.year} != dataset year ${item.year}`);
      }
    }
  }
  add("schedule-entries", "Every puzzles.json entry resolves to a dataset item with a matching year",
    badScheduleEntries.length === 0,
    badScheduleEntries.length === 0 ? `${schedulePairCount} frozen item slots resolve` : badScheduleEntries.slice(0, 5).join("; "));

  // 8. Schedule dates contiguous from the first date, no gaps/dupes.
  const dates = Object.keys(schedule || {}).sort();
  let contiguous = dates.length > 0;
  let gapDetail = "";
  if (contiguous) {
    const startMs = Date.parse(dates[0] + "T00:00:00Z");
    for (let i = 0; i < dates.length; i++) {
      const expected = new Date(startMs + i * 86400000).toISOString().slice(0, 10);
      if (dates[i] !== expected) { contiguous = false; gapDetail = `expected ${expected}, found ${dates[i]}`; break; }
    }
  }
  add("schedule-contiguity", "Schedule dates are contiguous from launch with no gaps or duplicates",
    contiguous,
    contiguous ? `${dates.length} dates, ${dates[0]} .. ${dates[dates.length - 1]}` : `gap: ${gapDetail}`);

  // 9-12. Exhibit images (inc-038): the images.json sidecar. The CLI
  // passes images = { itemName: {file, credit, licence, source,
  // bytes} } with bytes null when the file is missing; library
  // callers that omit `images` skip these checks entirely.
  if (images) {
    const entries = Object.entries(images);
    const unknownKeys = entries.filter(([name]) => !nameSet.has(name)).map(([name]) => name);
    add("images-keys", "Every images.json key is a dataset item name",
      unknownKeys.length === 0,
      unknownKeys.length === 0 ? `${entries.length} sidecar entries keyed by item name` : `unknown items: ${unknownKeys.join(", ")}`);

    const badEntries = entries.filter(([, e]) =>
      !e || typeof e.file !== "string" || !/^img\/[\w.-]+\.webp$/.test(e.file) ||
      typeof e.credit !== "string" || e.credit.trim() === "" ||
      typeof e.source !== "string" || e.source.trim() === "" ||
      typeof e.licence !== "string" || e.licence.trim() === "" ||
      e.bytes === null || e.bytes === undefined);
    add("images-entries", "Every images.json entry has file (an existing img/*.webp) / credit / licence / source",
      badEntries.length === 0,
      badEntries.length === 0 ? `${entries.length} entries complete with files on disk` : `incomplete or fileless entries: ${badEntries.map(([n]) => n).join(", ")}`);

    const badLicences = entries.filter(([, e]) => !e || !licenceAllowed(e.licence)).map(([n, e]) => `${n} (${e && e.licence})`);
    add("images-licences", "Every image licence is in the allowlist (CC0 / public domain / CC BY / CC BY-SA)",
      badLicences.length === 0,
      badLicences.length === 0 ? `${entries.length} licences allowed` : `refused: ${badLicences.join(", ")}`);

    const sizes = entries.map(([, e]) => (e && typeof e.bytes === "number" ? e.bytes : 0));
    const totalBytes = sizes.reduce((a, b) => a + b, 0);
    const largest = sizes.length ? Math.max(...sizes) : 0;
    add("images-size", `Every image is <= ${MAX_BYTES} B and the img/ total is <= ${MAX_TOTAL_BYTES} B`,
      largest <= MAX_BYTES && totalBytes <= MAX_TOTAL_BYTES,
      `${entries.length} images, largest ${largest} B, total ${totalBytes} B`);
  }

  // 13-17. Last-mode segment (inc-042): puzzles-last.json. The CLI
  // passes lastSeg = { segment, firstItems, sha256 } where
  // firstItems maps each segment date to First's item names that
  // day (production path over the merged First schedules);
  // library callers that omit it skip these checks entirely.
  if (lastSeg) {
    const { segment, firstItems, sha256 } = lastSeg;
    const segDates = Object.keys(segment).sort();
    let contiguous = segDates.length === 360 && segDates[0] === "2026-12-03" && segDates[segDates.length - 1] === "2027-11-27";
    for (let i = 1; i < segDates.length && contiguous; i++) {
      if ((new Date(segDates[i] + "T12:00:00Z") - new Date(segDates[i - 1] + "T12:00:00Z")) / 86400000 !== 1) contiguous = false;
    }
    add("last-range", "puzzles-last.json covers 360 contiguous days from 2026-12-03",
      contiguous, `${segDates.length} dates (${segDates[0]} .. ${segDates[segDates.length - 1]})`);
    const byName = new Map(items.map(i => [i.name, i]));
    let shapeBad = 0;
    const gaps = [];
    const lastSeen = new Map();
    let minReturn = Infinity, disjointBad = 0;
    for (const d of segDates) {
      const pairs = segment[d];
      const names = pairs.flatMap(([a, b]) => [a.name, b.name]);
      let ok = pairs.length === 6 && new Set(names).size === 12;
      for (const [a, b] of pairs) {
        const ia = byName.get(a.name), ib = byName.get(b.name);
        if (!ia || !ib || ia.year !== a.year || ib.year !== b.year || a.year === b.year) ok = false;
        gaps.push(Math.abs(a.year - b.year));
      }
      if (!ok) shapeBad++;
      const firstSet = new Set(firstItems[d] || []);
      if (names.some(n => firstSet.has(n))) disjointBad++;
      for (const n of names) {
        if (lastSeen.has(n)) {
          const ret = (new Date(d + "T12:00:00Z") - new Date(lastSeen.get(n) + "T12:00:00Z")) / 86400000;
          if (ret < minReturn) minReturn = ret;
        }
        lastSeen.set(n, d);
      }
    }
    add("last-shape", "Every Last day: 6 pairs, 12 distinct items, years match the dataset, no equal-year pair",
      shapeBad === 0, `${segDates.length - shapeBad}/${segDates.length} days well-formed`);
    gaps.sort((a, b) => a - b);
    const med = gaps[Math.floor(gaps.length / 2)], max = gaps[gaps.length - 1];
    add("last-gaps", "Last pair gaps stay close (median <= 10 years, max <= 60)",
      med <= 10 && max <= 60, `${gaps.length} pairs: median ${med}, max ${max}`);
    add("last-freshness", "No Last item reappears within 7 days of its last appearance in the segment",
      minReturn >= 8, `minimum return gap ${minReturn} days`);
    add("last-disjoint", "Last's items are disjoint from First's items on every date",
      disjointBad === 0, `${segDates.length - disjointBad}/${segDates.length} dates disjoint`);
    add("last-pin", "puzzles-last.json matches its recorded sha256 pin",
      sha256 === "d9cfdd56b3bab51ab46795503fec086cc4d378ca83a1bc0cac7cf7681d4744e6",
      `sha256 ${sha256}`);
  }

  return checks;
}

function formatChecks(checks) {
  return checks.map((c) => `${c.pass ? "PASS" : "FAIL"}  ${c.id} — ${c.label}\n      ${c.detail}`);
}

if (require.main === module) {
  const fs = require("fs");
  const path = require("path");
  const game = require("../script.js");
  const schedule = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "puzzles.json"), "utf8"));
  const themeLists = Object.fromEntries(Object.entries(game.THEMES).map(([id, t]) => [id, t.items]));
  const root = path.join(__dirname, "..");
  const sidecar = JSON.parse(fs.readFileSync(path.join(root, "images.json"), "utf8"));
  const images = Object.fromEntries(Object.entries(sidecar).map(([name, e]) => {
    let bytes = null;
    try { bytes = fs.statSync(path.join(root, e.file)).size; } catch (_) { bytes = null; }
    return [name, { ...e, bytes }];
  }));
  const crypto = require("crypto");
  const lastText = fs.readFileSync(path.join(root, "puzzles-last.json"), "utf8");
  const lastSegment = JSON.parse(lastText);
  const v2Schedule = JSON.parse(fs.readFileSync(path.join(root, "puzzles-v2.json"), "utf8"));
  const mergedFirst = Object.assign({}, schedule, v2Schedule);
  const firstItems = {};
  for (const d of Object.keys(lastSegment)) {
    firstItems[d] = game.getDailyPairs(d, mergedFirst).flatMap(([a, b]) => [a.name, b.name]);
  }
  const lastSeg = {
    segment: lastSegment, firstItems,
    sha256: crypto.createHash("sha256").update(lastText, "utf8").digest("hex"),
  };
  const checks = validateDataset({ items: game.INVENTIONS, themes: themeLists, schedule, images, lastSeg });
  for (const line of formatChecks(checks)) console.log(line);
  const failed = checks.filter((c) => !c.pass);
  if (failed.length > 0) {
    console.log(`VALIDATION FAILED: ${failed.map((c) => c.id).join(", ")}`);
    process.exit(1);
  }
  console.log(`VALIDATION PASSED: ${checks.length}/${checks.length} checks`);
}

module.exports = { validateDataset, formatChecks };
