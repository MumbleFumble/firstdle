// Host test for the firstdle-stats Worker (inc-057). Imports the
// shipped worker.js (via a temporary .mjs copy, since the repo file
// keeps the .js name Cloudflare expects) and drives handleRequest
// against an in-memory KV stub. Run from the repo root:
//   node scripts/test_stats_worker.mjs
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const tmp = mkdtempSync(join(tmpdir(), "fd-stats-"));
const copy = join(tmp, "worker.mjs");
writeFileSync(copy, readFileSync(join(repo, "stats-worker", "worker.js"), "utf8"));
const worker = await import(pathToFileURL(copy).href);

let failures = 0;
const check = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : " — " + detail}`);
  if (!cond) failures++;
};

const store = new Map();
const env = {
  STATS: {
    async get(key, type) {
      const raw = store.get(key);
      if (raw === undefined) return null;
      return type === "json" ? JSON.parse(raw) : raw;
    },
    async put(key, value) { store.set(key, value); },
  },
};
const utcDay = (offset) => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + offset)).toISOString().slice(0, 10);
};
const todayStr = utcDay(0);
const tomorrowStr = utcDay(1);
const futureStr = utcDay(30);
const req = (path, { method = "GET", origin = "https://firstdle.io", body } = {}) =>
  new Request(`https://stats.firstdle.io${path}`, {
    method,
    headers: { ...(origin ? { Origin: origin } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}),
  });

// --- Validation: bad input is a 400 with no write ---
for (const [name, body] of [
  ["a nonexistent calendar date", { date: "2026-02-30", score: 3 }],
  ["a malformed date", { date: "2026-2-3", score: 3 }],
  ["a non-string date", { date: 20261205, score: 3 }],
  ["score 7", { date: "2026-12-05", score: 7 }],
  ["score -1", { date: "2026-12-05", score: -1 }],
  ["a fractional score", { date: "2026-12-05", score: 2.5 }],
  ["a string score", { date: "2026-12-05", score: "3" }],
  ["a missing score", { date: "2026-12-05" }],
  ["a missing date", { score: 3 }],
]) {
  const res = await worker.handleRequest(req("/submit", { method: "POST", body }), env);
  check(`POST /submit rejects ${name}`, res.status === 400 && store.size === 0, `status ${res.status}, store ${store.size}`);
}
{
  const res = await worker.handleRequest(req("/submit", { method: "POST", body: "{not json" }), env);
  check("POST /submit rejects a non-JSON body", res.status === 400 && store.size === 0, `status ${res.status}`);
  const res2 = await worker.handleRequest(req("/stats?date=2026-13-01"), env);
  check("GET /stats rejects an invalid date", res2.status === 400, `status ${res2.status}`);
}

// --- Date window (review-035, inc-061): out-of-window is a 400, no write ---
{
  const pre = await worker.handleRequest(req("/submit", { method: "POST", body: { date: "2026-12-04", score: 3 } }), env);
  check("POST /submit rejects a pre-launch date (2026-12-04)", pre.status === 400 && store.size === 0, `status ${pre.status}, store ${store.size}`);
  const pre2 = await worker.handleRequest(req("/submit", { method: "POST", body: { date: "1999-01-01", score: 3 } }), env);
  check("POST /submit rejects the old throwaway date (1999-01-01)", pre2.status === 400 && store.size === 0, `status ${pre2.status}`);
  const fut = await worker.handleRequest(req("/submit", { method: "POST", body: { date: futureStr, score: 3 } }), env);
  check("POST /submit rejects a far-future date (today + 30)", fut.status === 400 && store.size === 0, `status ${fut.status}, store ${store.size}`);
  const readPre = await worker.handleRequest(req("/stats?date=2026-12-04"), env);
  check("GET /stats rejects a pre-launch date", readPre.status === 400, `status ${readPre.status}`);
  const readFut = await worker.handleRequest(req(`/stats?date=${futureStr}`), env);
  check("GET /stats rejects a far-future date", readFut.status === 400, `status ${readFut.status}`);
}

