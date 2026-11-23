/* Athwala – offline cache. Pages load instantly on repeat visits; new files are picked up in the background.
   Bump VERSION when you deploy big changes. */
const VERSION = "athwala-v1";
const SHELL = [
  "./", "index.html", "jobs.html", "worker.html", "login.html", "admin.html", "manifest.json", "icons/icon.svg",
  "css/style.css", "js/config.js", "js/db.js", "js/db-local.js", "js/db-firebase.js", "js/i18n.js", "js/common.js",
  "js/categories.js", "js/map.js", "js/home.js", "js/jobs.js", "js/worker.js", "js/login.js", "js/admin.js"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Own files: serve from cache, refresh in background (stale-while-revalidate). Everything else: network. */
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
