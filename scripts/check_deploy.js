"use strict";
/*
 * check_deploy.js — host-only post-deploy surface check (inc-034).
 *
 * Points at a base URL (the live deploy, a staging URL, or a local
 * fixture) and verifies the deployed surface matches the committed
 * tree, one named line per check:
 *   shell-200      every shell file (./, style.css, script.js,
 *                  puzzles.json, manifest.webmanifest, sw.js) is 200
 *   cache-name     served sw.js CACHE_NAME equals the expected value
 *                  (--expect-cache; default: this checkout's sw.js)
 *   puzzles-hash   served puzzles.json sha256 equals the committed pin
 *   today-puzzle   today's Daily pairs computed from the SERVED
 *                  puzzles.json via the production path (script.js's
 *                  getDailyPairs/getTodayDateString) equal the same
 *                  computation from the committed puzzles.json
 *   same-origin    every src/href in the served HTML is relative or
 *                  same-origin (no cross-origin static references)
 * Any FAIL exits non-zero. Redirects are NOT followed: a 3xx on a
 * shell file is a failure by name, not a silent pass.
 *
 * Usage:
 *   node scripts/check_deploy.js <baseURL> [--expect-cache <name>] [--date YYYY-MM-DD]
 *   node scripts/check_deploy.js --self-test
 *        (serves a temp copy of the committed tree locally; proves the
 *         all-pass run at the committed cache name plus two loud
 *         negatives: wrong expected cache name, tampered puzzles.json)
 *
 * Deploy-day (post deploy-001 merge, per the deployment plan):
 *   node scripts/check_deploy.js https://firstdle.pages.dev --expect-cache firstdle-v3
 *   node scripts/check_deploy.js https://firstdle.com --expect-cache firstdle-v3
 * Host-only tooling: never loaded by the game.
 */
const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const https = require("https");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");

const ROOT = path.join(__dirname, "..");
const PUZZLES_PIN = "209463ff175434203d3f4b29de6c9a34f7243f5c74eccad24e4ece0000d34220";
// inc-041 port: the harder-daily segment file gets its own pin and
// the today-puzzle comparison merges both schedule files, exactly
// as the game's loader does (v2 segment takes precedence).
const PUZZLES_V2_PIN = "53c1419d78dff3706de51f29d7e6743d904ca50f0bca1b64e63537e92fc3acaa";
// inc-042: the Last-mode segment file joins the deploy set with
// its own served-hash pin (it is NOT in the SW precache until
// inc-043; this checker only verifies it is served intact).
const PUZZLES_LAST_PIN = "d9cfdd56b3bab51ab46795503fec086cc4d378ca83a1bc0cac7cf7681d4744e6";
const SHELL_FILES = ["", "style.css", "script.js", "puzzles.json", "puzzles-v2.json", "puzzles-last.json", "manifest.webmanifest", "sw.js"];

function get(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith("https:") ? https : http;
    mod.get(url, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode, body: Buffer.concat(chunks) }));
    }).on("error", reject);
  });
}

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

