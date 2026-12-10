// Service Worker for SLINGSHOT — Offline Support
// Cache version: slingshot-v5 (aligned with ?v=6 assets, FAIKNEXUS branding & icons)

const CACHE_NAME = 'slingshot-v5';
const RUNTIME_CACHE = 'slingshot-runtime-v5';

const CORE_FILES = [
  '/',
  'index.html',
  'css/styles.css?v=6',
  'js/lib/phaser.min.js',
  'js/storage.js?v=6',
  'js/audio.js?v=6',
  'js/levels.js?v=6',
  'js/ui.js?v=6',
  'js/main.js?v=6',
  'manifest.json',
  'favicon.ico?v=6',
  'assets/branding/slingshot-logo.png',
  'assets/branding/slingshot-logo-transparent.png',
  'public/assets/aistudio/FAIKNEXUS_Neon_Orbit_Emblem__1__9cf31207.png',
  'assets/branding/icon-192.png?v=6',
  'assets/branding/icon-512.png?v=6',
  'assets/branding/icon-maskable-512.png?v=6',
  'assets/branding/apple-touch-icon.png?v=6',
  'assets/branding/favicon-32x32.png?v=6',
  'kaif.png',
  'ik .png',
  'biku pal.png',
  'vikash rangdaar.png',
  'new group.png',
  'assets/mountain.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        const cachePromises = CORE_FILES.map((url) => {
          return fetch(url)
            .then((response) => {
              if (!response || response.status !== 200 || response.type !== 'basic') {
                throw new Error('Failed to cache ' + url + ': status ' + (response ? response.status : 'unknown'));
              }
              return cache.put(url, response);
            })
            .catch((err) => {
              console.warn('[SW] Could not cache ' + url + ': ' + err.message);
            });
        });
        return Promise.all(cachePromises);
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME && name !== RUNTIME_CACHE)
            .map((name) => caches.delete(name))
        );
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (event.request.method !== 'GET') return;
  if (!url.protocol.startsWith('http')) return;
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network-first with offline index.html fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('index.html', clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match('index.html').then((r) => r || caches.match('/')))
    );
    return;
  }

  // CSS and JavaScript assets: safe network-first with cache fallback when offline
  if (/\.(css|js)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(event.request).then((cached) => {
            return cached || caches.match(event.request, { ignoreSearch: true });
          });
        })
    );
    return;
  }

  // Images, manifest, and other static assets: cache-first with runtime caching
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(RUNTIME_CACHE).then((cache) => cache.put(event.request, responseToCache));
        return networkResponse;
      }).catch(() => {
        if (event.request.destination === 'document') {
          return caches.match('index.html');
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
