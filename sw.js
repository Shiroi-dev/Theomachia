// Jeu installable et jouable hors ligne. Réseau d'abord pour le code, cache d'abord pour les gros fichiers.
// Changer V quand forge/, art/, snd/, fonts/ ou three.min.js changent.
const V = 'theomachia-8', F = ['Ac', 'An', 'Bc', 'Bn', 'Ec', 'En', 'road', 'grass', 'snow', 'dirt'].map(n => `forge/${n}.webp`);
const ALL = ['./', 'art.js', 'forge.js', 'regions.js', 'world.js', 'models.js', 'heroes.js', 'game.js', 'app.js', 'kit.js', 'voix.js', 'cite.js', 'alerte.js', 'sons.js', 'ux.js', 'monde.js', 'rivaux.js', 'parties.js', 'profil.js', ...['page', 'regions', 'world', 'heroes', 'kit', 'game', 'voix', 'cite', 'alerte', 'sons', 'ux', 'monde', 'rivaux', 'parties', 'profil', 'app'].map(n => `en/${n}.js`), 'three.min.js', 'manifest.json', 'forge/geo.bin', 'forge/geo.json', ...F, ...['sf_lune', 'sf_marteau', 'sf_forge', 'sf_shiroi', 'sf_forge_h', 'sf_shiroi_h', 'rond', 'med_g', 'med_n', 'ui', 'anneau', 'logo', 'k_cuir', 'k_email', 'k_cadre', 'k_bouton', 'k_tresse', 'intro1', 'intro2', 'hades', 'hel', 'zeus', 'odin', 'poseidon', 'thor', 'medee', 'brynhild', 'skadi', 'ulysse', 'ajax', 'hogni', 'ares', 'loki', 'circe', 'starkad'].map(n => `art/${n}.webp`), ...['dos', 'hades', 'hel', 'zeus', 'odin', 'poseidon', 'thor', 'medee', 'brynhild', 'skadi', 'ulysse', 'ajax', 'hogni', 'ares', 'loki', 'circe', 'starkad'].map(n => `art/c_${n}.webp`), ...['hades', 'poseidon', 'medee', 'ulysse', 'ares', 'circe'].map(n => `art/en_${n}.webp`), ...['menu', 'hades', 'hel', 'yamato', 'conseil', 'forge', 'entree', 'combat', 'sfx', 'sfx2', 'l_battle', 'l_march', 'l_wind', 'l_sea', 'l_rain'].map(n => `snd/${n}.mp3`), 'icons/icon-192.png', ...['grenze-latin-500', 'grenze-latin-700', 'grenze-latin-800', 'grenze-gotisch-latin-600', 'grenze-gotisch-latin-800'].map(n => `fonts/${n}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ALL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('theomachia-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const heavy = /\/(forge|fonts|icons|art|snd)\/|three\.min\.js$/.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(V), hit = () => c.match(e.request, { ignoreSearch: true });
    if (heavy) { const h = await hit(); if (h) return h; }
    try { const r = await fetch(e.request, heavy ? {} : { cache: 'no-cache' }); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { const h = await hit() || (e.request.mode === 'navigate' && await c.match('./')); if (h) return h; throw x; }
  })());
});
