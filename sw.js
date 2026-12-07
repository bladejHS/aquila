// HYBRID service worker: app shell offline, fonturi în cache la prima folosire.
const V = 'aquila-v45';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/data/program.js', 'js/engine/util.js', 'js/engine/store.js', 'js/engine/engine.js', 'js/engine/coach.js', 'js/ui/timer.js', 'js/ui/charts.js',
  'assets/mark.svg', 'assets/peaks.svg', 'assets/hero.webp', 'assets/hero-full.webp', 'assets/g-hero.webp', 'assets/g-train.webp', 'assets/g-bench.webp', 'assets/grind-logo.png', 'assets/grind-mark.png', 'assets/grunge.png', 'assets/brush.png', 'js/ui/race.js', 'js/ui/motion.js', 'js/engine/xp.js', 'js/data/motivation.js', 'js/data/races.js', 'js/engine/challenges.js', 'js/data/sunday.js', 'js/data/poses.js', 'js/ui/figures.js', 'assets/icon.svg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // rețea întâi (actualizări rapide), cache ca rezervă offline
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
