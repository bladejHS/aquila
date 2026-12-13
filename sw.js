// HYBRID service worker: the app shell works offline; fonts are cached on first use.
const V = 'hybrid-v78';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/data/program.js', 'js/data/races.js', 'js/data/sunday.js', 'js/data/poses.js',
  'js/engine/util.js', 'js/engine/store.js', 'js/engine/engine.js', 'js/engine/challenges.js', 'js/engine/readiness.js', 'js/engine/feed.js', 'js/engine/cloud.js', 'js/engine/track.js', 'js/ui/fx.js', 'js/ui/anatomy.js', 'js/ui/hybrid-chart.js', 'js/ui/skin.js', 'js/ui/timer.js', 'js/ui/charts.js', 'js/ui/race.js', 'js/ui/figures.js',
  'assets/icon.svg', 'assets/mark.svg', 'assets/topo.svg', 'assets/img/ops-night.jpg', 'assets/img/ops-helmet.jpg', 'assets/img/ops-cqb.jpg', 'assets/img/ops-water.jpg', 'assets/img/ops-air.jpg', 'assets/img/ops-door.jpg', 'assets/img/ops-watch.jpg', 'assets/img/op-g1.jpg', 'assets/img/op-g2.jpg', 'assets/img/op-g3.jpg', 'assets/img/op-g4.jpg', 'assets/img/op-g5.jpg', 'assets/img/op-g6.jpg', 'assets/img/op-g7.jpg', 'assets/img/op-g8.jpg', 'assets/img/op-g9.jpg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // network first so updates arrive quickly; the cache is the offline fallback
    const net = new Promise((res, rej) => { const t = setTimeout(rej, 3500); fetch(e.request).then((r) => { clearTimeout(t); res(r); }, rej); });
    const fallback = () => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()));
    e.respondWith(net.then((r) => {
      if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then((ca) => ca.put(e.request, c))); }
      return r;
    }).catch(fallback));
  } else if (/fonts\.(googleapis|gstatic)\.com/.test(u.host)) {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); e.waitUntil(caches.open(V).then((ca) => ca.put(e.request, c))); } return res; })));
  }
});
