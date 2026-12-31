// Kyoto Almanac Quest — Service Worker (PWA offline support)
// バージョンを上げると古いキャッシュが入れ替わる
const VERSION = 'kaq-v3';
const SHELL = 'kaq-shell-' + VERSION;
const SHELLF = [
  './index.html',
  './kyoto_almanac_quest.html',
  './styles/almanac.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './docs/manual-ja.html',
  './docs/manual-en.html',
  './vendor/tailwindcss.js',
  './vendor/fonts.css',
  './vendor/fonts/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFBEj75s.ttf',
  './vendor/fonts/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFCMj75s.ttf',
  './vendor/fonts/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFM8k75s.ttf',
  './vendor/fonts/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFPYk75s.ttf',
  './vendor/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf',
  './vendor/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYMZg.ttf',
  './vendor/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fMZg.ttf',
  './vendor/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf',
  './vendor/fonts/xn71YHs72GKoTvER4Gn3b5eMRtWGkp6o7MjQ2bwDOubA.ttf',
  './vendor/fonts/xn71YHs72GKoTvER4Gn3b5eMRtWGkp6o7MjQ2bzWPebA.ttf',
  './vendor/fonts/xn71YHs72GKoTvER4Gn3b5eMRtWGkp6o7MjQ2bzvPebA.ttf'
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

  const isNavigation = q.mode === 'navigate';
  const acceptHeader = q.headers.get('accept') || '';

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
    
    // ナビゲーションリクエストの場合は index.html を返す（SPA的挙動）
    if (isNavigation) {
      const indexHit = await caches.match('./index.html', { ignoreSearch: true }).catch(() => null);
      if (indexHit) return indexHit;
    }
    
    return new Response('offline', { status: 503 });
  })());
});