// --- Submit increments the right bucket; stats maths ---
{
  let last;
  for (const score of [6, 6, 3, 0, 6]) {
    last = await (await worker.handleRequest(req("/submit", { method: "POST", body: { date: todayStr, score } }), env)).json();
  }
  check("submit increments the right buckets (today, in-window)",
    JSON.stringify(last.counts) === "[1,0,0,1,0,0,3]" && last.n === 5, JSON.stringify(last));
  check("stats maths: n and average to 1 decimal",
    last.average === 4.2 && last.date === todayStr, `average ${last.average}`);
  const got = await (await worker.handleRequest(req(`/stats?date=${todayStr}`), env)).json();
  check("GET /stats returns the same summary", JSON.stringify(got) === JSON.stringify(last), JSON.stringify(got));
  const empty = await (await worker.handleRequest(req(`/stats?date=${tomorrowStr}`), env)).json();
  check("an unsubmitted in-window day (tomorrow) returns n=0 with zeroed counts",
    empty.n === 0 && empty.average === 0 && JSON.stringify(empty.counts) === "[0,0,0,0,0,0,0]", JSON.stringify(empty));
  const boundary = await worker.handleRequest(req("/submit", { method: "POST", body: { date: tomorrowStr, score: 5 } }), env);
  check("the window boundary: tomorrow (UTC) is accepted", boundary.status === 200, `status ${boundary.status}`);
}

// --- CORS and routing ---
{
  const okRes = await worker.handleRequest(req(`/stats?date=${todayStr}`), env);
  check("CORS: the firstdle.io origin is reflected", okRes.headers.get("Access-Control-Allow-Origin") === "https://firstdle.io", okRes.headers.get("Access-Control-Allow-Origin"));
  const local = await worker.handleRequest(req(`/stats?date=${todayStr}`, { origin: "http://localhost:8000" }), env);
  check("CORS: a localhost origin is allowed for local testing", local.status === 200 && local.headers.get("Access-Control-Allow-Origin") === "http://localhost:8000", `status ${local.status}`);
  const evil = await worker.handleRequest(req("/stats?date=1999-01-01", { origin: "https://evil.example" }), env);
  check("CORS: any other origin is refused", evil.status === 403 && !evil.headers.get("Access-Control-Allow-Origin"), `status ${evil.status}`);
  const pre = await worker.handleRequest(req("/submit", { method: "OPTIONS" }), env);
  check("CORS: a preflight from the allowed origin gets 204 + headers", pre.status === 204 && pre.headers.get("Access-Control-Allow-Methods") === "GET, POST, OPTIONS", `status ${pre.status}`);
  const wrong = await worker.handleRequest(req("/submit", { method: "GET" }), env);
  check("a wrong method on a known path is a 405", wrong.status === 405, `status ${wrong.status}`);
  const unknown = await worker.handleRequest(req("/nope"), env);
  check("an unknown path is a 404", unknown.status === 404, `status ${unknown.status}`);
}

