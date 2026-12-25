// Tienda · modo sin conexión
const CACHE = 'tienda-v4';
const ARCHIVOS = [
  './', 'index.html', 'admin.html', 'styles.css', 'config.js', 'app.js', 'admin.js',
  'manifest.json', 'img/logo.svg', 'data/tienda.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  // Datos de la tienda: primero la red para ver los cambios publicados; sin conexión, lo guardado.
  if (url.pathname.endsWith('/data/tienda.json')) {
    e.respondWith(
      fetch(e.request).then(r => {
        const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  // Resto de archivos: carga rápida desde lo guardado y se actualiza en segundo plano.
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const guardado = await c.match(e.request);
      const red = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
      return guardado || red;
    })
  );
});
