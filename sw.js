const CACHE = 'signable-shell-v2';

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
  '/audio/en-awaiting-rani-call.mp3',
  '/audio/en-awaiting-rani-sendloc.mp3',
  '/audio/en-awaiting-rani-whatsapp.mp3',
  '/audio/en-awaiting-sari-call.mp3',
  '/audio/en-awaiting-sari-sendloc.mp3',
  '/audio/en-awaiting-sari-whatsapp.mp3',
  '/audio/en-busy.mp3',
  '/audio/en-cancelled-rani.mp3',
  '/audio/en-cancelled-sari.mp3',
  '/audio/en-executed.mp3',
  '/audio/en-expired.mp3',
  '/audio/en-nothing.mp3',
  '/audio/en-rejected.mp3',
  '/audio/en-tut-1.mp3',
  '/audio/en-tut-2.mp3',
  '/audio/en-tut-3.mp3',
  '/audio/en-tut-4.mp3',
  '/audio/en-tut-5.mp3',
  '/audio/en-tut-6.mp3',
  '/audio/en-unclear.mp3',
  '/audio/en-unrecognised.mp3',
  '/audio/id-awaiting-rani-call.mp3',
  '/audio/id-awaiting-rani-sendloc.mp3',
  '/audio/id-awaiting-rani-whatsapp.mp3',
  '/audio/id-awaiting-sari-call.mp3',
  '/audio/id-awaiting-sari-sendloc.mp3',
  '/audio/id-awaiting-sari-whatsapp.mp3',
  '/audio/id-busy.mp3',
  '/audio/id-cancelled-rani.mp3',
  '/audio/id-cancelled-sari.mp3',
  '/audio/id-executed.mp3',
  '/audio/id-expired.mp3',
  '/audio/id-nothing.mp3',
  '/audio/id-rejected.mp3',
  '/audio/id-unclear.mp3',
  '/audio/id-unrecognised.mp3',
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
