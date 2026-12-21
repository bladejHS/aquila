// HYBRID service worker: the app shell works offline; fonts are cached on first use.
const V = 'hybrid-v103';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/data/program.js', 'js/data/races.js', 'js/data/sunday.js', 'js/data/poses.js',
  'js/engine/util.js', 'js/engine/store.js', 'js/engine/engine.js', 'js/engine/challenges.js', 'js/engine/readiness.js', 'js/engine/feed.js', 'js/engine/cloud.js', 'js/engine/track.js', 'js/engine/coach.js', 'js/engine/tools.js', 'js/data/quotes.js', 'js/data/sports.js', 'js/data/glossary.js', 'js/ui/fx.js', 'js/ui/anatomy.js', 'js/ui/hybrid-chart.js', 'js/ui/timer.js', 'js/ui/charts.js', 'js/ui/race.js', 'js/ui/figures.js', 'js/ui/inline-timer.js', 'js/data/drill-poses.js', 'js/data/drill-guide.js', 'js/ui/drill-guide.js',
  'assets/icon.svg', 'assets/mark.svg', 'assets/topo.svg', 'assets/img/ops-night.jpg', 'assets/img/ops-helmet.jpg', 'assets/img/ops-cqb.jpg', 'assets/img/ops-water.jpg', 'assets/img/ops-air.jpg', 'assets/img/ops-door.jpg', 'assets/img/ops-watch.jpg', 'assets/img/today.jpg', 'assets/img/op-g1.jpg', 'assets/img/op-g2.jpg', 'assets/img/op-g3.jpg', 'assets/img/op-g4.jpg', 'assets/img/op-g5.jpg', 'assets/img/op-g6.jpg', 'assets/img/op-g7.jpg', 'assets/img/op-g8.jpg', 'assets/img/op-g9.jpg', 'assets/img/op-g10.jpg', 'assets/img/op-g11.jpg', 'assets/img/op-g12.jpg', 'assets/img/op-g13.jpg', 'assets/img/op-g14.jpg', 'assets/img/op-g15.jpg', 'assets/img/op-g16.jpg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png', 'manifest.webmanifest'];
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

// Rest and countdown alarms: the page sends the end time; the worker waits and notifies only if no window is in view.
const alarms = {};
self.addEventListener('message', (e) => {
  const d = e.data; if (!d || d.type !== 'alarm') return;
  alarms[d.id] = d.at;
  if (!d.at) return;
  const wait = Math.max(0, d.at - Date.now());
  e.waitUntil(new Promise((r) => setTimeout(r, wait)).then(async () => {
    if (alarms[d.id] !== d.at) return;
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (wins.some((w) => w.visibilityState === 'visible')) return;
    if (Notification.permission !== 'granted') return;
    await self.registration.showNotification(d.title, { body: d.body, tag: `hybrid-${d.id}`, renotify: true, vibrate: [200, 100, 200], icon: 'assets/icons/icon-192.png' });
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => (ws[0] ? ws[0].focus() : self.clients.openWindow('./'))));
});
