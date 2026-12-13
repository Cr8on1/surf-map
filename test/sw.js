const V = 'sotwtest-607265687d';
const SHELL = ['./', 'index.html', 'app.js', 'theme.js', 'theme.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'logo.png', 'share-qr.svg', 'fonts/amatic-sc-700.woff2', 'fonts/josefin-slab-400.woff2', 'fonts/josefin-slab-700.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// Only this app's old caches go: other apps on the same site (the other brand, the owner app) keep theirs.
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.replace(/[^-]+$/, '') === V.replace(/[^-]+$/, '')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // forecast and GitHub calls go straight to the network
  if (u.pathname.endsWith('promo.json') || u.pathname.startsWith('/surf-map/')) { // promo and swell map: always fresh; last copy if offline
    e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(u.pathname, copy)); } return res; }).catch(() => caches.match(u.pathname)));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
