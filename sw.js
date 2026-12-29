const CACHE = "super-paul-v88";
const CORE = [
  "./",
  "./navigation.js?v=87",
  "./interface.js?v=88",
  "./photos.js?v=84",
  "./system.css?v=88",
  "./personal.js?v=84",
  "./season.js?v=84",
  "./push-config.js?v=84",
  "./styles.css?v=84",
  "./app.js?v=88",
  "./coach.js?v=84",
  "./cloud.js?v=86",
  "./coach-report.js?v=84",
  "./manifest.webmanifest?v=87",
  "./icon-180.png?v=87",
  "./icon-512.png?v=87",
  "./icon-192.png?v=87",
  "./favicon-32.png?v=87",
  "./super-paul-icon.svg?v=87",
  "./stretch-calf.svg?v=84",
  "./stretch-quadriceps.svg?v=84",
  "./stretch-hamstring.svg?v=84",
  "./stretch-hip-flexor.svg?v=84",
  "./stretch-glute.svg?v=84",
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
