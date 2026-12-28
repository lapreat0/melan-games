/* Guarda o app inteiro no celular. A lista é preenchida no build: { caminho: hash } */
const ARQ = {"arte/arma_agua.webp":"28d45ec2eb","arte/arma_garrafa.webp":"37be3a6ee7","arte/av_abacate.webp":"e0089354b5","arte/av_abacaxi.webp":"a4e27a3f21","arte/av_coco.webp":"4a1248dbfd","arte/av_laranja.webp":"e9b2f0cd93","arte/av_limao.webp":"b8c3c14788","arte/av_melancia.webp":"fde614e7cc","arte/av_morango.webp":"f6ad6e2501","arte/av_uva.webp":"753b7fb387","arte/j_casal.webp":"fd40d2a020","arte/j_cem.webp":"48cacb06af","arte/j_impostor.webp":"6b97c38f08","arte/j_manada.webp":"f4950f9f38","arte/j_rabisco.webp":"ea17da06b7","arte/j_relampago.webp":"bb57c1b809","arte/j_rolha.webp":"674fda96ef","arte/j_sintonia.webp":"4b17e28a2c","arte/logo.webp":"6895098b9b","assets/index-2reOJcQW.css":"0fd60c12f8","assets/index-DtfTZbyc.js":"9a3f7b5ccc","assets/vision_bundle-Bdfwb-eq.js":"3a11dc7444","fontes/bricolage.woff2":"bd2edc483b","ia/pessoa.tflite":"2daeef83e7","ia/vision_wasm_internal.js":"f4d4d85dad","ia/vision_wasm_internal.wasm":"c78959608a","icone-192.png":"55188ee093","icone-512.png":"5efbae989b","icone-apple.png":"90dadef06c","icone-mask.png":"75079ce6ca","index.html":"ce3cf0bb19","manifest.webmanifest":"0cfd858557"};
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
