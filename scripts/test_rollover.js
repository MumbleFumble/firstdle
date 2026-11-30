"use strict";
/*
 * test_rollover.js — host-only fixed-clock rollover tests (inc-030).
 *
 * Proves the daily puzzle rolls over correctly at local midnight in
 * real timezones, driving the PRODUCTION date->puzzle path:
 * script.js's getTodayDateString(instant) -> getDailyPairs(date,
 * schedule) checked against pairsFromFrozen(date, schedule) on the
 * real puzzles.json. Nothing here reimplements the game's date logic.
 *
 * A browser page cannot change its own timezone, so this runs on the
 * host: the parent process spawns one child per case with the TZ
 * environment variable set, and each child first asserts the zone's
 * UTC offset at a probe instant — if the zone data were missing and
 * the child silently ran in UTC, the probe fails loudly instead of
 * the tests passing vacuously.
 *
 * Cases:
 *  - Pacific/Auckland (UTC+13 in November, NZDT): the dateline from
 *    the east side, including its local-midnight boundary.
 *  - Pacific/Honolulu (UTC-10 year-round): the same UTC instants map
 *    one local day earlier — the two zones straddle the date line.
 *  - America/New_York spring-forward 2027-03-14 (02:00 EST -> 03:00
 *    EDT; the day has 23 hours): one local date throughout, rollover
 *    at local midnight, consecutive midnights 23 hours apart.
 *  - America/New_York fall-back 2027-11-07 (02:00 EDT -> 01:00 EST;
 *    the 01:xx hour happens twice; the day has 25 hours): both passes
 *    through the repeated hour map to the same date and puzzle.
 *  - America/New_York ordinary midnight: the instant before, at, and
 *    after local midnight maps to adjacent dates with no gap.
 * previousDateString (the streak walk) is also checked across the
 * DST boundaries in-zone.
 *
 * Usage: node scripts/test_rollover.js   (exit 0 = all pass)
 * Host-only tooling: never loaded by the game.
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");

// [zone, scenario, probeIso, probeOffsetMinutes, checks]
// checks: ["instant", iso, expectedDate] | ["prev", fromDate, expectedDate]
const CASES = [
  ["Pacific/Auckland", "dateline-east (UTC+13)", "2026-11-26T11:30:00.000Z", -780, [
    ["instant", "2026-11-26T09:30:00.000Z", "2026-11-26"],
    ["instant", "2026-11-26T10:59:59.999Z", "2026-11-26"],
    ["instant", "2026-11-26T11:00:00.000Z", "2026-11-27"],
    ["instant", "2026-11-26T11:00:00.001Z", "2026-11-27"],
    ["prev", "2026-11-27", "2026-11-26"],
  ]],
  ["Pacific/Honolulu", "dateline-west (UTC-10)", "2026-11-26T11:30:00.000Z", 600, [
    ["instant", "2026-11-26T09:30:00.000Z", "2026-11-25"],
    ["instant", "2026-11-26T09:59:59.999Z", "2026-11-25"],
    ["instant", "2026-11-26T10:00:00.000Z", "2026-11-26"],
    ["instant", "2026-11-26T11:30:00.000Z", "2026-11-26"],
    ["prev", "2026-11-26", "2026-11-25"],
  ]],
  ["America/New_York", "DST spring-forward 2027-03-14", "2027-01-15T12:00:00.000Z", 300, [
    ["instant", "2027-03-14T04:59:59.000Z", "2027-03-13"],
    ["instant", "2027-03-14T05:00:00.000Z", "2027-03-14"],
    ["instant", "2027-03-14T06:59:59.000Z", "2027-03-14"],
    ["instant", "2027-03-14T07:00:00.000Z", "2027-03-14"],
    ["instant", "2027-03-15T03:59:59.000Z", "2027-03-14"],
    ["instant", "2027-03-15T04:00:00.000Z", "2027-03-15"],
    ["prev", "2027-03-14", "2027-03-13"],
    ["prev", "2027-03-15", "2027-03-14"],
  ]],
  ["America/New_York", "DST fall-back 2027-11-07", "2027-01-15T12:00:00.000Z", 300, [
    ["instant", "2027-11-07T03:59:59.000Z", "2027-11-06"],
    ["instant", "2027-11-07T04:00:00.000Z", "2027-11-07"],
    ["instant", "2027-11-07T05:30:00.000Z", "2027-11-07"],
    ["instant", "2027-11-07T06:30:00.000Z", "2027-11-07"],
    ["instant", "2027-11-08T04:59:59.000Z", "2027-11-07"],
    ["instant", "2027-11-08T05:00:00.000Z", "2027-11-08"],
    ["prev", "2027-11-07", "2027-11-06"],
    ["prev", "2027-11-08", "2027-11-07"],
  ]],
  ["America/New_York", "ordinary local midnight", "2027-01-15T12:00:00.000Z", 300, [
    ["instant", "2027-01-15T04:59:59.999Z", "2027-01-14"],
    ["instant", "2027-01-15T05:00:00.000Z", "2027-01-15"],
    ["instant", "2027-01-15T05:00:00.001Z", "2027-01-15"],
  ]],
];

function runChild(caseIndex) {
  const [zone, scenario, probeIso, probeOffset, checks] = CASES[caseIndex];
  const game = require(path.join(ROOT, "script.js"));
  const schedule = JSON.parse(fs.readFileSync(path.join(ROOT, "puzzles.json"), "utf8"));
  let failures = 0;
  const line = (ok, label, detail) => {
    console.log(`${ok ? "PASS" : "FAIL"}  [${zone} / ${scenario}] ${label}${detail ? " — " + detail : ""}`);
    if (!ok) failures++;
  };

  // Zone sanity probe: proves TZ actually took effect in this child.
  const probeOffsetActual = new Date(probeIso).getTimezoneOffset();
  line(probeOffsetActual === probeOffset, "zone probe", `${zone} offset at ${probeIso} is ${probeOffsetActual} min (expected ${probeOffset})`);

  const produced = new Map(); // dateString -> pairs JSON
  for (const [kind, a, expected] of checks) {
    if (kind === "instant") {
      const dateStr = game.getTodayDateString(new Date(a));
      line(dateStr === expected, `instant ${a} -> ${expected}`, `production returned ${dateStr}`);
      if (dateStr === expected && !produced.has(dateStr)) {
        const pairs = game.getDailyPairs(dateStr, schedule);
        const frozen = game.pairsFromFrozen(schedule[dateStr]);
        const same = JSON.stringify(pairs) === JSON.stringify(frozen);
        line(same && pairs.length === 10, `puzzle for ${dateStr} is exactly its frozen entry`, `10 pairs, names+years in order`);
        produced.set(dateStr, JSON.stringify(pairs));
      }
    } else {
      const prev = game.previousDateString(a);
      line(prev === expected, `previousDateString(${a}) -> ${expected}`, `production returned ${prev}`);
    }
  }
  // Adjacent produced dates must not share a puzzle (no duplicates).
  const dates = [...produced.keys()].sort();
  for (let i = 1; i < dates.length; i++) {
    const gapMs = Date.parse(dates[i] + "T12:00:00Z") - Date.parse(dates[i - 1] + "T12:00:00Z");
    if (gapMs === 86400000) {
      line(produced.get(dates[i]) !== produced.get(dates[i - 1]), `adjacent dates ${dates[i - 1]} / ${dates[i]} have distinct puzzles`, "no duplicate rollover");
    }
  }
  process.exit(failures === 0 ? 0 : 1);
}

if (process.argv[2] === "--child") {
  runChild(Number(process.argv[3]));
} else {
  let failedCases = 0;
  CASES.forEach(([zone, scenario], i) => {
    try {
      const out = execFileSync(process.execPath, [__filename, "--child", String(i)], {
        env: { ...process.env, TZ: zone },
        encoding: "utf8",
      });
      process.stdout.write(out);
    } catch (err) {
      failedCases++;
      process.stdout.write(String(err.stdout || ""));
      console.log(`FAIL  [${zone} / ${scenario}] child exited ${err.status}`);
    }
  });
  console.log(failedCases === 0
    ? `ROLLOVER TESTS: ALL PASS (${CASES.length} zone scenarios)`
    : `ROLLOVER TESTS: ${failedCases} of ${CASES.length} scenarios FAILED`);
  process.exit(failedCases === 0 ? 0 : 1);
}
