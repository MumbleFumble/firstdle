"use strict";
/*
 * test_sw_update.js — host-only service-worker UPDATE test against a
 * real local HTTP server (inc-031).
 *
 * PROOF LEVEL (stated honestly): there is no headless browser in this
 * environment, so this is a SERVER-BACKED HARNESS, not a browser
 * registration test. The worker source under test is fetched over real
 * HTTP from a local server, and every fetch the worker makes —
 * precache addAll, cache-miss fetch — is a real HTTP request to that
 * server (the server's request log is printed as evidence). The
 * Cache Storage API and the worker's self/clients are stubs (the
 * inc-023 pattern), because no browser provides them here. What this
 * proves: byte-change update behaviour of the real sw.js logic
 * against real served bytes. What it does not prove: a browser's own
 * update-check/registration timing (that remains the deployed-origin
 * check in the deploy step).
 *
 * Method: the shell + sw.js are copied to a TEMP directory outside
 * the repo (deleted afterwards; never committed). Phase 1 installs
 * the served worker (CACHE_NAME as committed) and checks the
 * precache. Phase 2 edits ONLY the temp copy the way a deploy would —
 * a shell file's bytes change and CACHE_NAME is bumped to the
 * synthetic "firstdle-v3-test" (never firstdle-v3) — and checks the
 * update: new cache with new bytes, old firstdle-* cache deleted on
 * activation, an unrelated app's cache untouched, shell fetches
 * serving the new bytes. Phase 3 is the negative: byte-identical
 * sw.js re-served produces no new cache and no content change.
 *
 * Usage: node scripts/test_sw_update.js   (exit 0 = all pass)
 * Host-only tooling: never loaded by the game.
 */
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SHELL = ["index.html", "style.css", "script.js", "puzzles.json"];
const SYNTHETIC_NAME = "firstdle-v3-test";

let failures = 0;
function line(ok, label, detail) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

// --- FakeResponse over a real HTTP body --------------------------------
class FakeResponse {
  constructor(status, body) {
    this.status = status;
    this.type = "basic";
    this._body = body; // Buffer
  }
  clone() { return new FakeResponse(this.status, this._body); }
  async text() { return this._body.toString("utf8"); }
}

class FakeRequest {
  constructor(url, opts = {}) {
    this.url = String(url);
    this.method = opts.method || "GET";
    this.cache = opts.cache;
  }
}

// --- Cache Storage stub (keys are resolved absolute URLs) --------------
function makeCacheStorage(fetchFn, origin) {
  const stores = new Map(); // name -> Map(key -> FakeResponse)
  const resolve = (u) => new URL(u, origin + "/").href;
  const makeCache = (store) => ({
    async addAll(requests) {
      for (const req of requests) {
        const res = await fetchFn(req);
        if (res.status !== 200) throw new Error(`addAll: ${req.url} -> ${res.status}`);
        store.set(resolve(req.url), res);
      }
    },
    async match(key) { return store.get(resolve(key)); },
    async put(key, res) { store.set(resolve(key), res); },
    async keys() { return [...store.keys()]; },
  });
  return {
    _stores: stores,
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      return makeCache(stores.get(name));
    },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); },
  };
}

// --- Worker evaluation ---------------------------------------------------
function loadWorker(source, caches, fetchFn, origin) {
  const listeners = {};
  const self = {
    location: { href: origin + "/" },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: () => { self._skipped = true; },
    clients: { claim: () => { self._claimed = true; } },
  };
  new Function("self", "caches", "fetch", "Request", "URL", source)(
    self, caches, fetchFn, FakeRequest, URL);
  return { self, listeners };
}

async function fireLifecycle(worker, type) {
  const event = { _p: null, waitUntil(p) { this._p = p; } };
  worker.listeners[type](event);
  await event._p;
}

