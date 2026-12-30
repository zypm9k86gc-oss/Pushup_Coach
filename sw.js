const CACHE = "super-paul-v94beta2.1";
const CORE = [
  "./",
  "./beta.css?v=94beta",
  "./beta2.js?v=94beta2",
  "./apple.css?v=94beta2.1",
  "./wording.js?v=94beta2.1",
  "./navigation.js?v=94",
  "./interface.js?v=88",
  "./photos.js?v=84",
  "./system.css?v=94",
  "./personal.js?v=84",
  "./season.js?v=84",
  "./push-config.js?v=84",
  "./styles.css?v=84",
  "./app.js?v=94",
  "./coach.js?v=84",
  "./cloud.js?v=92",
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

// The offline document and versioned assets are installed as a single release.
// Never add arbitrary URLs, authentication redirects or personal files.
const assets = new Set(CORE.filter(path=>path.includes("?v=")).map(path=>new URL(path,self.registration.scope).href));
const photos = new Set(["images.pexels.com","api.army.mil","pub.mdpi-res.com","pmc.ncbi.nlm.nih.gov"]);
self.addEventListener("fetch", event => {
  const req=event.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin===self.location.origin&&req.mode==="navigate"){
    event.respondWith((async()=>{
      let response;
      try{
        response=await fetch(req,{cache:"no-cache"});
        if(response.status<500)return response;
      }catch{}
      const fallback=await caches.match("./",{cacheName:CACHE});
      return fallback||response||Response.error();
    })());
    return;
  }
  const image=req.destination==="image"&&photos.has(url.hostname);
  if(!image&&!assets.has(url.href)&&url.href!==new URL("trainingsplan.json",self.registration.scope).href)return;
  event.respondWith((async()=>{
    let cache;
    try{
      cache=await caches.open(CACHE);
      const hit=await cache.match(req);
      if(hit)return hit;
    }catch{}
    const res=await fetch(req);
    if(cache&&image&&(res.ok||res.type==="opaque")){
      try{await cache.put(req,res.clone());}catch{}
    }
    return res;
  })());
});
