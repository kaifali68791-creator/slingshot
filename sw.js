// Service Worker for Mini Slingshot Challenge — Offline Support
// Cache version: bump this when you update game assets to force re-cache

const CACHE_NAME = 'slingshot-v1';

// Core files needed to run the game (cached on install)
// Relative URLs resolve from the SW's scope (project root).
// Note: 'index.html' is listed once; './' was removed to avoid addAll failures.
const CORE_FILES = [
  'index.html',
  'css/styles.css',
  'js/lib/phaser.min.js',
  'js/main.js',
  'manifest.json',
  'kaif.png',
  'ik .png',
  'biku pal.png',
  'vikash rangdaar.png',
  'new group.png',
  'assets/mountain.jpg'
];

// Additional assets cached on demand (runtime caching)
const RUNTIME_CACHE = 'slingshot-runtime-v1';

// Install: cache each core file individually so one failure does not prevent others
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        // Cache each file one-by-one; log errors but keep going
        const cachePromises = CORE_FILES.map((url) => {
          return fetch(url)
            .then((response) => {
              if (!response || response.status !== 200 || response.type !== 'basic') {
                throw new Error('Failed to cache ' + url + ': status ' + response.status);
              }
              return cache.add(response);
            })
            .catch((err) => {
              console.warn('[SW] Could not cache ' + url + ': ' + err.message);
            });
        });
        return Promise.all(cachePromises);
      })
      .then(() => console.log('[SW] Core files cached successfully'))
      .then(() => self.skipWaiting())
  );
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.filter((name) => {
            return name !== CACHE_NAME && name !== RUNTIME_CACHE;
          }).map((name) => caches.delete(name))
        );
      })
      .then(() => {
        console.log('[SW] Old caches cleared, client take-over');
        return self.clients.claim();
      })
  );
});

// Fetch: serve from cache, fallback to network, cache runtime assets
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (event.request.method !== 'GET') return;
  if (!url.protocol.startsWith('http')) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match('index.html').then((response) => response || fetch(event.request))
    );
    return;
  }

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
        if (event.request.destination === 'image') {
          return new Response('', { status: 200, statusText: 'OK', headers: { 'Content-Type': 'image/png' } });
        }
        if (event.request.destination === 'document') {
          return caches.match('index.html');
        }
      });
    })
  );
});
