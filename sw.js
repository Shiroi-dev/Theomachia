// Jeu installable et jouable hors ligne. Réseau d'abord pour le code, cache d'abord pour les gros fichiers.
// Changer V quand forge/, fonts/ ou three.min.js changent.
const V = 'theomachia-1', F = ['Ac', 'An', 'Bc', 'Bn', 'Ec', 'En', 'road', 'grass', 'snow', 'dirt'].map(n => `forge/${n}.webp`);
const ALL = ['./', 'art.js', 'forge.js', 'world.js', 'models.js', 'heroes.js', 'game.js', 'app.js', 'three.min.js', 'manifest.json', 'forge/geo.bin', 'forge/geo.json', ...F, 'icons/icon-192.png', ...['grenze-latin-500', 'grenze-latin-700', 'grenze-latin-800', 'grenze-gotisch-latin-600', 'grenze-gotisch-latin-800'].map(n => `fonts/${n}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ALL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('theomachia-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const heavy = /\/(forge|fonts|icons)\/|three\.min\.js$/.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(V), hit = () => c.match(e.request, { ignoreSearch: true });
    if (heavy) { const h = await hit(); if (h) return h; }
    try { const r = await fetch(e.request, heavy ? {} : { cache: 'no-cache' }); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { const h = await hit() || (e.request.mode === 'navigate' && await c.match('./')); if (h) return h; throw x; }
  })());
});
