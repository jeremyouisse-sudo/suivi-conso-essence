/* Cache de l'application. Les appels au modèle ne passent jamais par ici. */
const CACHE = "carnet-pleins-v2";
const FICHIERS = ["./","./index.html","./tdb.js","./donnees.js","./lecture.js","./app.js",
  "./manifest.json","./icon-192.png","./icon-512.png","./icon-180.png"];
self.addEventListener("install", e =>
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(()=> self.skipWaiting())));
self.addEventListener("activate", e =>
  e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x !== CACHE).map(x => caches.delete(x))))
    .then(()=> self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if(e.request.method !== "GET" || u.origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(rep => {
    if(rep.ok){ const c = rep.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
    return rep;
  }).catch(()=> caches.match("./index.html"))));
});
