// firstdle-stats — Firstdle's tiny anonymous per-day score counter.
//
// One KV key per date:  day:{YYYY-MM-DD} -> {"counts":[c0..c6]}
// (Daily scores 0-6). Nothing else is stored: no identifiers, no
// IPs, no user agents, no timestamps beyond the date key itself.
//
//   POST /submit  {"date":"YYYY-MM-DD","score":0..6}
//       -> validates strictly, increments, returns the day stats
//   GET  /stats?date=YYYY-MM-DD
//       -> {"date","n","counts","average"} (average to 1 decimal;
//          an unsubmitted day returns n=0 with zeroed counts)
//
// CORS: only https://firstdle.io (plus http://localhost /
// 127.0.0.1 origins for local testing). Other paths -> 404,
// wrong methods on known paths -> 405, bad input -> 400, no write.
//
// KV read-modify-write races are acceptable at this scale (a lost
// increment in a simultaneous-submit race changes nothing that
// matters); there is deliberately no locking. See README.md.

// Date window (review-035): stats went live on the launch date
// below, and the game only ever submits a player's local "today"
// — which in UTC terms is never earlier than the launch and
// never later than tomorrow (UTC+ zones run ahead of UTC).
// Without the window, any valid calendar date could be submitted
// to: its counts pre-poisoned permanently, the 20-player
// percentile gate faked, KV write quota burned. Out-of-window
// dates are a 400 with no write on /submit, and a 400 on
// /stats reads too (the game only reads its own today, which
// is always in-window; an out-of-window read can only be
// probing data that could never legitimately exist).
const STATS_LAUNCH_DATE = "2026-12-05";

function utcDateString(offsetDays) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays))
    .toISOString().slice(0, 10);
}

export function isInStatsWindow(date) {
  return date >= STATS_LAUNCH_DATE && date <= utcDateString(1);
}

const ALLOWED_ORIGIN = "https://firstdle.io";
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ZERO_COUNTS = [0, 0, 0, 0, 0, 0, 0];

export function isValidDateString(s) {
  if (typeof s !== "string" || !DATE_RE.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function validateSubmission(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  if (!isValidDateString(body.date)) return null;
  if (!Number.isInteger(body.score) || body.score < 0 || body.score > 6) return null;
  return { date: body.date, score: body.score };
}

export function summarise(date, counts) {
  const n = counts.reduce((a, b) => a + b, 0);
  const total = counts.reduce((a, c, i) => a + c * i, 0);
  return { date, n, counts: [...counts], average: n === 0 ? 0 : Math.round((total / n) * 10) / 10 };
}

function originAllowed(origin) {
  return origin === ALLOWED_ORIGIN || (typeof origin === "string" && LOCAL_ORIGIN.test(origin));
}

function corsHeaders(origin) {
  if (!originAllowed(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
  });
}

function readCounts(stored) {
  return stored && Array.isArray(stored.counts) && stored.counts.length === 7 &&
    stored.counts.every(c => Number.isInteger(c) && c >= 0)
    ? [...stored.counts]
    : [...ZERO_COUNTS];
}

export async function handleRequest(request, env) {
  const origin = request.headers.get("Origin");
  const url = new URL(request.url);
  if (request.method === "OPTIONS") {
    if (origin && !originAllowed(origin)) return new Response(null, { status: 403 });
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (origin && !originAllowed(origin)) return json({ error: "origin not allowed" }, 403, origin);
  if (url.pathname === "/submit") {
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405, origin);
    let body;
    try { body = await request.json(); } catch (_) { return json({ error: "invalid json" }, 400, origin); }
    const sub = validateSubmission(body);
    if (!sub) return json({ error: "invalid submission" }, 400, origin);
    if (!isInStatsWindow(sub.date)) return json({ error: "date out of window" }, 400, origin);
    const key = `day:${sub.date}`;
    const counts = readCounts(await env.STATS.get(key, "json"));
    counts[sub.score] += 1;
    await env.STATS.put(key, JSON.stringify({ counts }));
    return json(summarise(sub.date, counts), 200, origin);
  }
  if (url.pathname === "/stats") {
    if (request.method !== "GET") return json({ error: "method not allowed" }, 405, origin);
    const date = url.searchParams.get("date");
    if (!isValidDateString(date)) return json({ error: "invalid date" }, 400, origin);
    if (!isInStatsWindow(date)) return json({ error: "date out of window" }, 400, origin);
    const counts = readCounts(await env.STATS.get(`day:${date}`, "json"));
    return json(summarise(date, counts), 200, origin);
  }
  return json({ error: "not found" }, 404, origin);
}

export default { fetch: handleRequest };
