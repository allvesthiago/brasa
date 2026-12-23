// Guarda os arquivos do app para abrir sem internet. Os dados do servidor não passam por aqui.
const CACHE = 'brasa-3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const doApp = url.origin === location.origin || url.hostname.endsWith('.gstatic.com') || url.hostname === 'fonts.googleapis.com';
  if (e.request.method !== 'GET' || !doApp) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const chave = e.request.mode === 'navigate' ? './' : e.request;
    try {
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') await cache.put(chave, r.clone());
      return r;
    } catch {
      return (await cache.match(chave)) ?? Response.error();
    }
  })());
});
