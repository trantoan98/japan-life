// Offline-first Service Worker for JAPAN LIFE
const CACHE_NAME = 'japan-life-v1.2.0';
const API_CACHE_NAME = 'japan-life-api-v1.2.0';
const EXTERNAL_API_HOSTS = new Set([
  'api.open-meteo.com',
  'open.er-api.com',
  'api.p2pquake.net',
  'cdn.jsdelivr.net',
]);

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './manifest.webmanifest',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/hero_japan_life.webp',
  './assets/course_jlpt.webp',
  './assets/course_life_tokyo.webp',
  './assets/course_tokutei.webp',
  /* __PRECACHE_MODULES__ */
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([CACHE_NAME, API_CACHE_NAME]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('japan-life-') && !keep.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function networkFirstApi(request) {
  try {
    const response = await fetch(request);
    // Never cache API error responses
    if (response && response.ok && response.status === 200) {
      const cache = await caches.open(API_CACHE_NAME);
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response(
      JSON.stringify({ error: 'offline', message: 'Network unavailable' }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
      }
    );
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = (await cache.match(request, { ignoreSearch: false }))
    || (await cache.match(request, { ignoreSearch: true }));

  const fetchPromise = fetch(request)
    .then((response) => {
      if (response && response.ok && response.status === 200 && response.type === 'basic') {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }

  const networkResponse = await fetchPromise;
  if (networkResponse) return networkResponse;

  if (request.mode === 'navigate') {
    const fallback = await cache.match('./index.html');
    if (fallback) return fallback;
  }

  return new Response('Offline', {
    status: 503,
    statusText: 'Offline',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
  });
}

async function networkFirstSameOrigin(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request.url, { cache: 'reload', credentials: 'same-origin' });
    if (response && response.ok && response.status === 200) {
      if (response.type === 'basic') {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    }
  } catch {
    // fall back to cache below
  }

  const cached = (await cache.match(request, { ignoreSearch: false }))
    || (await cache.match(request, { ignoreSearch: true }));
  if (cached) return cached;
  if (request.mode === 'navigate') {
    const fallback = await cache.match('./index.html');
    if (fallback) return fallback;
  }
  return new Response('Offline', {
    status: 503,
    statusText: 'Offline',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (url.protocol === 'https:' && EXTERNAL_API_HOSTS.has(url.hostname)) {
    event.respondWith(networkFirstApi(request));
    return;
  }

  if (url.origin === self.location.origin) {
    const isCodeOrDoc = request.mode === 'navigate' || /\.(?:html|css|js|mjs)$/i.test(url.pathname);
    event.respondWith(isCodeOrDoc ? networkFirstSameOrigin(request) : staleWhileRevalidate(request));
  }
});
