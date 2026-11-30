"use strict";
/*
 * test_runway.js — host-only runway ENFORCEMENT test (inc-032).
 *
 * scripts/runway.js reports the Daily runway; this test makes it a
 * guard: the runway FAILS when fewer than 90 defined (frozen-schedule)
 * days remain banked from the reference date, and passes at 90+.
 *
 * Same code path, by construction: the count comes from runway.js's
 * own exported computeRunway() over the real puzzles.json — there is
 * no second implementation here to drift from the report.
 *
 * Boundary mechanism: injected reference dates against the REAL
 * schedule (not a synthetic/truncated one). The dates yielding
 * exactly 90 and exactly 89 remaining days are derived from the
 * schedule's own sorted keys, and the 0 case is the day after the
 * frozen range ends — so the boundary is exercised on the real data
 * shape and re-derives itself if the schedule is later extended.
 * A truncated fixture would instead test a fabricated schedule.
 *
 * Loudness is demonstrated, not asserted from inside: the --enforce
 * mode below is the guard as a standalone process (exit 1 + a FAIL
 * line naming the shortfall when the runway is short). The test
 * spawns it for the boundary dates and checks the exit codes.
 *
 * Usage:
 *   node scripts/test_runway.js              (the test suite)
 *   node scripts/test_runway.js --enforce [YYYY-MM-DD]
 *        (the guard itself: exit 0 = runway >= 90 days, 1 = short)
 * Host-only tooling: never loaded by the game.
 */
const { execFileSync } = require("child_process");
const runway = require("./runway.js");

const MIN_BANKED_DAYS = 90;

function verdict(schedule, fromDate) {
  const r = runway.computeRunway(schedule, fromDate);
  return {
    ...r,
    pass: r.remainingDays >= MIN_BANKED_DAYS,
    shortfall: Math.max(0, MIN_BANKED_DAYS - r.remainingDays),
  };
}

function enforce(fromDate) {
  const schedule = runway.loadSchedule();
  const v = verdict(schedule, fromDate);
  if (v.pass) {
    console.log(`PASS  runway from ${fromDate}: ${v.remainingDays} banked days (runway ends ${v.runwayEnd}) >= ${MIN_BANKED_DAYS} required`);
    process.exit(0);
  }
  console.log(`FAIL  runway from ${fromDate}: ${v.remainingDays} banked days < ${MIN_BANKED_DAYS} required — shortfall ${v.shortfall} day(s); frozen range ends ${v.rangeEnd}`);
  process.exit(1);
}

if (process.argv[2] === "--enforce") {
  enforce(process.argv[3] || runway.todayLocalString());
} else {
  let failures = 0;
  const line = (ok, label, detail) => {
    console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? " — " + detail : ""}`);
    if (!ok) failures++;
  };
  const schedule = runway.loadSchedule();
  const dates = Object.keys(schedule).sort();

  // Real schedule, today: must pass comfortably; quote the figures.
  const today = runway.todayLocalString();
  const vToday = verdict(schedule, today);
  line(vToday.pass, `real schedule from today (${today}) passes`,
    `${vToday.remainingDays} banked days, runway ends ${vToday.runwayEnd} (frozen range ${vToday.rangeStart} .. ${vToday.rangeEnd}, ${vToday.totalDays} days)`);

  // Boundary dates derived from the schedule's own keys:
  // dates[len-90] has exactly 90 days on/after it; dates[len-89] has 89.
  const date90 = dates[dates.length - MIN_BANKED_DAYS];
  const date89 = dates[dates.length - MIN_BANKED_DAYS + 1];
  const endPlus1 = (() => {
    const d = new Date(dates[dates.length - 1] + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  })();

  const v90 = verdict(schedule, date90);
  line(v90.remainingDays === 90 && v90.pass, `boundary: exactly 90 banked days passes`,
    `reference ${date90} -> ${v90.remainingDays} remaining, runway ends ${v90.runwayEnd}`);
  const v89 = verdict(schedule, date89);
  line(v89.remainingDays === 89 && !v89.pass && v89.shortfall === 1, `boundary: 89 banked days fails`,
    `reference ${date89} -> ${v89.remainingDays} remaining, shortfall ${v89.shortfall}`);
  const v0 = verdict(schedule, endPlus1);
  line(v0.remainingDays === 0 && !v0.pass && v0.shortfall === MIN_BANKED_DAYS, `boundary: past the end (0 banked days) fails`,
    `reference ${endPlus1} (day after frozen end ${dates[dates.length - 1]}) -> ${v0.remainingDays} remaining, shortfall ${v0.shortfall}`);
  const v1 = verdict(schedule, dates[dates.length - 1]);
  line(v1.remainingDays === 1 && !v1.pass, `boundary: the last frozen day itself (1 banked day) fails`,
    `reference ${dates[dates.length - 1]} -> ${v1.remainingDays} remaining`);

  // Loudness: the guard as a process must exit 0 at 90 and exit 1 —
  // with a FAIL line naming the shortfall — at 89 and at 0.
  const runEnforce = (date) => {
    try {
      const out = execFileSync(process.execPath, [__filename, "--enforce", date], { encoding: "utf8" });
      return { code: 0, out: out.trim() };
    } catch (err) {
      return { code: err.status, out: String(err.stdout || "").trim() };
    }
  };
  const e90 = runEnforce(date90);
  line(e90.code === 0 && e90.out.startsWith("PASS"), `--enforce ${date90} exits 0`, e90.out);
  const e89 = runEnforce(date89);
  line(e89.code === 1 && e89.out.startsWith("FAIL") && e89.out.includes("shortfall 1"),
    `--enforce ${date89} exits 1, loudly`, e89.out);
  const e0 = runEnforce(endPlus1);
  line(e0.code === 1 && e0.out.startsWith("FAIL") && e0.out.includes(`shortfall ${MIN_BANKED_DAYS}`),
    `--enforce ${endPlus1} exits 1, loudly`, e0.out);
  const eToday = runEnforce(today);
  line(eToday.code === 0, `--enforce ${today} (today) exits 0`, eToday.out);

  console.log(failures === 0 ? "RUNWAY TEST: ALL PASS" : `RUNWAY TEST: ${failures} FAILURE(S)`);
  process.exit(failures === 0 ? 0 : 1);
}
