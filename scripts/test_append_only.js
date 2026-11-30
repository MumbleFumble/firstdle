"use strict";
/*
 * test_append_only.js — host-only append-only guard for the frozen
 * Daily schedule (inc-033).
 *
 * Why: until now "puzzles.json unchanged" was proven by a whole-file
 * sha256 — a check the year-2 extension MUST break, because appending
 * dates changes the file. What must never change is the frozen
 * PREFIX: every existing date, its exact pairs, in its exact order.
 * This guard enforces exactly that, so the extension step is judged
 * by "prefix intact" instead of "file identical".
 *
 * Mechanism: a committed checksum manifest, scripts/frozen_prefix.json,
 * holding — for each of the 371 frozen dates, in order — the SHA-256
 * of that date's canonical serialisation (JSON.stringify of its pairs
 * array, order-sensitive). The manifest contains NO schedule data
 * (hashes only); the game can never load it. Detection:
 *  - a changed pair, or pairs reordered within a date -> that date's
 *    hash mismatches (content-changed);
 *  - a removed date -> it is absent from the schedule (date-missing);
 *  - dates swapped/reordered -> the schedule's key sequence diverges
 *    from the manifest's ordered date list (date-order);
 *  - dates appended strictly after the frozen end are allowed and
 *    counted; anything inserted at or before the end breaks the
 *    prefix sequence and fails.
 *
 * Usage:
 *   node scripts/test_append_only.js            (full test suite)
 *   node scripts/test_append_only.js --check [file]
 *        (the guard itself on a schedule file; exit 0 = prefix intact)
 *   node scripts/test_append_only.js --write-manifest
 *        (regenerate scripts/frozen_prefix.json from puzzles.json —
 *         only ever run deliberately at a freeze point, never by the
 *         extension step: the extension must PASS against the
 *         committed manifest, not rewrite it)
 * Host-only tooling: never loaded by the game.
 */
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const MANIFEST_PATH = path.join(__dirname, "frozen_prefix.json");
const SCHEDULE_PATH = path.join(ROOT, "puzzles.json");

const hashEntry = (entry) =>
  crypto.createHash("sha256").update(JSON.stringify(entry), "utf8").digest("hex");

function buildManifest(schedule) {
  const dates = Object.keys(schedule);
  return {
    artifact: "firstdle frozen-prefix manifest (inc-033) — per-date SHA-256 of canonical entry serialisation; hashes only, not schedule data",
    rangeStart: dates[0],
    rangeEnd: dates[dates.length - 1],
    dateCount: dates.length,
    dates: dates.map((d) => ({ d, h: hashEntry(schedule[d]) })),
  };
}

// The guard. Returns { pass, failures: [strings], prefixVerified, appended }.
function checkSchedule(schedule, manifest) {
  const failures = [];
  const keys = Object.keys(schedule);
  const keySet = new Set(keys);
  // 1. Missing dates (set membership).
  for (const { d } of manifest.dates) {
    if (!keySet.has(d)) failures.push(`date-missing: ${d} is in the frozen prefix but absent from the schedule`);
  }
  // 2. Order: the first dateCount keys must be exactly the manifest sequence.
  let orderOk = keys.length >= manifest.dateCount;
  if (orderOk) {
    for (let i = 0; i < manifest.dateCount; i++) {
      if (keys[i] !== manifest.dates[i].d) {
        failures.push(`date-order: position ${i} holds ${keys[i]}, the frozen prefix has ${manifest.dates[i].d} there`);
        orderOk = false;
        break;
      }
    }
  } else if (failures.length === 0) {
    failures.push(`date-order: schedule has ${keys.length} dates, fewer than the ${manifest.dateCount} in the frozen prefix`);
  }
  // 3. Content: per-date hashes (only where the date is present).
  let prefixVerified = 0;
  for (const { d, h } of manifest.dates) {
    if (!keySet.has(d)) continue;
    if (hashEntry(schedule[d]) !== h) {
      failures.push(`content-changed: ${d}'s entry differs from the frozen prefix (pair changed or pairs reordered)`);
    } else {
      prefixVerified++;
    }
  }
  // 4. Appended dates: anything beyond the prefix must lie strictly
  //    after the frozen end, in ascending order.
  const appended = keys.slice(manifest.dateCount);
  for (let i = 0; i < appended.length; i++) {
    if (appended[i] <= manifest.rangeEnd) {
      failures.push(`append-violation: ${appended[i]} is not after the frozen end ${manifest.rangeEnd}`);
    }
    if (i > 0 && appended[i] <= appended[i - 1]) {
      failures.push(`append-violation: appended dates are not ascending at ${appended[i]}`);
    }
  }
  return { pass: failures.length === 0, failures, prefixVerified, appended: appended.length };
}

