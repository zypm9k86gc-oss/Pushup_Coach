const CACHE = "super-paul-v80";
const CORE = [
  "./",
  "./navigation.js?v=80",
  "./interface.js?v=80",
  "./photos.js?v=80",
  "./system.css?v=80",
  "./personal.js?v=80",
  "./season.js?v=80",
  "./push-config.js?v=80",
  "./styles.css?v=80",
  "./app.js?v=80",
  "./coach.js?v=80",
  "./cloud.js?v=80",
  "./coach-report.js?v=80",
  "./manifest.webmanifest?v=80",
  "./icon-192.png?v=80",
  "./favicon-32.png?v=80",
  "./super-paul-icon.svg?v=80",
  "./stretch-calf.svg?v=80",
  "./stretch-quadriceps.svg?v=80",
  "./stretch-hamstring.svg?v=80",
  "./stretch-hip-flexor.svg?v=80",
  "./stretch-glute.svg?v=80",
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
