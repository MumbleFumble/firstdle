// Firstdle service worker (inc-020) — offline app shell.
// [Design sanity-checked with Claude — see the inc-020 report.]
//
// VERSIONING RULE: CACHE_NAME carries the version. Any commit that
// changes a shell file (index.html, style.css, script.js, puzzles.json)
// or the manifest/icons MUST bump the version integer here in the same
// commit — changing this file's bytes is what makes browsers check for
// an update, and the new cache name is what busts the old cache.
const CACHE_NAME = "firstdle-v2";

// The complete app shell: exactly the four files the game needs.
// (sw.js itself is never precached; the manifest and icons are loaded
// by the browser/platform and are not needed to play offline.)
const SHELL = ["index.html", "style.css", "script.js", "puzzles.json"];

// Normalise a URL to its cache key: query strings are ignored, and the
// folder URL ("./", "/") maps to index.html.
const toKey = (u) => {
  const x = new URL(u, self.location.href);
  let p = x.pathname;
  if (p.endsWith("/")) p += "index.html";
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
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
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