function checkFile(file) {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const schedule = JSON.parse(fs.readFileSync(file, "utf8"));
  const r = checkSchedule(schedule, manifest);
  if (r.pass) {
    console.log(`PASS  prefix intact: ${r.prefixVerified}/${manifest.dateCount} frozen dates verified (${manifest.rangeStart} .. ${manifest.rangeEnd}), ${r.appended} appended date(s) after the frozen end`);
    process.exit(0);
  }
  for (const f of r.failures) console.log(`FAIL  ${f}`);
  console.log(`FAIL  prefix guard: ${r.failures.length} violation(s) in ${file}`);
  process.exit(1);
}

if (process.argv[2] === "--write-manifest") {
  const schedule = JSON.parse(fs.readFileSync(SCHEDULE_PATH, "utf8"));
  const manifest = buildManifest(schedule);
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 1) + "\n");
  console.log(`manifest written: ${manifest.dateCount} dates, ${manifest.rangeStart} .. ${manifest.rangeEnd}`);
} else if (process.argv[2] === "--check") {
  checkFile(process.argv[3] || SCHEDULE_PATH);
} else {
  // ---- Full test suite: real file + synthetic append + 4 negatives ----
  let failures = 0;
  const line = (ok, label, detail) => {
    console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? " — " + detail : ""}`);
    if (!ok) failures++;
  };
  const runCheck = (file) => {
    try {
      const out = execFileSync(process.execPath, [__filename, "--check", file], { encoding: "utf8" });
      return { code: 0, out: out.trim() };
    } catch (err) {
      return { code: err.status, out: String(err.stdout || "").trim() };
    }
  };
  const real = JSON.parse(fs.readFileSync(SCHEDULE_PATH, "utf8"));
  const writeTmp = (dir, name, obj) => {
    const p = path.join(dir, name);
    fs.writeFileSync(p, JSON.stringify(obj, null, 1) + "\n");
    return p;
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "firstdle-append-test-"));
  try {
    const rReal = runCheck(SCHEDULE_PATH);
    line(rReal.code === 0 && rReal.out.includes("371/371"), "real puzzles.json: prefix intact", rReal.out);

    // Append case: 3 synthetic dates strictly after the frozen end.
    const appended = clone(real);
    for (const d of ["2027-11-27", "2027-11-28", "2027-11-29"]) {
      appended[d] = [[{ name: "Printing Press", year: 1440 }, { name: "Telescope", year: 1608 }]];
    }
    const rAppend = runCheck(writeTmp(tmp, "appended.json", appended));
    line(rAppend.code === 0 && rAppend.out.includes("3 appended"), "synthetic append after 2027-11-26 passes", rAppend.out);

    // (a) One pair changed in an early date.
    const changed = clone(real);
    changed["2026-11-21"][0][0] = { ...changed["2026-11-21"][0][0], year: changed["2026-11-21"][0][0].year + 1 };
    const rChanged = runCheck(writeTmp(tmp, "changed.json", changed));
    line(rChanged.code === 1 && rChanged.out.includes("content-changed: 2026-11-21"),
      "negative (a): a pair changed in 2026-11-21 fails loudly", rChanged.out.split("\n")[0]);

    // (b) One date removed from the middle.
    const removed = clone(real);
    delete removed["2027-02-14"];
    const rRemoved = runCheck(writeTmp(tmp, "removed.json", removed));
    line(rRemoved.code === 1 && rRemoved.out.includes("date-missing: 2027-02-14"),
      "negative (b): 2027-02-14 removed fails loudly", rRemoved.out.split("\n")[0]);

    // (c) Two dates swapped in order (key order rebuilt explicitly).
    const swapped = {};
    const realKeys = Object.keys(real);
    for (const k of realKeys) {
      if (k === "2026-12-25") swapped["2026-12-26"] = real["2026-12-26"];
      else if (k === "2026-12-26") swapped["2026-12-25"] = real["2026-12-25"];
      else swapped[k] = real[k];
    }
    const rSwapped = runCheck(writeTmp(tmp, "swapped.json", swapped));
    line(rSwapped.code === 1 && rSwapped.out.includes("date-order"),
      "negative (c): 2026-12-25 / 2026-12-26 swapped in order fails loudly", rSwapped.out.split("\n")[0]);

    // (d) Pairs reordered within one date.
    const reordered = clone(real);
    reordered["2027-05-10"] = [...reordered["2027-05-10"]].reverse();
    const rReordered = runCheck(writeTmp(tmp, "reordered.json", reordered));
    line(rReordered.code === 1 && rReordered.out.includes("content-changed: 2027-05-10"),
      "negative (d): pairs reordered within 2027-05-10 fails loudly", rReordered.out.split("\n")[0]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`cleanup: temp synthetic schedules removed (${tmp})`);
  }
  console.log(failures === 0 ? "APPEND-ONLY GUARD: ALL PASS" : `APPEND-ONLY GUARD: ${failures} FAILURE(S)`);
  process.exit(failures === 0 ? 0 : 1);
}