async function runChecks(baseURL, expectedCache, dateOverride) {
  const base = baseURL.replace(/\/*$/, "");
  const baseOrigin = new URL(base + "/").origin;
  let failures = 0;
  const line = (ok, name, detail) => {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name} — ${detail}`);
    if (!ok) failures++;
  };

  // Fetch the shell once; several checks reuse the bodies.
  const bodies = {};
  const statuses = {};
  for (const f of SHELL_FILES) {
    try {
      const r = await get(f === "" ? base + "/" : `${base}/${f}`);
      statuses[f] = r.status;
      bodies[f] = r.body;
    } catch (err) {
      statuses[f] = `error: ${err.message}`;
    }
  }
  const bad = SHELL_FILES.filter((f) => statuses[f] !== 200);
  line(bad.length === 0, "shell-200",
    bad.length === 0
      ? "./, style.css, script.js, puzzles.json, puzzles-v2.json, puzzles-last.json, manifest.webmanifest, sw.js all HTTP 200"
      : `not 200: ${bad.map((f) => `${f || "./"} -> ${statuses[f]}`).join(", ")}`);

  const swText = (bodies["sw.js"] || Buffer.alloc(0)).toString("utf8");
  const servedCache = (swText.match(/const CACHE_NAME = "([^"]+)"/) || [])[1] || "(not found)";
  line(servedCache === expectedCache, "cache-name",
    `served CACHE_NAME ${servedCache}, expected ${expectedCache}`);

  const servedHash = bodies["puzzles.json"] ? sha256(bodies["puzzles.json"]) : "(unfetched)";
  line(servedHash === PUZZLES_PIN, "puzzles-hash",
    servedHash === PUZZLES_PIN ? `served puzzles.json sha256 matches the committed pin` : `served ${servedHash} != pin ${PUZZLES_PIN}`);

  const servedHash2 = bodies["puzzles-v2.json"] ? sha256(bodies["puzzles-v2.json"]) : "(unfetched)";
  line(servedHash2 === PUZZLES_V2_PIN, "puzzles2-hash",
    servedHash2 === PUZZLES_V2_PIN ? `served puzzles-v2.json sha256 matches the segment pin` : `served ${servedHash2} != pin ${PUZZLES_V2_PIN}`);

  const servedHash3 = bodies["puzzles-last.json"] ? sha256(bodies["puzzles-last.json"]) : "(unfetched)";
  line(servedHash3 === PUZZLES_LAST_PIN, "puzzles-last-hash",
    servedHash3 === PUZZLES_LAST_PIN ? `served puzzles-last.json sha256 matches the segment pin` : `served ${servedHash3} != pin ${PUZZLES_LAST_PIN}`);

  // Today's puzzle, production path, served vs committed schedule.
  try {
    const game = require(path.join(ROOT, "script.js"));
    const dateStr = dateOverride || game.getTodayDateString(new Date());
    const parseOr = (buf) => { try { return JSON.parse((buf || Buffer.alloc(0)).toString("utf8")); } catch { return {}; } };
    const readOr = (name) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, name), "utf8")); } catch { return {}; } };
    const served = Object.assign({}, parseOr(bodies["puzzles.json"]), parseOr(bodies["puzzles-v2.json"]));
    const committed = Object.assign({}, readOr("puzzles.json"), readOr("puzzles-v2.json"));
    const seq = (pairs) => JSON.stringify(pairs.map(([a, b]) => [[a.name, a.year], [b.name, b.year]]));
    const fromServed = game.getDailyPairs(dateStr, served);
    const fromCommitted = game.getDailyPairs(dateStr, committed);
    const expectedLen = committed[dateStr] ? committed[dateStr].length : game.TOTAL_ROUNDS;
    line(seq(fromServed) === seq(fromCommitted) && fromServed.length === expectedLen, "today-puzzle",
      `${dateStr}: served-schedule pairs identical to committed-schedule pairs (${expectedLen} pairs, production path, both segments merged)`);
  } catch (err) {
    line(false, "today-puzzle", `error: ${err.message}`);
  }

  const html = (bodies[""] || Buffer.alloc(0)).toString("utf8");
  const refs = [...html.matchAll(/(?:src|href)\s*=\s*"([^"]+)"/gi)].map((m) => m[1]);
  const cross = refs.filter((r) => {
    if (r.startsWith("//")) return true; // protocol-relative = cross-origin capable
    if (/^[a-z][a-z0-9+.-]*:/i.test(r)) {
      try { return new URL(r).origin !== baseOrigin; } catch { return true; }
    }
    return false; // relative reference
  });
  line(cross.length === 0, "same-origin",
    cross.length === 0
      ? `${refs.length} static reference(s) in the served HTML, all relative/same-origin`
      : `cross-origin reference(s): ${cross.join(", ")}`);

  console.log(failures === 0 ? "DEPLOY CHECK: ALL PASS" : `DEPLOY CHECK: ${failures} FAILURE(S)`);
  return failures === 0 ? 0 : 1;
}

async function selfTest() {
  let failures = 0;
  const line = (ok, label, detail) => {
    console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? " — " + detail : ""}`);
    if (!ok) failures++;
  };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "firstdle-deploy-check-"));
  for (const f of fs.readdirSync(ROOT)) {
    if (f === ".git" || f === "scripts" || f === "docs") continue;
    const p = path.join(ROOT, f);
    if (fs.statSync(p).isFile()) fs.copyFileSync(p, path.join(tmp, f));
  }
  const server = http.createServer((req, res) => {
    const name = req.url === "/" ? "index.html" : req.url.slice(1);
    fs.readFile(path.join(tmp, name), (err, data) => {
      if (err) { res.writeHead(404); res.end("not found"); return; }
      res.writeHead(200); res.end(data);
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  // Children are spawned ASYNCHRONOUSLY: the fixture server lives in
  // this process, so a synchronous spawn would block the event loop
  // and deadlock (server never answers, child never exits).
  const run = (args) => new Promise((resolve) => {
    execFile(process.execPath, [__filename, ...args], { encoding: "utf8" }, (err, stdout) => {
      resolve(err
        ? { code: typeof err.code === "number" ? err.code : 1, out: String(stdout || "").trim() }
        : { code: 0, out: String(stdout).trim() });
    });
  });
  try {
    const ownCache = (fs.readFileSync(path.join(ROOT, "sw.js"), "utf8").match(/const CACHE_NAME = "([^"]+)"/) || [])[1];
    const okRun = await run([base, "--expect-cache", ownCache]);
    line(okRun.code === 0 && okRun.out.includes("DEPLOY CHECK: ALL PASS"),
      `local fixture: all checks pass at the committed cache name (${ownCache})`, `\n${okRun.out}`);

    const wrongCache = await run([base, "--expect-cache", ownCache + "-wrong"]);
    line(wrongCache.code === 1 && wrongCache.out.includes("FAIL  cache-name"),
      "negative 1: wrong expected cache name fails loudly",
      wrongCache.out.split("\n").find((l) => l.includes("cache-name")));

    const pz = path.join(tmp, "puzzles.json");
    const original = fs.readFileSync(pz, "utf8");
    const tampered = original.replace('"year": 1440', '"year": 1441');
    if (tampered === original) throw new Error("tamper target not found in fixture puzzles.json");
    fs.writeFileSync(pz, tampered);
    const badHash = await run([base, "--expect-cache", ownCache]);
    line(badHash.code === 1 && badHash.out.includes("FAIL  puzzles-hash"),
      "negative 2: a tampered puzzles.json byte fails loudly",
      badHash.out.split("\n").find((l) => l.includes("puzzles-hash")));
  } finally {
    server.close();
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`cleanup: fixture copy removed (${tmp}), server closed`);
  }
  console.log(failures === 0 ? "CHECK-DEPLOY SELF-TEST: ALL PASS" : `CHECK-DEPLOY SELF-TEST: ${failures} FAILURE(S)`);
  process.exit(failures === 0 ? 0 : 1);
}

if (process.argv[2] === "--self-test") {
  selfTest();
} else {
  const baseURL = process.argv[2];
  if (!baseURL) {
    console.error("usage: node scripts/check_deploy.js <baseURL> [--expect-cache <name>] [--date YYYY-MM-DD] | --self-test");
    process.exit(2);
  }
  const flag = (name) => {
    const i = process.argv.indexOf(name);
    return i >= 0 ? process.argv[i + 1] : null;
  };
  const localSw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const expectedCache = flag("--expect-cache") || (localSw.match(/const CACHE_NAME = "([^"]+)"/) || [])[1];
  runChecks(baseURL, expectedCache, flag("--date")).then((code) => process.exit(code));
}
