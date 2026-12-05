/* Journey Folder offline shell for master device.
 * Caches app shell only, not trip data.
 * New versions wait until the editor confirms SKIP_WAITING. */
const CACHE = "jf-shell-v2";
const PRECACHE = ["/", "/glance/", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE).catch(() => undefined)),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req);
      try {
        const res = await fetch(req);
        if (res.ok) {
          await cache.put(req, res.clone());
        }
        return res;
      } catch {
        if (cached) return cached;
        if (req.mode === "navigate") {
          const fallback =
            (await cache.match("/")) || (await cache.match("/glance/"));
          if (fallback) return fallback;
        }
        throw new Error("offline");
      }
    }),
  );
});
