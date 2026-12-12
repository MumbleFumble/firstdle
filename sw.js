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

const CACHE_NAME = "firstdle-v47";
const SHELL = ["./", "style.css", "gallery-architecture.css", "script.js", "puzzles.json", "puzzles-v2.json", "images.json", "fonts/source-serif-4-latin-opsz-normal.woff2", "fonts/source-serif-4-latin-opsz-italic.woff2", "sprites.js", "afterhours.js"];
// Exhibit photographs for the current daily window,
// 2026-12-02..2026-12-09 across both schedule segments (First
// and Last), colour + cyanotype (inc-038; window regenerated
// inc-051 — regenerate when the window moves; later exhibits
// are picked up by the runtime cache-first image path below).
const IMG_PRECACHE = [
  "img/3d-printing.webp",
  "img/3d-printing-cy.webp",
  "img/air-conditioning.webp",
  "img/air-conditioning-cy.webp",
  "img/airplane.webp",
  "img/airplane-cy.webp",
  "img/artificial-satellite.webp",
  "img/artificial-satellite-cy.webp",
  "img/aspirin.webp",
  "img/aspirin-cy.webp",
  "img/atm.webp",
  "img/atm-cy.webp",
  "img/atomic-clock.webp",
  "img/atomic-clock-cy.webp",
  "img/audio-cassette.webp",
  "img/audio-cassette-cy.webp",
  "img/automobile.webp",
  "img/automobile-cy.webp",
  "img/bakelite.webp",
  "img/bakelite-cy.webp",
  "img/band-aid.webp",
  "img/band-aid-cy.webp",
  "img/barbed-wire.webp",
  "img/barbed-wire-cy.webp",
  "img/barcode.webp",
  "img/barcode-cy.webp",
  "img/barometer.webp",
  "img/barometer-cy.webp",
  "img/bicycle.webp",
  "img/bicycle-cy.webp",
  "img/bluetooth.webp",
  "img/bluetooth-cy.webp",
  "img/braille.webp",
  "img/braille-cy.webp",
  "img/bunsen-burner.webp",
  "img/bunsen-burner-cy.webp",
  "img/celluloid.webp",
  "img/celluloid-cy.webp",
  "img/compact-disc.webp",
  "img/compact-disc-cy.webp",
  "img/compound-microscope.webp",
  "img/compound-microscope-cy.webp",
  "img/computer-mouse.webp",
  "img/computer-mouse-cy.webp",
  "img/credit-card.webp",
  "img/credit-card-cy.webp",
  "img/cultured-meat.webp",
  "img/cultured-meat-cy.webp",
  "img/dialysis-machine.webp",
  "img/dialysis-machine-cy.webp",
  "img/diesel-engine.webp",
  "img/diesel-engine-cy.webp",
  "img/dishwasher.webp",
  "img/dishwasher-cy.webp",
  "img/dvd.webp",
  "img/dvd-cy.webp",
  "img/dynamic-ram.webp",
  "img/dynamic-ram-cy.webp",
  "img/electric-generator.webp",
  "img/electric-generator-cy.webp",
  "img/electromagnet.webp",
  "img/electromagnet-cy.webp",
  "img/electron-microscope.webp",
  "img/electron-microscope-cy.webp",
  "img/electronic-computer-eniac.webp",
  "img/electronic-computer-eniac-cy.webp",
  "img/elevator.webp",
  "img/elevator-cy.webp",
  "img/escalator.webp",
  "img/escalator-cy.webp",
  "img/fm-radio.webp",
  "img/fm-radio-cy.webp",
  "img/franklin-stove.webp",
  "img/franklin-stove-cy.webp",
  "img/frozen-food.webp",
  "img/frozen-food-cy.webp",
  "img/fuel-cell.webp",
  "img/fuel-cell-cy.webp",
  "img/gas-lighting.webp",
  "img/gas-lighting-cy.webp",
  "img/geiger-counter.webp",
  "img/geiger-counter-cy.webp",
  "img/google-search.webp",
  "img/google-search-cy.webp",
  "img/gps.webp",
  "img/gps-cy.webp",
  "img/graphene.webp",
  "img/graphene-cy.webp",
  "img/helicopter.webp",
  "img/helicopter-cy.webp",
  "img/hot-air-balloon.webp",
  "img/hot-air-balloon-cy.webp",
  "img/hovercraft.webp",
  "img/hovercraft-cy.webp",
  "img/hubble-space-telescope.webp",
  "img/hubble-space-telescope-cy.webp",
  "img/hypodermic-syringe.webp",
  "img/hypodermic-syringe-cy.webp",
  "img/induction-motor.webp",
  "img/induction-motor-cy.webp",
  "img/instant-camera.webp",
  "img/instant-camera-cy.webp",
  "img/insulin.webp",
  "img/insulin-cy.webp",
  "img/integrated-circuit.webp",
  "img/integrated-circuit-cy.webp",
  "img/internal-combustion-engine.webp",
  "img/internal-combustion-engine-cy.webp",
  "img/internet-arpanet.webp",
  "img/internet-arpanet-cy.webp",
  "img/iphone.webp",
  "img/iphone-cy.webp",
  "img/jeans.webp",
  "img/jeans-cy.webp",
  "img/jet-engine.webp",
  "img/jet-engine-cy.webp",
  "img/large-hadron-collider.webp",
  "img/large-hadron-collider-cy.webp",
  "img/laser.webp",
  "img/laser-cy.webp",
  "img/lawn-mower.webp",
  "img/lawn-mower-cy.webp",
  "img/led.webp",
  "img/led-cy.webp",
  "img/light-bulb.webp",
  "img/light-bulb-cy.webp",
  "img/liquid-fuel-rocket.webp",
  "img/liquid-fuel-rocket-cy.webp",
  "img/marine-chronometer.webp",
  "img/marine-chronometer-cy.webp",
  "img/mechanical-calculator.webp",
  "img/mechanical-calculator-cy.webp",
  "img/mechanical-reaper.webp",
  "img/mechanical-reaper-cy.webp",
  "img/microwave-oven.webp",
  "img/microwave-oven-cy.webp",
  "img/mobile-phone.webp",
  "img/mobile-phone-cy.webp",
  "img/movie-camera.webp",
  "img/movie-camera-cy.webp",
  "img/mri-scanner.webp",
  "img/mri-scanner-cy.webp",
  "img/mrna-vaccine.webp",
  "img/mrna-vaccine-cy.webp",
  "img/neon-lamp.webp",
  "img/neon-lamp-cy.webp",
  "img/nuclear-reactor.webp",
  "img/nuclear-reactor-cy.webp",
  "img/nylon.webp",
  "img/nylon-cy.webp",
  "img/optical-fibre.webp",
  "img/optical-fibre-cy.webp",
  "img/pacemaker.webp",
  "img/pacemaker-cy.webp",
  "img/parachute.webp",
  "img/parachute-cy.webp",
  "img/pasteurization.webp",
  "img/pasteurization-cy.webp",
  "img/penicillin.webp",
  "img/penicillin-cy.webp",
  "img/personal-computer.webp",
  "img/personal-computer-cy.webp",
  "img/phonograph.webp",
  "img/phonograph-cy.webp",
  "img/photocopier.webp",
  "img/photocopier-cy.webp",
  "img/photography.webp",
  "img/photography-cy.webp",
  "img/radio.webp",
  "img/radio-cy.webp",
  "img/reusable-rocket.webp",
  "img/reusable-rocket-cy.webp",
  "img/revolver.webp",
  "img/revolver-cy.webp",
  "img/safety-lamp.webp",
  "img/safety-lamp-cy.webp",
  "img/sewing-machine.webp",
  "img/sewing-machine-cy.webp",
  "img/solar-cell.webp",
  "img/solar-cell-cy.webp",
  "img/sonar.webp",
  "img/sonar-cy.webp",
  "img/spinning-jenny.webp",
  "img/spinning-jenny-cy.webp",
  "img/spreadsheet.webp",
  "img/spreadsheet-cy.webp",
  "img/steam-engine.webp",
  "img/steam-engine-cy.webp",
  "img/steam-locomotive.webp",
  "img/steam-locomotive-cy.webp",
  "img/tank.webp",
  "img/tank-cy.webp",
  "img/telegraph.webp",
  "img/telegraph-cy.webp",
  "img/telephone.webp",
  "img/telephone-cy.webp",
  "img/telescope.webp",
  "img/telescope-cy.webp",
  "img/television.webp",
  "img/television-cy.webp",
  "img/thermometer.webp",
  "img/thermometer-cy.webp",
  "img/tin-can.webp",
  "img/tin-can-cy.webp",
  "img/traffic-light.webp",
  "img/traffic-light-cy.webp",
  "img/transistor.webp",
  "img/transistor-cy.webp",
  "img/typewriter.webp",
  "img/typewriter-cy.webp",
  "img/vacuum-tube.webp",
  "img/vacuum-tube-cy.webp",
  "img/video-game-console.webp",
  "img/video-game-console-cy.webp",
  "img/vulcanised-rubber.webp",
  "img/vulcanised-rubber-cy.webp",
  "img/web-browser.webp",
  "img/web-browser-cy.webp",
  "img/wi-fi.webp",
  "img/wi-fi-cy.webp",
  "img/world-wide-web.webp",
  "img/world-wide-web-cy.webp",
  "img/zipper.webp",
  "img/zipper-cy.webp"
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
    const superseded = names.filter((n) => n.startsWith("firstdle-") && n !== CACHE_NAME);
    await Promise.all(superseded.map((n) => caches.delete(n)));
    await self.clients.claim();
    // Worker-side rescue (inc-046): only when this activation
    // genuinely replaced an older version. A first install deletes
    // nothing and navigates nobody.
    if (superseded.length > 0) await rescueStaleClients();
  })());
});

