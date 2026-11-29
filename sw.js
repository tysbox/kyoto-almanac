// Kyoto Almanac Quest — Service Worker (PWA offline support)
// バージョンを上げると古いキャッシュが入れ替わる
const VERSION = 'kaq-v1';
const SHELL = 'kaq-shell-' + VERSION;
const SHELLF = [
  './',
  './kyoto_almanac_quest.html',
  './styles/almanac.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './docs/manual-ja.html',
  './docs/manual-en.html'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL)
      .then((c) => Promise.all(SHELLF.map((f) => c.add(f).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 画面・アセットはネット優先（常に最新）。失敗時のみキャッシュへフォールバック
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const u = new URL(q.url);
  if (u.origin !== location.origin) return; // CDN (Tailwind/Fonts) は素通し

  e.respondWith((async () => {
    const net = fetch(q).then((r) => {
      if (r.ok) {
        const c = caches.open(SHELL);
        c.then((cache) => cache.put(q, r.clone()).catch(() => {}));
      }
      return r;
    }).catch(() => null);
    const r = await Promise.race([net, new Promise((x) => setTimeout(() => x(null), 8000))]).catch(() => null);
    if (r && r.ok) return r;
    const hit = await caches.match(q, { ignoreSearch: true }).catch(() => null);
    if (hit) return hit;
    return new Response('offline', { status: 503 });
  })());
});
