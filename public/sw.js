const CACHE_VERSION = 'arcade-familia-v6';
const CORE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/assets/rostos/kennedy_feliz.webp',
  '/assets/rostos/eloa_feliz.webp',
  '/assets/rostos/pietro_feliz.webp',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map((url) =>
          fetch(url, { cache: 'reload' }).then((res) => {
            if (res && res.ok) {
              return cache.put(url, res);
            }
            return undefined;
          })
        )
      );
    }).catch(() => undefined)
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
      .catch(() => undefined)
  );
});

function isCacheableStaticAsset(url) {
  return (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  );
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

  if (url.origin !== self.location.origin) return;

  // Nunca interferir no HMR/dev server
  if (
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  // Network-first para HTML / navegação
  const isNavigation =
    request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');

  if (isNavigation) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches
              .open(CACHE_VERSION)
              .then((cache) => cache.put(request, copy))
              .catch(() => undefined);
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('/'))
        )
    );
    return;
  }

  // Stale-while-revalidate para assets estáticos, rostos e ícones
  if (isCacheableStaticAsset(url)) {
    event.respondWith(
      caches
        .open(CACHE_VERSION)
        .then(async (cache) => {
          const cached = await cache.match(request);
          const networkPromise = fetch(request)
            .then((response) => {
              if (response && response.ok && response.type !== 'opaque') {
                cache.put(request, response.clone()).catch(() => undefined);
              }
              return response;
            })
            .catch(() => undefined);

          if (cached) {
            return cached;
          }
          const networkResponse = await networkPromise;
          return networkResponse || Response.error();
        })
        .catch(() => fetch(request))
    );
  }
});
