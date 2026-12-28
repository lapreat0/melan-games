// Pareamento por QR lendo a tela do outro celular pela câmera, com a internet cortada
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
process.env.URLB = 'http://localhost:4199/';
const { bt, celular, dorme, erros, foto, navegador, relatar, tem } = await import('./lib.mjs');
const srv = createServer((q, r) => { const f = 'dist' + (q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { js: 'text/javascript', html: 'text/html', css: 'text/css', wasm: 'application/wasm' }[f.split('.').pop()] ?? 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(4199);
const b = await navegador(['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost']), ps = await Promise.all([0, 1, 2].map(i => celular(b, i))), h = ps[0];
await Promise.all(ps.map(p => p.waitForFunction(() => /Pronto/.test(document.querySelector('.selo')?.textContent ?? ''), null, { timeout: 40000 })));
srv.closeAllConnections(); srv.close(); // sem servidor e sem DNS: é a casa sem internet
await Promise.all(ps.map(p => p.reload()));
relatar('abre sem internet depois de guardado', (await Promise.all(ps.map(p => tem(p, 'h1')))).every(Boolean));
const ver = async (de, para) => { const u = 'data:image/png;base64,' + (await de.locator('.qr').screenshot()).toString('base64'); await para.evaluate(x => window.__cam(x), u); };
await bt(h, 'Criar sala').click(); await h.locator('.chamada').click(); await bt(h, 'Sem internet').click();
for (const p of ps.slice(1)) {
  try {
    await h.locator('.qr').waitFor(); await dorme(300); await foto(h, 'qr-anfitriao');
    await bt(p, 'Entrar numa sala').click(); await bt(p, 'Com QR Code').click(); await ver(h, p); await p.locator('.qr').waitFor({ timeout: 9000 }); await foto(p, 'qr-convidado');
    await bt(h, 'Ele já leu').click(); await ver(p, h); await p.locator('.sala').waitFor({ timeout: 12000 });
    relatar('QR sem internet: ' + p.quem, true);
  } catch (e) { relatar('QR sem internet: ' + p.quem, false, e.message.split('\n')[0] + erros.join()); await foto(h, 'qr-ERRO1'); await foto(p, 'qr-ERRO2'); }
}
await h.locator('.folha .x').click(); await dorme(500);
relatar('3 na sala offline', await h.locator('.pes:not(.mais):not(.off)').count() === 3, erros.join(' | '));
await b.close();
