/* Ronda da RT: o jogo fica guardado no celular e abre na hora, com ou sem internet.
   Quando sai versao nova, o celular baixa por tras e usa na proxima vez que abrir.
   Se o download falhar no meio, a versao guardada continua valendo. */
const CAIXA = 'ronda-da-rt-v1.10';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('ronda-da-rt-') && n !== CAIXA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA), guardado = await c.match(e.request.mode === 'navigate' ? './' : e.request);
    return guardado || fetch(e.request);
  })());
});
