/* 離線快取 v2：本體「網路優先但最多等 3 秒」，慢或失敗就用快取；只快取成功的回應。
   地圖框架（Leaflet）預先快取；地圖圖磚看過的會留下，沒看過的離線時是空白。 */
const V = "hkmo2-v22";
const TILES = "hkmo2-tiles";
const SHELL = ["./", "./index.html", "./style.css", "./tokens.css", "./base.css", "./app.js", "./data.js", "./map.js", "./sync.js", "./lib/leaflet.js", "./lib/leaflet.css", "./manifest.webmanifest", "./icons/icon-192.png"];
const EXTRA = [];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(async c => {
    await c.addAll(SHELL);
    await Promise.all(EXTRA.map(u => fetch(u, { mode: "cors" }).then(r => r.ok && c.put(u, r)).catch(() => {})));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const withTimeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("timeout")), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin) {
    e.respondWith(withTimeout(fetch(new Request(e.request.url, { cache: "no-cache" })), 3000).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("./index.html"))));
  } else if (/tile\.openstreetmap\.org$/.test(u.host)) {
    e.respondWith(caches.open(TILES).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => Response.error()))));
  } else if (/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.host)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; })));
  }
});
