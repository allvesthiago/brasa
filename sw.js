// Guarda os arquivos do app para abrir sem internet. Os dados do servidor não passam por aqui.
const CACHE = 'brasa-5';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const antigos = (await caches.keys()).filter((c) => c.startsWith('brasa-') && c !== CACHE);
  await Promise.all(antigos.map((c) => caches.delete(c)));
  await clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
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