// --- Worker-side update rescue (inc-046) ---
// Page-side reload hooks (inc-040/045) only exist on healthy page
// builds. A client running an old or broken build can sit on a
// stale shell while its worker updates silently behind it, so the
// guarantee also lives here: on a genuine version change, open
// window clients are given a short window to handle the update
// themselves, and any client that neither acknowledges nor goes
// away is navigated back to its own URL by the worker.
//
// Dedupe (design reviewed with Claude, inc-046): healthy current
// builds acknowledge the notice below through the worker's
// "message" event — "my own hooks are handling this" — and are
// never navigated. A client that reloads itself or closes
// disappears from the second matchAll and is likewise left alone.
// Only a client that is still open, still on the same client id,
// and silent after the grace window is navigated. The navigate is
// fired WITHOUT awaiting it: a navigation fetch is held until
// activation completes, so awaiting it inside waitUntil would
// deadlock. The target URL carries an fdv query marker (a bare
// #hash would make navigate() a same-document no-op — Firstdle
// mode hash) while preserving the client's own hash. Navigating
// an uncontrolled client, or on a browser without
// WindowClient.navigate (feature-detected; some Safari builds
// reject), fails silently — those clients keep the page-hook path
// and the next launch.
const UPDATE_RESCUE_DELAY_MS = 1000;
const ackedClientIds = new Set();
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "firstdle-update-ack" && event.source && event.source.id) {
    ackedClientIds.add(event.source.id);
  }
});
async function rescueStaleClients() {
  if (!self.clients || typeof self.clients.matchAll !== "function") return;
  let before;
  try { before = await self.clients.matchAll({ type: "window", includeUncontrolled: true }); }
  catch (_) { return; }
  if (!before.length) return;
  const snapshot = new Map(before.map((c) => [c.id, c]));
  for (const client of before) {
    try { client.postMessage({ type: "firstdle-update-available", version: CACHE_NAME }); } catch (_) {}
  }
  await new Promise((resolve) => setTimeout(resolve, UPDATE_RESCUE_DELAY_MS));
  let after;
  try { after = await self.clients.matchAll({ type: "window", includeUncontrolled: true }); }
  catch (_) { return; }
  const stillOpen = new Set(after.map((c) => c.id));
  for (const [id, client] of snapshot) {
    if (ackedClientIds.has(id) || !stillOpen.has(id)) continue;
    if (typeof client.navigate !== "function") continue;
    try {
      const target = new URL(client.url);
      target.searchParams.set("fdv", CACHE_NAME.replace("firstdle-", ""));
      const nav = client.navigate(target.href);
      if (nav && typeof nav.catch === "function") nav.catch(() => {});
    } catch (_) { /* an un-navigable client is left to its next launch */ }
  }
}

// Discovery assist (inc-046): a long-lived tab that never
// navigates may never trigger a browser update check, so the
// activate-side rescue never gets a chance to run. Runtime fetches
// (photographs not yet cached are the common case) poke a
// throttled registration.update() — at most once an hour per
// worker lifetime; the timestamp resets when the worker restarts,
// which only ever makes the check slightly eager, never absent.
let lastUpdateCheck = 0;

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const now = Date.now();
  if (now - lastUpdateCheck > 60 * 60 * 1000 && self.registration && typeof self.registration.update === "function") {
    lastUpdateCheck = now;
    try {
      const p = self.registration.update();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch (_) { /* update checks are best-effort */ }
  }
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
