const CACHE = 'krikbuzz-v2';
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE).then((c) => c.addAll(['/', '/manifest.webmanifest', '/krikbuzz-logo.webp']))
    );
});
self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;
    e.respondWith(
        caches.match(e.request).then((cached) => cached || fetch(e.request).catch(() => cached))
    );
});
