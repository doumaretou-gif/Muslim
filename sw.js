// Service worker — Ma Foi (cache hors-ligne)
const CACHE = 'mafoi-houleye-v1';
const ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'icons/apple-touch-icon.png',
  'icons/icon-120.png',
  'icons/icon-152.png',
  'icons/icon-167.png',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-256.png',
  'icons/icon-384.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png'
];

// Installation : on met en cache les fichiers de l'app
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

// Activation : on nettoie les anciens caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Récupération : cache d'abord pour les fichiers locaux, réseau pour les API
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Les appels aux API (horaires de prière, Coran) passent toujours par le réseau
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(resp => {
      // on met en cache les nouvelles ressources locales au passage
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return resp;
    }).catch(() => cached))
  );
});
