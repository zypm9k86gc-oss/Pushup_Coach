const CACHE = "super-paul-v67";
const CORE = [
  "./push-config.js?v=67",
  "./styles.css?v=67",
  "./app.js?v=67",
  "./coach.js?v=67",
  "./cloud.js?v=67",
  "./coach-report.js?v=67",
  "./manifest.webmanifest?v=67",
  "./icon-192.png?v=67",
  "./favicon-32.png?v=67",
  "./super-paul-icon.svg?v=67",
  "./stretch-calf.svg?v=67",
  "./stretch-quadriceps.svg?v=67",
  "./stretch-hamstring.svg?v=67",
  "./stretch-hip-flexor.svg?v=67",
  "./stretch-glute.svg?v=67",
  "./trainingsplan.json"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", event => {
  const req = event.request;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req, { cache: "no-store" })
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put("./", copy));
          return response;
        })
        .catch(() => caches.match("./").then(r => r || caches.match("./index.html")))
    );
    return;
  }

  const url = new URL(req.url);
  if (req.destination === "image" && ["images.pexels.com","api.army.mil","pub.mdpi-res.com","pmc.ncbi.nlm.nih.gov"].includes(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req);
      try {
        const response = await fetch(req);
        if (response && (response.ok || response.type === "opaque")) {
          await cache.put(req, response.clone());
        }
        return response;
      } catch (error) {
        if (cached) return cached;
        throw error;
      }
    })());
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req, { cache: "no-store" })
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(req, copy));
          }
          return response;
        })
        .catch(() => caches.match(req))
    );
  }
});
