// BariPower Tracker — service worker
// HTML y archivos: red primero (cada actualización en GitHub llega sola). foods.json: caché primero (datos fijos de USDA).
const CACHE = 'baripower-v13';
const ASSETS = ['./', './index.html', './manifest.json', './foods.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/foods.json')) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return res; })));
    return;
  }
  // Con señal débil (por ejemplo en el gimnasio) no se queda esperando: a los 4 s abre la copia guardada en el teléfono.
  const net = fetch(req).then(res => { if (res && res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return res; });
  net.catch(() => {});
  const slow = new Promise((_, no) => setTimeout(() => no(new Error('lento')), 4000));
  e.respondWith(Promise.race([net, slow]).catch(() => caches.match(req).then(r => r || caches.match('./index.html')).then(r => r || net)));
});
