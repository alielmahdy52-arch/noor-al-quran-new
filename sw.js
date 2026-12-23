const CACHE_NAME = 'noor-al-quran-v3';
const AUDIO_CACHE = 'noor-al-quran-audio-v1';

const APP_FILES = [
  './',
  './index.html',
  './profile.html',
  './prieres.html',
  './coran.html',
  './dhikr.html',
  './sunna.html',
  './calendrier.html',
  './qibla.html',
  './progres.html',
  './parametres.html',
  './inscription.html',
  './confidentialite.html',
  './apprendre-priere.html',
  './apprendre-coran.html',
  './quiz-150.js',
  './langues.json',
  './manifest.json',
  './theme.css',
  './theme.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './images/apprendre-priere.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      for (const file of APP_FILES) {
        try {
          await cache.add(file);
        } catch (error) {
          console.warn('Fichier non précaché :', file, error);
        }
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith('noor-al-quran-') &&
            key !== CACHE_NAME &&
            key !== AUDIO_CACHE
          )
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    try {
      const requete = new Request(event.request, {
        cache: 'no-cache'
      });

      const response = await fetch(requete);

      if (response && response.ok) {
        await cache.put(event.request, response.clone());
      }

      return response;
    } catch (error) {
      const cached = await caches.match(event.request);

      if (cached) return cached;

      if (event.request.mode === 'navigate') {
        const accueil = await caches.match('./index.html');
        if (accueil) return accueil;
      }

      return new Response('Page indisponible hors connexion.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
