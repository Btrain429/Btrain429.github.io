// Fit AI offline support. The page always comes fresh from the network when online;
// clips and icons are cached. Bump VERSION on every deploy so phones pick up the new app.
const VERSION = "fitai-v20";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const isPage = e.request.mode === "navigate" || /\/(index\.html)?$/.test(u.pathname) || u.pathname.endsWith(".webmanifest");
  if (isPage) {
    // skip the browser's HTTP cache too (GitHub Pages caches pages for 10 minutes)
    e.respondWith(fetch(u.href, { cache: "no-store" }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(u.pathname.endsWith(".webmanifest") ? "manifest.webmanifest" : "index.html", copy)); }
      return r;
    }).catch(() => caches.match(u.pathname.endsWith(".webmanifest") ? "manifest.webmanifest" : "index.html")));
    return;
  }
  if (e.request.headers.has("range")) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return r;
  })));
});
