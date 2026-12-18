const IMG_CACHE_NAME = 'futbol-tcg-images-v1';

// Instalación inmediata
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('futbol-tcg-images-') && key !== IMG_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Intercepta peticiones de imágenes
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const isImage =
    req.destination === 'image' ||
    /\.(png|jpe?g|webp|svg|gif)(\?.*)?$/i.test(req.url) ||
    req.url.includes('raw.githubusercontent.com');

  if (!isImage) return;

  event.respondWith(
    caches.open(IMG_CACHE_NAME).then(async (cache) => {
      // 1. Si ya está en caché, la devuelve al instante sin ir a internet
      const cached = await cache.match(req);
      if (cached) return cached;

      // 2. Si no está, la descarga de internet y la guarda para siempre
      try {
        const response = await fetch(req);
        if (response && (response.ok || response.type === 'opaque')) {
          cache.put(req, response.clone());
        }
        return response;
      } catch (err) {
        return cached || Response.error();
      }
    })
  );
});
