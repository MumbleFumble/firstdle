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

const CACHE_NAME = "firstdle-v66";
const SHELL = ["./", "style.css", "gallery-architecture.css", "script.js", "puzzles.json", "puzzles-v2.json", "images.json", "fonts/source-serif-4-latin-opsz-normal.woff2", "fonts/source-serif-4-latin-opsz-italic.woff2", "sprites.js", "afterhours.js"];
// Exhibit photographs for the deploy date + the next 7 days: every
// photograph the Daily (both schedule segments, merged) and the
// Daily Timeline show on those dates, colour only — the -cy
// cyanotype variants are retired (inc-052) and not precached
// (inc-078). Later exhibits are picked up by the runtime cache-first
// image path below. Generated, never hand-edited: before each
// deploy run `node scripts/precache_window.js <deploy date> --write`
// (rewrites this Window line and the array) and bump CACHE_NAME.
// Window: 2026-12-15 .. 2026-12-22 (134 photographs)
const IMG_PRECACHE = [
  "img/air-conditioning.webp",
  "img/airplane.webp",
  "img/artificial-satellite.webp",
  "img/aspirin.webp",
  "img/atm.webp",
  "img/automobile.webp",
  "img/bakelite.webp",
  "img/barbed-wire.webp",
  "img/barcode.webp",
  "img/barometer.webp",
  "img/bessemer-process.webp",
  "img/bicycle.webp",
  "img/bluetooth.webp",
  "img/braille.webp",
  "img/celluloid.webp",
  "img/compact-disc.webp",
  "img/compound-microscope.webp",
  "img/computer-mouse.webp",
  "img/cotton-gin.webp",
  "img/credit-card.webp",
  "img/cultured-meat.webp",
  "img/dialysis-machine.webp",
  "img/diesel-engine.webp",
  "img/dishwasher.webp",
  "img/dvd.webp",
  "img/dynamic-ram.webp",
  "img/dynamite.webp",
  "img/electromagnet.webp",
  "img/electron-microscope.webp",
  "img/electronic-computer-eniac.webp",
  "img/elevator.webp",
  "img/escalator.webp",
  "img/fax-machine.webp",
  "img/fm-radio.webp",
  "img/franklin-stove.webp",
  "img/frozen-food.webp",
  "img/fuel-cell.webp",
  "img/gas-lighting.webp",
  "img/geiger-counter.webp",
  "img/google-search.webp",
  "img/gps.webp",
  "img/graphene.webp",
  "img/helicopter.webp",
  "img/hot-air-balloon.webp",
  "img/hovercraft.webp",
  "img/hubble-space-telescope.webp",
  "img/hypodermic-syringe.webp",
  "img/induction-motor.webp",
  "img/instant-camera.webp",
  "img/insulin.webp",
  "img/integrated-circuit.webp",
  "img/internal-combustion-engine.webp",
  "img/internet-arpanet.webp",
  "img/iphone.webp",
  "img/jeans.webp",
  "img/jet-engine.webp",
  "img/kevlar.webp",
  "img/large-hadron-collider.webp",
  "img/laser.webp",
  "img/lawn-mower.webp",
  "img/led.webp",
  "img/light-bulb.webp",
  "img/lightning-rod.webp",
  "img/liquid-fuel-rocket.webp",
  "img/lithium-ion-battery.webp",
  "img/marine-chronometer.webp",
  "img/matches.webp",
  "img/mechanical-calculator.webp",
  "img/mechanical-reaper.webp",
  "img/microwave-oven.webp",
  "img/mobile-phone.webp",
  "img/movie-camera.webp",
  "img/mri-scanner.webp",
  "img/mrna-vaccine.webp",
  "img/neon-lamp.webp",
  "img/nuclear-fusion-ignition.webp",
  "img/nuclear-reactor.webp",
  "img/nylon.webp",
  "img/optical-fibre.webp",
  "img/pacemaker.webp",
  "img/parachute.webp",
  "img/pasteurization.webp",
  "img/pendulum-clock.webp",
  "img/penicillin.webp",
  "img/personal-computer.webp",
  "img/phonograph.webp",
  "img/photography.webp",
  "img/piano.webp",
  "img/post-it-note.webp",
  "img/pressure-cooker.webp",
  "img/printing-press.webp",
  "img/quantum-computer.webp",
  "img/radio.webp",
  "img/reusable-rocket.webp",
  "img/revolver.webp",
  "img/safety-lamp.webp",
  "img/safety-pin.webp",
  "img/sewing-machine.webp",
  "img/sextant.webp",
  "img/solar-cell.webp",
  "img/sonar.webp",
  "img/space-shuttle.webp",
  "img/spinning-jenny.webp",
  "img/spinning-mule.webp",
  "img/spreadsheet.webp",
  "img/steam-engine.webp",
  "img/steam-locomotive.webp",
  "img/steam-turbine.webp",
  "img/steamboat.webp",
  "img/stethoscope.webp",
  "img/submarine.webp",
  "img/tabulating-machine.webp",
  "img/tank.webp",
  "img/telegraph.webp",
  "img/telephone.webp",
  "img/telescope.webp",
  "img/television.webp",
  "img/thermometer.webp",
  "img/tin-can.webp",
  "img/traffic-light.webp",
  "img/transistor.webp",
  "img/typewriter.webp",
  "img/vaccination.webp",
  "img/vacuum-cleaner.webp",
  "img/vacuum-tube.webp",
  "img/velcro.webp",
  "img/video-cassette-recorder.webp",
  "img/video-game-console.webp",
  "img/vulcanised-rubber.webp",
  "img/web-browser.webp",
  "img/wi-fi.webp",
  "img/world-wide-web.webp",
  "img/zeppelin.webp",
  "img/zipper.webp"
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