// --- Per-pair stats (inc-079): /pairs + /pairstats ---
{
  const keys = ["A|B", "C|D", "E|F", "G|H", "I|J", "K|L"];
  const sub1 = { date: todayStr, pairs: keys.map((key, i) => ({ key, correct: i % 2 === 0 })) };
  const sub2 = { date: todayStr, pairs: keys.map((key) => ({ key, correct: true })) };
  const r1 = await worker.handleRequest(req("/pairs", { method: "POST", body: sub1 }), env);
  check("POST /pairs accepts a valid submission", r1.status === 200, `status ${r1.status}`);
  const r2 = await (await worker.handleRequest(req("/pairs", { method: "POST", body: sub2 }), env)).json();
  check("two submissions accumulate n/correct per key",
    r2.pairs["A|B"].n === 2 && r2.pairs["A|B"].correct === 2 &&
    r2.pairs["C|D"].n === 2 && r2.pairs["C|D"].correct === 1 &&
    Object.keys(r2.pairs).length === 6, JSON.stringify(r2.pairs));
  const got = await (await worker.handleRequest(req(`/pairstats?date=${todayStr}`), env)).json();
  check("GET /pairstats returns the accumulated figures", JSON.stringify(got) === JSON.stringify(r2), JSON.stringify(got));
  const empty = await (await worker.handleRequest(req(`/pairstats?date=${tomorrowStr}`), env)).json();
  check("an unsubmitted in-window day returns an empty pairs object",
    empty.date === tomorrowStr && JSON.stringify(empty.pairs) === "{}", JSON.stringify(empty));
  check("pairs are stored under their own key, apart from the day counts",
    store.has(`pairs:${todayStr}`) && !store.get(`day:${todayStr}`).includes("A|B"), [...store.keys()].join(","));

  // Every invalid class is a 400 and leaves the stored pairs untouched.
  const before = store.get(`pairs:${todayStr}`);
  const good = () => keys.map((key) => ({ key, correct: true }));
  for (const [name, body] of [
    ["five entries", { date: todayStr, pairs: good().slice(0, 5) }],
    ["seven entries", { date: todayStr, pairs: [...good(), { key: "M|N", correct: true }] }],
    ["a duplicate key", { date: todayStr, pairs: [...good().slice(0, 5), { key: "A|B", correct: false }] }],
    ["a non-boolean correct", { date: todayStr, pairs: [...good().slice(0, 5), { key: "M|N", correct: "yes" }] }],
    ["an empty key", { date: todayStr, pairs: [...good().slice(0, 5), { key: "", correct: true }] }],
    ["an over-length key", { date: todayStr, pairs: [...good().slice(0, 5), { key: "x".repeat(129), correct: true }] }],
    ["a non-string key", { date: todayStr, pairs: [...good().slice(0, 5), { key: 42, correct: true }] }],
    ["pairs not an array", { date: todayStr, pairs: { key: "A|B" } }],
    ["a missing pairs field", { date: todayStr }],
    ["a nonexistent calendar date", { date: "2026-02-30", pairs: good() }],
    ["a pre-launch date", { date: "2026-12-04", pairs: good() }],
    ["a far-future date", { date: futureStr, pairs: good() }],
  ]) {
    const res = await worker.handleRequest(req("/pairs", { method: "POST", body }), env);
    check(`POST /pairs rejects ${name}`, res.status === 400 && store.get(`pairs:${todayStr}`) === before, `status ${res.status}`);
  }
  const badJson = await worker.handleRequest(req("/pairs", { method: "POST", body: "{not json" }), env);
  check("POST /pairs rejects a non-JSON body", badJson.status === 400 && store.get(`pairs:${todayStr}`) === before, `status ${badJson.status}`);
  const readPre = await worker.handleRequest(req("/pairstats?date=2026-12-04"), env);
  check("GET /pairstats rejects a pre-launch date", readPre.status === 400, `status ${readPre.status}`);
  const readBad = await worker.handleRequest(req("/pairstats?date=2026-13-01"), env);
  check("GET /pairstats rejects an invalid date", readBad.status === 400, `status ${readBad.status}`);
  const wrong1 = await worker.handleRequest(req("/pairs", { method: "GET" }), env);
  check("a wrong method on /pairs is a 405", wrong1.status === 405, `status ${wrong1.status}`);
  const wrong2 = await worker.handleRequest(req("/pairstats", { method: "POST", body: {} }), env);
  check("a wrong method on /pairstats is a 405", wrong2.status === 405, `status ${wrong2.status}`);
  const dayStats = await (await worker.handleRequest(req(`/stats?date=${todayStr}`), env)).json();
  check("the day counts are untouched by the pairs traffic",
    JSON.stringify(dayStats.counts) === "[1,0,0,1,0,0,3]", JSON.stringify(dayStats.counts));
}

rmSync(tmp, { recursive: true, force: true });
console.log(failures === 0 ? "STATS WORKER TEST: ALL PASS" : `STATS WORKER TEST: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
