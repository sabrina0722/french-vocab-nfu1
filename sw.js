const CACHE_NAME = 'fr-vocab-sabrina-v4';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data/vocab_l1_l3.js',
  './data/vocab_l4_l6.js',
  './manifest.json',
  './assets/sabrina/icon.png',
  './assets/sabrina/zdf1.jpg',
  './assets/sabrina/zdf2.jpg',
  './assets/sabrina/zdf3.jpg',
  './assets/sabrina/zdf4.jpg',
  './assets/sabrina/zdf5.jpg',
  './assets/sabrina/zdf6.jpg',
  './assets/sabrina/zdf7.jpg',
  './assets/sabrina/zdf8.jpg',
  './assets/sabrina/zdf9.jpg',
  './assets/sabrina/zdf10.jpg',
  './assets/sabrina/zdf11.jpg',
  './assets/sabrina/zdf12.jpg',
  './assets/sabrina/zdf13.jpg',
  './assets/sabrina/zdf14.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Cache-first for static MP3 audio and images; network-first for HTML/JS/CSS so updates arrive immediately!
  if (url.pathname.includes('/assets/audio/') || url.pathname.includes('/assets/sabrina/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((resp) => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return resp;
        });
      })
    );
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
