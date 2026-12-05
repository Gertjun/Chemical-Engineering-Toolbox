// Service worker: maakt de app offline bruikbaar en regelt updates.
//
// BIJ ELKE RELEASE: VERSION ophogen (gelijk aan js/config.js).
// NIEUW BESTAND?    Toevoegen aan PRECACHE.

const VERSION = '0.10.0-dev.1';

// De cache-naam bevat het pad van de app, zodat meerdere apps onder
// <gebruiker>.github.io elkaars cache niet opruimen.
const SCOPE = new URL(self.registration.scope).pathname;
const CACHE_PREFIX = `shell:${SCOPE}:`;
const CACHE = `${CACHE_PREFIX}${VERSION}`;

const PRECACHE = [
  './index.html',
  './manifest.webmanifest',
  './core-manifest.json',
  './pwa-core.lock.json',
  './css/base.css',
  './css/app.css',
  './js/main.js',
  './js/config.js',
  './js/app.js',
  './js/domain/workspace.js',
  './js/domain/snapshots.js',
  './js/ui/workspace.js',
  './js/ui/catalogue.js',
  './js/engineering/registry.js',
  './js/engineering/units/quantities.js',
  './js/engineering/units/registry.js',
  './js/engineering/units/context.js',
  './js/engineering/units/methods.js',
  './js/ui/units.js',
  './js/engineering/modules/balances/calculations.js',
  './js/engineering/modules/balances/methods.js',
  './js/ui/balances.js',
  './js/engineering/method-adapter.js',
  './js/ui/method-form.js',
  './js/engineering/modules/flow/calculations.js',
  './js/engineering/modules/flow/methods.js',
  './js/engineering/modules/flow/f08-method.js',
  './js/engineering/modules/flow/f08.js',
  './js/ui/flow.js',
  './js/engineering/modules/heat/calculations.js',
  './js/engineering/modules/heat/methods.js',
  './js/ui/heat.js',
  './js/engineering/modules/thermo/calculations.js',
  './js/engineering/modules/thermo/methods.js',
  './js/engineering/modules/equipment/calculations.js',
  './js/engineering/modules/equipment/methods.js',
  './js/ui/thermo.js',
  './js/ui/equipment.js',
  './js/engineering/modules/statistics/csv.js',
  './js/engineering/modules/statistics/calculations.js',
  './js/engineering/modules/statistics/methods.js',
  './js/ui/statistics.js',
  './assets/diagrams/e01-tank-level.svg',
  './assets/diagrams/h02-counterflow.svg',
  './assets/diagrams/h02-parallel.svg',
  './assets/diagrams/f06-npsh.svg',
  './assets/diagrams/b07-recycle.svg',
  './icons/toolbox.svg',
  './js/core/shell.js',
  './js/core/vault.js',
  './js/core/crypto.js',
  './js/core/biometric.js',
  './js/core/github.js',
  './js/core/sync.js',
  './js/core/deletions.js',
  './js/core/records.js',
  './js/core/dom.js',
  './js/core/nav.js',
  './js/core/pair.js',
  './js/core/pairing-ui.js',
  './js/core/qrcode.js',
  './js/core/device-pairing.js',
  './js/core/biometric-factory.js',
  './js/core/session-lock.js',
  './js/core/session-lock-factory.js',
  './js/core/sync-factory.js',
  './js/core/vault-factory.js',
  './js/core/ui.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' })))),
  );
  // Geen skipWaiting(): de gebruiker kiest zelf "Bijwerken" (zie shell.js).
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  // Laat de app controleren of de versienummers gelijk zijn.
  if (event.data?.type === 'GET_VERSION') event.source?.postMessage({ type: 'VERSION', version: VERSION });
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Alleen eigen bestanden uit de cache; GitHub-API en andere domeinen altijd via het netwerk.
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE)) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cached = await caches.match('./index.html', { cacheName: CACHE });
      return cached || fetch(request);
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request, { cacheName: CACHE, ignoreSearch: true });
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && url.pathname.startsWith(SCOPE)) {
      const cache = await caches.open(CACHE);
      cache.put(request, response.clone());
    }
    return response;
  })());
});
