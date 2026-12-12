// Service Worker for SLINGSHOT — Offline Support
// Cache version: slingshot-v7 (origin-isolated cache cleanup & scoped lookups for GitHub Pages)

const CACHE_PREFIX = 'slingshot-';
const CACHE_NAME = 'slingshot-v7';
const RUNTIME_CACHE = 'slingshot-runtime-v7';

const CORE_FILES = [
  './',
  'index.html',
  'css/styles.css?v=6',
  'js/lib/phaser.min.js',
  'js/storage.js?v=6',
  'js/audio.js?v=6',
  'js/levels.js?v=6',
  'js/ui.js?v=6',
  'js/main.js?v=6',
  'manifest.json?v=7',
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

function matchCore(request, options) {
  return caches.open(CACHE_NAME).then((cache) => cache.match(request, options));
}

function matchProjectCaches(request, options) {
  return matchCore(request, options).then((res) => {
    if (res) return res;
    return caches.open(RUNTIME_CACHE).then((cache) => cache.match(request, options));
  });
}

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
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME && name !== RUNTIME_CACHE)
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
  if (!event.request.url.startsWith(self.registration.scope)) return;

  // Navigation requests: network-first with subpath-safe offline fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const cloneIndex = networkResponse.clone();
            const cloneRoot = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put('index.html', cloneIndex);
              cache.put('./', cloneRoot);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          return matchCore(event.request, { ignoreSearch: true })
            .then((r) => r || matchCore('./'))
            .then((r) => r || matchCore('index.html'));
        })
    );
    return;
  }

  // Manifest, CSS, and JavaScript assets: network-first so updated launch configs & code apply cleanly
  if (/\.(css|js)$/i.test(url.pathname) || /\/manifest\.json$/i.test(url.pathname)) {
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
          return matchProjectCaches(event.request).then((cached) => {
            return cached || matchProjectCaches(event.request, { ignoreSearch: true });
          });
        })
    );
    return;
  }

  // Images and other static assets: cache-first with runtime caching
  event.respondWith(
    matchProjectCaches(event.request).then((cachedResponse) => {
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
          return matchCore('./').then((r) => r || matchCore('index.html'));
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
