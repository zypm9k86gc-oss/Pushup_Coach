const CACHE = "super-paul-v82";
const CORE = [
  "./",
  "./navigation.js?v=82",
  "./interface.js?v=82",
  "./photos.js?v=82",
  "./system.css?v=82",
  "./personal.js?v=82",
  "./season.js?v=82",
  "./push-config.js?v=82",
  "./styles.css?v=82",
  "./app.js?v=82",
  "./coach.js?v=82",
  "./cloud.js?v=82",
  "./coach-report.js?v=82",
  "./manifest.webmanifest?v=82",
  "./icon-192.png?v=82",
  "./favicon-32.png?v=82",
  "./super-paul-icon.svg?v=82",
  "./stretch-calf.svg?v=82",
  "./stretch-quadriceps.svg?v=82",
  "./stretch-hamstring.svg?v=82",
  "./stretch-hip-flexor.svg?v=82",
  "./stretch-glute.svg?v=82",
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
