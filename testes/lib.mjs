import { chromium } from 'playwright';
export const URLB = process.env.URLB || 'http://localhost:4173/';
export const dorme = ms => new Promise(r => setTimeout(r, ms));
export const NOMES = ['Ana', 'Beto', 'Carla', 'Davi', 'Elisa', 'Fábio'];
export const erros = [];
export async function navegador(args = []) { return chromium.launch({ channel: 'chrome', args: [...args, '--disable-features=WebRtcHideLocalIpsWithMdns'] }); }
export async function celular(b, i, extra = {}) {
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, locale: 'pt-BR', serviceWorkers: process.env.SEM_SW ? 'block' : 'allow', ...extra });
  await c.addInitScript(([i, n]) => {
    if (!localStorage.getItem('mg-perfil')) localStorage.setItem('mg-perfil', JSON.stringify({ id: 'teste' + i, nome: n, avatar: i }));
    // câmera falsa: mostra a imagem que o teste mandar
    const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const g = cv.getContext('2d'); g.fillStyle = '#777'; g.fillRect(0, 0, 1280, 720);
    let img = null; window.__cam = async u => { const m = new Image(); m.src = u; await m.decode(); img = m; };
    setInterval(() => { if (!img) { g.fillRect(0, 0, 1, 1); return; } g.fillStyle = '#777'; g.fillRect(0, 0, 1280, 720); const k = Math.min(1280 / img.width, 720 / img.height); g.drawImage(img, (1280 - img.width * k) / 2, (720 - img.height * k) / 2, img.width * k, img.height * k); }, 60);
    navigator.mediaDevices.getUserMedia = async () => cv.captureStream(15);
  }, [i, NOMES[i]]);
  const p = await c.newPage();
  p.on('pageerror', e => erros.push(`${NOMES[i]}: ${e.message}`));
  p.on('console', m => m.type() === 'error' && !/favicon|net::|WebSocket|XNNPACK/.test(m.text()) && erros.push(`${NOMES[i]} console: ${m.text().slice(0, 200)}`));
  p.quem = NOMES[i]; p.setDefaultTimeout(6000);
  await p.goto(URLB, { timeout: 40000, waitUntil: 'domcontentloaded' });
  return p;
}
export const bt = (p, t) => p.locator('button', { hasText: t }).first();
export async function sala(b, n) {
  const ps = await Promise.all(Array.from({ length: n }, (_, i) => celular(b, i)));
  await bt(ps[0], 'Criar sala').click();
  await ps[0].locator('.chamada b').waitFor();
  const cod = await ps[0].locator('.chamada b').innerText();
  await dorme(1500);
  await Promise.all(ps.slice(1).map(async p => { await bt(p, 'Entrar numa sala').click(); await p.locator('.casas input').fill(cod); await p.locator('.sala').waitFor({ timeout: 20000 }); }));
  for (let i = 0; i < n - 1; i += 2) { await ps[i].locator('.pes', { hasText: 'Você' }).click(); await ps[i].locator('.pares button', { hasText: NOMES[i + 1] }).click(); }
  return { ps, cod };
}
export async function comecar(p, nome, ops = []) {
  await p.locator('.capa', { hasText: nome }).click();
  for (const o of ops) await bt(p, o).click();
  await bt(p, /^Começar$/).click();
}
export const foto = (p, n) => p.screenshot({ path: `testes/saida/${n}.png` });
export const tem = (p, s) => p.locator(s).count().then(x => x > 0);
export async function ate(f, ms, oque) { const t = Date.now(); while (Date.now() - t < ms) { if (await f().catch(() => false)) return; await dorme(120); } throw new Error('Não chegou em: ' + oque); }
export const fim = p => tem(p, '.resultado');
export function relatar(nome, ok, extra = '') { console.log(`${ok ? 'PASSOU' : 'FALHOU'} ${nome} ${extra}`); if (!ok) process.exitCode = 1; }
