// Firstdle KILL-SWITCH service worker (inc-023) — NOT registered, NOT deployed.
//
// Purpose: the emergency off-switch if a bad Firstdle service worker ever
// ships. A cache-first worker can otherwise keep serving a broken shell
// to installed users indefinitely; this worker removes it.
//
// HOW TO DEPLOY (a future, deliberate deploy decision — not done here):
// serve this file's contents at the sw.js URL (replace sw.js with it,
// byte for byte). Browsers checking for a worker update will fetch it
// (its bytes differ from the shipped worker), install it, and on
// activation it:
//   1. deletes EVERY cache whose name starts with "firstdle-",
//   2. unregisters itself (self.registration.unregister()), so no
//      Firstdle worker controls pages any more,
//   3. claims existing clients so open pages reload under network
//      control immediately.
// It registers NO fetch handler, so it never intercepts a request:
// while it is briefly in control, everything passes through to the
// network. It does not touch localStorage — players' saved Daily
// history (firstdle.daily.* keys) survives a kill-switch deployment.
// After it has run, a fixed worker can be shipped again as sw.js in
// the normal way (with a fresh CACHE_NAME bump).

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names.filter((name) => name.startsWith("firstdle-")).map((name) => caches.delete(name))
    );
    await self.registration.unregister();
    await self.clients.claim();
  })());
});

// Deliberately no "fetch" listener: network passthrough only.
