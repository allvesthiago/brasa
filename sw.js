// Guarda os arquivos do app para abrir sem internet. Os dados do servidor não passam por aqui.
const CACHE = 'brasa-24';
const BASE = ['./', './manifest.webmanifest', './icone.svg', './fogueira-192.png', './fogueira-512.png', './fogueira-mascara-192.png', './fogueira-mascara-512.png'];
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(BASE.map((u) => new Request(u, { cache: 'reload' })));
  const pagina = await (await cache.match('./')).text();
  await cache.addAll([...new Set(pagina.match(/\.\/assets\/[^"']+/g) ?? [])]);
  await self.skipWaiting();
})()));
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
    // O convite vem no endereço (?convite=), mas a tela inicial é uma só.
    const inicio = new URL('./', location).pathname;
    const chave = e.request.mode === 'navigate' && (url.pathname === inicio || url.pathname === `${inicio}index.html`) ? './' : e.request;
    try {
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') await cache.put(chave, r.clone());
      return r;
    } catch {
      return (await cache.match(chave)) ?? Response.error();
    }
  })());
});
