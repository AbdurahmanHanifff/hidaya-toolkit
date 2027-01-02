// Network first, so updates arrive; saved copy is used when offline.
const CACHE = 'hidaya-v44';
const FILES = ['/', '/ui.css', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/quran.js', '/quran-font.woff2', '/tajweed.js', '/faraid.js', '/hadith.js', '/js/adhkar.js', '/js/vault.js', '/js/hajj.js', '/js/sources.js', '/js/history.js', '/js/tajlearn.js', '/js/manzil.js', '/js/mosque.js', '/js/assistant.js', '/js/ui-kit.js', '/fonts/amiri-arabic-400.woff2', '/fonts/amiri-arabic-700.woff2', '/fonts/amiri-latin-400.woff2', '/fonts/amiri-latin-700.woff2', '/fonts/source-400.woff2', '/fonts/source-600.woff2', '/fonts/source-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
