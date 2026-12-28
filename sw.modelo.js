/* Guarda o app inteiro no celular. A lista é preenchida no build: { caminho: hash } */
const ARQ = __ARQUIVOS__;
const base = new URL('./', self.location).href;
const chave = p => base + p + '?h=' + ARQ[p];
const avisar = async m => (await self.clients.matchAll({ includeUncontrolled: true })).forEach(c => c.postMessage(m));
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open('mg'), nomes = Object.keys(ARQ);
  let n = 0;
  for (const p of nomes) {
    if (!(await c.match(chave(p)))) {
      const r = await fetch(base + p, { cache: 'no-cache' });
      if (!r.ok) throw new Error(p + ' ' + r.status);
      await c.put(chave(p), r);
    }
    avisar({ t: 'baixando', n: ++n, de: nomes.length });
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open('mg'), ok = new Set(Object.keys(ARQ).map(chave));
  for (const r of await c.keys()) if (!ok.has(r.url)) await c.delete(r);
  await self.clients.claim();
  avisar({ t: 'pronto' });
})()));
self.addEventListener('message', e => { if (e.data === 'status') e.source.postMessage({ t: 'pronto' }); });
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !u.startsWith(base)) return;
  const p = u.slice(base.length) || 'index.html';
  if (!(p in ARQ)) return;
  e.respondWith((async () => (await (await caches.open('mg')).match(chave(p))) || fetch(e.request))());
});
