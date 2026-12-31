// Réseau d'abord (toujours la dernière version), copie locale si pas de connexion.
const CACHE = 'suricrade-12';
const FICHIERS = ['./', 'css/style.css', 'manifest.webmanifest',
  ...['app', 'reglages', 'stockage', 'recadrage', 'dom', 'nav', 'cartes', 'arene', 'preparation', 'epreuves', 'effets', 'mini', 'journal', 'menu', 'regles', 'textes', 'moteur', 'bots', 'questions', 'personnages', 'enligne', 'reseau', 'seul'].map((n) => `js/${n}.js`),
  ...['titre', 'gras', 'texte-500', 'texte-700'].map((n) => `fonts/${n}.woff2`),
  ...['de.webp', 'rouge.jpg', 'grain.webp', 'bord.webp', 'anneau-fin.webp', 'trait-1.webp', 'trait-2.webp', 'trait-3.webp', 'trait-4.webp', 'carte.webp', 'carte-pourri.webp', 'sol.webp', 'icone-180.png', 'icone-192.png'].map((n) => `img/${n}`)];
const PERSOS = 'napoleon cleopatre einstein curie mozart beethoven raspoutine louis14 antoinette jeanne vangogh vinci hugo shakespeare cesar henri8 tesla lincoln freud darwin moliere voltaire casanova bernhardt sand tubman galilee newton barbenoire matahari gengis victoria catherine2 dumas neron colomb'.split(' ');
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(async (c) => { await c.addAll(FICHIERS); await Promise.allSettled(PERSOS.map((n) => c.add(`img/perso/${n}.webp`))); })); });
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('suricrade-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copie))); }
    return r;
  }).catch(async () => (await caches.match(e.request)) ?? Response.error()));
});
