const CACHE = 'signable-shell-v1';

const SHELL = [
  '/',
  '/lib/actions.js',
  '/lib/contacts.js',
  '/lib/hold.js',
  '/lib/intents.js',
  '/lib/lang.js',
  '/lib/lang-extra.js',
  '/lib/log.js',
  '/lib/router.js',
  '/lib/signs.js',
  '/lib/handquality.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.allSettled(
        SHELL.map((url) =>
          cache.add(url).catch((err) => {
            console.warn('[sw] failed to cache', url, err);
          })
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== 'GET') return;

  // Do not intercept cross-origin requests
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for same-origin GET
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;

      return fetch(request).then((response) => {
        if (response.ok && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});
