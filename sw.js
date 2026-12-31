// Kyoto Almanac Quest — Service Worker (PWA offline support)
// バージョンを上げると古いキャッシュが入れ替わる
const VERSION = 'kaq-v4';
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

// Stale-While-Revalidate: キャッシュから即座に返し、裏でネットワーク更新
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const u = new URL(q.url);
  if (u.origin !== location.origin) return; // 外部オリジンは素通し

  const isNavigation = q.mode === 'navigate';

  e.respondWith((async () => {
    const cache = await caches.open(SHELL);
    const cached = await cache.match(q, { ignoreSearch: true });

    // ネットワークで更新を試みる（失敗してもキャッシュがあればOK）
    const netPromise = fetch(q).then((r) => {
      if (r.ok) {
        cache.put(q, r.clone()).catch(() => {});
      }
      return r;
    }).catch(() => null);

    // キャッシュがあれば即座に返す（stale）
    if (cached) {
      // 背景でネットワーク更新を開始（結果は無視）
      netPromise.catch(() => {});
      return cached;
    }

    // キャッシュになければネットワークを待つ（最大8秒）
    const net = await Promise.race([
      netPromise,
      new Promise((resolve) => setTimeout(() => resolve(null), 8000))
    ]).catch(() => null);

    if (net && net.ok) return net;

    // ナビゲーションなら index.html を試す
    if (isNavigation) {
      const indexHit = await cache.match('./index.html', { ignoreSearch: true });
      if (indexHit) return indexHit;
    }

    return new Response('offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  })());
});
