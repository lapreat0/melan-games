// abre no motor do Safari, em tela de iPhone SE e de iPhone grande
import { webkit } from 'playwright';
const b = await webkit.launch(), er = [];
for (const [n, w, h] of [['se', 375, 667], ['max', 430, 932]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(5000);
  p.on('pageerror', e => er.push(e.message));
  await p.addInitScript(() => localStorage.setItem('mg-perfil', JSON.stringify({ id: 'a', nome: 'Ana', avatar: 3 })));
  await p.goto(process.env.URLB || 'http://localhost:4173/'); await p.waitForTimeout(700); await p.screenshot({ path: `testes/saida/wk-${n}-inicio.png` });
  await p.locator('button', { hasText: 'Criar sala' }).click(); await p.waitForTimeout(500); await p.screenshot({ path: `testes/saida/wk-${n}-sala.png` });
  await p.locator('.capa').nth(2).click(); await p.waitForTimeout(700); await p.screenshot({ path: `testes/saida/wk-${n}-vitrine.png` });
  console.log(n, 'webrtc', await p.evaluate(() => typeof RTCPeerConnection), 'rolagem lateral', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
}
console.log('erros', er); await b.close();
