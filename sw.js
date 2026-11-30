// Firstdle service worker (inc-020; deploy-001 update) — offline app shell.
// [Design sanity-checked with Claude — see the inc-020 report; the
// deploy-001 changes follow the deployment plan's pitfalls 1–2, also
// Claude-consulted — see PLAN-DEPLOY-claude.md.]
//
// VERSIONING RULE: CACHE_NAME carries the version. Any commit that
// changes a shell file (index.html, style.css, script.js, puzzles.json)
// or the manifest/icons MUST bump the version integer here in the same
// commit — changing this file's bytes is what makes browsers check for
// an update, and the new cache name is what busts the old cache.
const CACHE_NAME = "firstdle-v4";

// The complete app shell: exactly the four files the game needs.
// The root document is precached as "./" rather than "index.html":
// hosts may redirect /index.html -> /, and a redirected response in
// the precache breaks cache-served loads (deployment plan, pitfall 2).
// (sw.js itself is never precached; the manifest and icons are loaded
// by the browser/platform and are not needed to play offline.)
const SHELL = ["./", "style.css", "script.js", "puzzles.json"];

// Normalise a URL to its cache key: query strings are ignored, and
// "index.html" maps to its folder URL — so the key for the root
// document is the folder URL itself, exactly the URL the "./"
// precache entry is stored under. (Precache key and match key must
// agree, or the cached document would never be found.)
const toKey = (u) => {
  const x = new URL(u, self.location.href);
  let p = x.pathname;
  if (p.endsWith("/index.html")) p = p.slice(0, -"index.html".length);
  return x.origin + p;
};
const SHELL_KEYS = new Set(SHELL.map(toKey));

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // cache: "reload" bypasses the HTTP cache so a fresh version can
      // never precache stale bytes under the new cache name.
      .then((cache) => cache.addAll(SHELL.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("firstdle-") && k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Cache-first, for the four shell URLs ONLY. Every other request —
// tests.html included — is left completely untouched (no respondWith),
// so this worker can never serve the test page or anything else stale.
// Navigation requests are answered with the cached "./" (the root
// document): this is a single-page app, and serving the precached
// document avoids ever depending on a redirected /index.html response
// (deployment plan, pitfall 2).
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(toKey("./")).then((hit) => hit || fetch(req))
      )
    );
    return;
  }
  const key = toKey(req.url);
  if (!SHELL_KEYS.has(key)) return;
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(key).then((hit) =>
        hit || fetch(req).then((res) => {
          if (res.status === 200 && res.type === "basic") cache.put(key, res.clone());
          return res;
        })
      )
    )
  );
});
