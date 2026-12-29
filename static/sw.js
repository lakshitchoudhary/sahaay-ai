const id = 'sahaay-v6';
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(id)
      .then((c) =>
        c.addAll([
          '/',
          '/style.css',
          '/app.js',
          '/hindi.js',
          '/floodplain.jpg',
          '/mirror.jpg',
          '/road.jpg',
          '/privacy.html',
          '/terms.html',
          '/favicon.svg',
        ]),
      )
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) =>
  e.waitUntil(
    Promise.all(
      ['sahaay-v1', 'sahaay-v2', 'sahaay-v3', 'sahaay-v4', 'sahaay-v5'].map((k) =>
        caches.delete(k),
      ),
    ).then(() => self.clients.claim()),
  );
self.onfetch = (e) => {
  const u = new URL(e.request.url);
  if (e.request.method === 'GET' && u.origin === location.origin && u.pathname != '/alerts')
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
};
