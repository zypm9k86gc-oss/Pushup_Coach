const CACHE = "super-paul-v83";
const CORE = [
  "./",
  "./navigation.js?v=83",
  "./interface.js?v=83",
  "./photos.js?v=83",
  "./system.css?v=83",
  "./personal.js?v=83",
  "./season.js?v=83",
  "./push-config.js?v=83",
  "./styles.css?v=83",
  "./app.js?v=83",
  "./coach.js?v=83",
  "./cloud.js?v=83",
  "./coach-report.js?v=83",
  "./manifest.webmanifest?v=83",
  "./icon-192.png?v=83",
  "./favicon-32.png?v=83",
  "./super-paul-icon.svg?v=83",
  "./stretch-calf.svg?v=83",
  "./stretch-quadriceps.svg?v=83",
  "./stretch-hamstring.svg?v=83",
  "./stretch-hip-flexor.svg?v=83",
  "./stretch-glute.svg?v=83",
  "./trainingsplan.json"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("super-paul-v") && k !== CACHE).map(k => caches.delete(k))))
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
          if(response.ok){const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put("./",copy));}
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
