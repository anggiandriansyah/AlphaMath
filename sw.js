/**
 * AlphaMath Service Worker (Offline-First App Shell)
 * Caches HTML, CSS, JS, 160-level curriculum, and Alpha Owl SVG icons
 * so AlphaMath works both online and offline.
 */
const CACHE_NAME = 'alphamath-pwa-v1';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/styles.css',
  '/data/curriculum.js',
  '/js/supabase-config.js',
  '/js/audio.js',
  '/js/storage.js',
  '/js/features.js',
  '/js/certificate.js',
  '/js/app.js',
  '/assets/alphamath-logo.svg',
  '/assets/alphamath-favicon.svg',
  '/assets/alphamath-wordmark.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Network-first for HTML/CSS/JS so online users stay up to date, falling back to cache offline
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/index.html')))
  );
});
