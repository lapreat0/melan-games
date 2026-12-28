/* Guarda o app inteiro no celular. A lista é preenchida no build: { caminho: hash } */
const ARQ = {"arte/arma_agua.webp":"28d45ec2eb","arte/arma_fuzil.webp":"ceb56239c1","arte/arma_garrafa.webp":"37be3a6ee7","arte/arma_pistola.webp":"e8fec89037","arte/arma_sniper.webp":"39fe4cc19f","arte/av_abacate.webp":"e0089354b5","arte/av_abacaxi.webp":"a4e27a3f21","arte/av_coco.webp":"4a1248dbfd","arte/av_laranja.webp":"e9b2f0cd93","arte/av_limao.webp":"b8c3c14788","arte/av_melancia.webp":"fde614e7cc","arte/av_morango.webp":"f6ad6e2501","arte/av_uva.webp":"753b7fb387","arte/j_batata.webp":"c729f4c342","arte/j_batatacostas.webp":"29f78fdb3f","arte/j_bomba.webp":"ff5b6a432e","arte/j_cacada.webp":"2508bfb063","arte/j_casal.webp":"fd40d2a020","arte/j_cem.webp":"48cacb06af","arte/j_cidade.webp":"c3f5f1a6d8","arte/j_impostor.webp":"6b97c38f08","arte/j_lorota.webp":"620fda18ab","arte/j_manada.webp":"f4950f9f38","arte/j_rabisco.webp":"ea17da06b7","arte/j_relampago.webp":"bb57c1b809","arte/j_sintonia.webp":"4b17e28a2c","arte/j_stop.webp":"5104f01a30","arte/j_testa.webp":"33572c981d","arte/j_tiro.webp":"4531d1b1eb","arte/logo.webp":"5da0a81308","assets/index-CxRK-Q_d.js":"d7dfe43ef7","assets/index-C_kTnryi.css":"aa9507a672","assets/vision_bundle-Bdfwb-eq.js":"3a11dc7444","fontes/quicksand.woff2":"5490c6c3ab","ia/pessoa.tflite":"2daeef83e7","ia/vision_wasm_internal.js":"f4d4d85dad","ia/vision_wasm_internal.wasm":"c78959608a","icone-192.png":"3d291ce1f0","icone-512.png":"ccfca9b0cb","icone-apple.png":"c80a67014b","icone-mask.png":"84db59c3af","index.html":"67cf605250","manifest.webmanifest":"d13c66d4a8","som/acao.mp3":"aa6fa2676c","som/aplausos.mp3":"0322e8eb9e","som/carta.mp3":"44ab6f68c8","som/CREDITOS.md":"7623537d59","som/explosao.mp3":"caceaba762","som/fuzil.mp3":"c6e7ba8aa0","som/galo.mp3":"00c30b591a","som/gongo.mp3":"48e21529e7","som/jogo.mp3":"346a000a14","som/noite.mp3":"e45fce77e0","som/pistola.mp3":"3c3e250d08","som/recarga.mp3":"243f03bb9f","som/sala.mp3":"4863e0d2f7","som/sino.mp3":"30cc6f88d7","som/sniper.mp3":"e3af1ce027","som/suspense.mp3":"e85a949ad9"};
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
