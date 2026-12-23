/* Ronda da RT: guarda o jogo no celular para abrir sem internet.
   Com internet, busca a versão nova; sem internet ou com rede lenta, usa a guardada. */
const CAIXA = 'ronda-da-rt-v1.1';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('ronda-da-rt-') && n !== CAIXA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const pagina = e.request.mode === 'navigate', chave = pagina ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA), guardado = await c.match(chave);
    const rede = fetch(pagina ? u.href : e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(chave, r.clone()); return r; });
    if (!guardado) return rede;
    e.waitUntil(rede.catch(() => {}));
    return Promise.race([rede.catch(() => guardado), new Promise(ok => setTimeout(() => ok(guardado), 4000))]);
  })());
});