async function fireFetch(worker, url) {
  const event = {
    request: new FakeRequest(url),
    _p: null, _responded: false,
    respondWith(p) { this._responded = true; this._p = p; },
  };
  worker.listeners.fetch(event);
  return event._responded ? await event._p : null;
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "firstdle-sw-test-"));
  const requestLog = [];
  let server;
  try {
    // Serve a temp copy of the shell + worker.
    for (const f of [...SHELL, "sw.js"]) {
      fs.copyFileSync(path.join(ROOT, f), path.join(tmp, f));
    }
    server = http.createServer((req, res) => {
      const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      const file = path.join(tmp, p === "/" ? "index.html" : p.slice(1));
      if (!file.startsWith(tmp) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        requestLog.push(`${req.method} ${p} -> 404`);
        res.writeHead(404); res.end("not found"); return;
      }
      const body = fs.readFileSync(file);
      requestLog.push(`${req.method} ${p} -> 200 (${body.length} bytes)`);
      res.writeHead(200, { "Content-Type": "application/octet-stream" });
      res.end(body);
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const origin = `http://127.0.0.1:${server.address().port}`;
    console.log(`local server: ${origin} serving temp copy at ${tmp}`);

    // Harness fetch: REAL HTTP to the local server.
    const realFetch = async (input) => {
      const url = typeof input === "string" ? new URL(input, origin + "/").href : new URL(input.url, origin + "/").href;
      const res = await fetch(url);
      return new FakeResponse(res.status, Buffer.from(await res.arrayBuffer()));
    };
    const servedBytes = (f) => fs.readFileSync(path.join(tmp, f));
    const cacheBodies = async (caches, name) => {
      const out = new Map();
      const store = caches._stores.get(name);
      if (store) for (const [k, v] of store) out.set(k, v._body);
      return out;
    };
    const shellKeySet = (originStr) => new Set(SHELL.map((f) => `${originStr}/${f}`));

    // ============ Phase 1: initial install from served bytes ============
    const caches = makeCacheStorage(realFetch, origin);
    // An unrelated app's cache that must never be touched.
    const other = await caches.open("other-app-v1");
    await other.put(`${origin}/other.txt`, new FakeResponse(200, Buffer.from("other app data")));

    const swSource1 = await (await fetch(`${origin}/sw.js`)).text();
    line(swSource1.includes('CACHE_NAME = "firstdle-v2"'), "phase 1: served sw.js is the committed worker", 'CACHE_NAME "firstdle-v2"');
    const w1 = loadWorker(swSource1, caches, realFetch, origin);
    await fireLifecycle(w1, "install");
    line(w1.self._skipped === true, "phase 1: install completes and calls skipWaiting");
    const names1 = await caches.keys();
    line(JSON.stringify(names1.sort()) === JSON.stringify(["firstdle-v2", "other-app-v1"]),
      "phase 1: exactly the firstdle-v2 cache was created (plus the pre-seeded other-app cache)", names1.join(", "));
    const bodies1 = await cacheBodies(caches, "firstdle-v2");
    line(bodies1.size === 4 && SHELL.every((f) => bodies1.get(`${origin}/${f}`)?.equals(servedBytes(f))),
      "phase 1: precache holds exactly the four shell files, byte-identical to the served bytes",
      [...bodies1.keys()].map((k) => k.replace(origin, "")).join(", "));
    await fireLifecycle(w1, "activate");
    line(w1.self._claimed === true && (await caches.keys()).includes("other-app-v1"),
      "phase 1: activation claims clients and leaves the other app's cache in place");

    // ============ Phase 2: update (temp copy only) ============
    const newCss = Buffer.concat([servedBytes("style.css"), Buffer.from("\n/* sw-update-test: deploy byte change */\n")]);
    fs.writeFileSync(path.join(tmp, "style.css"), newCss);
    const swSource2Served = (await (await fetch(`${origin}/sw.js`)).text()); // still v2 on disk
    fs.writeFileSync(path.join(tmp, "sw.js"), swSource2Served.replace('CACHE_NAME = "firstdle-v2"', `CACHE_NAME = "${SYNTHETIC_NAME}"`));
    const swSource2 = await (await fetch(`${origin}/sw.js`)).text();
    line(swSource2.includes(`CACHE_NAME = "${SYNTHETIC_NAME}"`) && !swSource2.includes('CACHE_NAME = "firstdle-v2"'),
      "phase 2: served copy now carries the synthetic cache name (temp copy only)", SYNTHETIC_NAME);
    line(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8").includes('CACHE_NAME = "firstdle-v2"'),
      "phase 2: the committed repo sw.js is untouched", 'still "firstdle-v2"');

    const w2 = loadWorker(swSource2, caches, realFetch, origin);
    await fireLifecycle(w2, "install");
    const bodies2 = await cacheBodies(caches, SYNTHETIC_NAME);
    line(bodies2.size === 4 && bodies2.get(`${origin}/style.css`)?.equals(newCss) &&
         SHELL.filter((f) => f !== "style.css").every((f) => bodies2.get(`${origin}/${f}`)?.equals(servedBytes(f))),
      "phase 2: new worker precaches the NEW bytes under the new cache name",
      "style.css entry matches the changed served bytes; the other three match the served files");
    line((await caches.keys()).includes("firstdle-v2"), "phase 2: old cache still present before activation (as in a real update)");
    await fireLifecycle(w2, "activate");
    const names2 = (await caches.keys()).sort();
    line(JSON.stringify(names2) === JSON.stringify([SYNTHETIC_NAME, "other-app-v1"].sort()),
      "phase 2: activation deletes the old firstdle-* cache and keeps the new one", names2.join(", "));
    const otherAfter = await cacheBodies(caches, "other-app-v1");
    line(otherAfter.get(`${origin}/other.txt`)?.toString("utf8") === "other app data",
      "phase 2: the other app's cache contents are untouched");
    const cssServed = await fireFetch(w2, `${origin}/style.css`);
    line(cssServed && (await cssServed.text()) === newCss.toString("utf8"),
      "phase 2: a shell fetch after the update is served the NEW bytes from the new cache");
    const idxServed = await fireFetch(w2, `${origin}/index.html`);
    line(idxServed && (await idxServed.text()) === servedBytes("index.html").toString("utf8"),
      "phase 2: index.html fetch is served from the new cache, byte-identical to the served file");
    const passthrough = await fireFetch(w2, `${origin}/tests.html`);
    line(passthrough === null, "phase 2: a non-shell request is not intercepted (no respondWith), as designed");

    // ============ Phase 3: negative — byte-identical re-serve ============
    for (const f of [...SHELL, "sw.js"]) fs.copyFileSync(path.join(ROOT, f), path.join(tmp, f));
    const caches3 = makeCacheStorage(realFetch, origin);
    const other3 = await caches3.open("other-app-v1");
    await other3.put(`${origin}/other.txt`, new FakeResponse(200, Buffer.from("other app data")));
    const swSource3 = await (await fetch(`${origin}/sw.js`)).text();
    line(swSource3 === swSource1, "phase 3: re-served sw.js is byte-identical to phase 1");
    const w3 = loadWorker(swSource3, caches3, realFetch, origin);
    await fireLifecycle(w3, "install");
    await fireLifecycle(w3, "activate");
    const snapshot = JSON.stringify([...(await cacheBodies(caches3, "firstdle-v2"))].map(([k, v]) => [k, v.toString("base64")]).sort());
    const w3b = loadWorker(swSource3, caches3, realFetch, origin); // identical worker again
    await fireLifecycle(w3b, "install");
    await fireLifecycle(w3b, "activate");
    const names3 = (await caches3.keys()).sort();
    const snapshot2 = JSON.stringify([...(await cacheBodies(caches3, "firstdle-v2"))].map(([k, v]) => [k, v.toString("base64")]).sort());
    line(JSON.stringify(names3) === JSON.stringify(["firstdle-v2", "other-app-v1"]) && snapshot === snapshot2,
      "phase 3: byte-identical worker produces no new cache and no content change",
      "cache set and every stored byte identical before and after the identical re-install");

    // ============ Server traffic evidence ============
    const counts = {};
    for (const entry of requestLog) { const p = entry.split(" ")[1]; counts[p] = (counts[p] || 0) + 1; }
    console.log(`server handled ${requestLog.length} real HTTP requests: ` +
      Object.entries(counts).map(([p, n]) => `${p} x${n}`).join(", "));
    const shellGets = SHELL.every((f) => requestLog.some((e) => e === `GET /${f} -> 200 (${servedBytes(f).length} bytes)` || e.startsWith(`GET /${f} -> 200`)));
    line(shellGets, "evidence: every shell file was transferred over real HTTP during precache", "see request counts above");
  } finally {
    if (server) await new Promise((r) => server.close(r));
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`cleanup: temp served copy removed (${tmp}), server closed`);
  }
  console.log(failures === 0 ? "SW UPDATE TEST: ALL PASS" : `SW UPDATE TEST: ${failures} FAILURE(S)`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => { console.error(err); process.exit(1); });
