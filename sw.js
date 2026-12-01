// Firstdle service worker (inc-020; deploy-001; inc-038).
//
// Offline strategy: the app shell (the page, its CSS/JS, the frozen
// schedule and the images.json sidecar) is precached under a
// versioned cache name and served cache-first; exhibit photographs
// for today + the next 7 days are precached from an explicit list,
// and any other photograph under img/ is cached at runtime on first
// use. Everything else (tests.html included) is left to the network.
//
// Versioning rule: any commit that changes a shell file, the
// manifest, the icons or images.json MUST bump the version integer
// in CACHE_NAME below in the same commit, so existing installs pick
// up the new shell. (Replacing an img/ file's bytes also needs a
// bump: precached and runtime-cached copies are keyed by URL.)
//
// Install freshness (deploy-001, plan pitfall 1): the shell is
// fetched atomically with cache: "reload" so an update never mixes
// files from two deploys, and activation deletes only this app's
// superseded firstdle-* caches — never other origins' or apps'
// caches. Image precaching is best-effort per file: a missing
// photograph must never fail the shell install.

const CACHE_NAME = "firstdle-v10";
const SHELL = ["./", "style.css", "script.js", "puzzles.json", "images.json"];
// Exhibit photographs for 2026-11-30 .. 2026-12-07 (today + 7 days
// from the inc-038 batch), generated from puzzles.json + images.json.
const IMG_PRECACHE = [
  "img/air-conditioning.webp",
  "img/air-conditioning-cy.webp",
  "img/airplane.webp",
  "img/airplane-cy.webp",
  "img/automobile.webp",
  "img/automobile-cy.webp",
  "img/bicycle.webp",
  "img/bicycle-cy.webp",
  "img/credit-card.webp",
  "img/credit-card-cy.webp",
  "img/helicopter.webp",
  "img/helicopter-cy.webp",
  "img/hot-air-balloon.webp",
  "img/hot-air-balloon-cy.webp",
  "img/internet-arpanet.webp",
  "img/internet-arpanet-cy.webp",
  "img/laser.webp",
  "img/laser-cy.webp",
  "img/light-bulb.webp",
  "img/light-bulb-cy.webp",
  "img/microwave-oven.webp",
  "img/microwave-oven-cy.webp",
  "img/mobile-phone.webp",
  "img/mobile-phone-cy.webp",
  "img/personal-computer.webp",
  "img/personal-computer-cy.webp",
  "img/phonograph.webp",
  "img/phonograph-cy.webp",
  "img/printing-press.webp",
  "img/printing-press-cy.webp",
  "img/radio.webp",
  "img/radio-cy.webp",
  "img/sewing-machine.webp",
  "img/sewing-machine-cy.webp",
  "img/steam-engine.webp",
  "img/steam-engine-cy.webp",
  "img/steam-locomotive.webp",
  "img/steam-locomotive-cy.webp",
  "img/telegraph.webp",
  "img/telegraph-cy.webp",
  "img/telephone.webp",
  "img/telephone-cy.webp",
  "img/telescope.webp",
  "img/telescope-cy.webp",
  "img/television.webp",
  "img/television-cy.webp",
  "img/transistor.webp",
  "img/transistor-cy.webp",
  "img/typewriter.webp",
  "img/typewriter-cy.webp",
  "img/video-game-console.webp",
  "img/video-game-console-cy.webp",
  "img/world-wide-web.webp",
  "img/world-wide-web-cy.webp",
  "img/iphone.webp",
  "img/iphone-cy.webp",
];

// Cache keys are scope-relative: the app is served from the root of
// its origin in production and from a subpath in some dev setups, so
// every comparison goes through toKey(), which maps a URL (or a
// shell entry) to the path below the worker's scope. The root
// document is keyed by its folder URL, matching the "./" entry
// precached from SHELL (deploy-001, plan pitfall 2: an "index.html"
// key would never be hit by a navigation to the folder).
function toKey(url) {
  const scope = new URL("./", self.location.href).pathname;
  let path = new URL(url, self.location.href).pathname;
  if (path.startsWith(scope)) path = path.slice(scope.length);
  if (path === "" || path.endsWith("/")) return "./";
  if (path === "index.html" || path.endsWith("/index.html")) return "./";
  return path;
}
const SHELL_KEYS = new Set(SHELL);
function isImageKey(key) {
  return key.startsWith("img/") && key.endsWith(".webp");
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })));
    await Promise.all(IMG_PRECACHE.map(async (u) => {
      try {
        const resp = await fetch(new Request(u, { cache: "reload" }));
        if (resp && resp.status === 200) await cache.put(new Request(u), resp);
      } catch (_) { /* one missing photo never blocks the shell */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((n) => n.startsWith("firstdle-") && n !== CACHE_NAME)
      .map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const key = toKey(request.url);
  // Navigation requests are answered with the precached root
  // document: the app is a single page, and a deep link or a
  // trailing-slash variant must not 404 offline (deploy-001).
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(toKey("./"));
      return hit || fetch(request);
    })());
    return;
  }
  if (!SHELL_KEYS.has(key) && !isImageKey(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const hit = await cache.match(key);
    if (hit) return hit;
    const resp = await fetch(request);
    if (resp && resp.status === 200 && resp.type === "basic") {
      try { await cache.put(key, resp.clone()); } catch (_) {}
    }
    return resp;
  })());
});
