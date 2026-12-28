// node testes/tiro.mjs <pasta com bus.jpg>   — registra camisas e atira usando a câmera simulada com pessoas reais
import sharp from 'sharp';
import { ate, bt, dorme, erros, foto, navegador, relatar, sala, tem } from './lib.mjs';
const F = process.argv[2] + '/bus.jpg';
const TINTAS = { Beto: '#e01b2a', Carla: '#2050e0', Davi: '#28a040', Elisa: null, 'Fábio': 'escuro' };
async function quadro(quem, esc = 1, luz = 'normal', desvio = 0) {
  const c = TINTAS[quem], [cx, cy] = c === 'escuro' ? [292, 560] : [135, 580];
  let im = sharp(F);
  if (c && c !== 'escuro') im = sharp(await im.composite([{ input: { create: { width: 140, height: 240, channels: 3, background: c } }, left: 66, top: 465, blend: 'multiply' }]).png().toBuffer());
  if (luz === 'fraca') im = im.modulate({ brightness: .5 });
  if (luz === 'amarela') im = im.linear([1.06, .95, .74], [0, 0, 0]);
  const W = Math.round(810 * esc), buf = await sharp(await im.png().toBuffer()).resize(W).png().toBuffer(), H = Math.round(1080 * esc);
  const T = 3200, big = await sharp({ create: { width: T, height: T, channels: 3, background: '#8a8a86' } }).composite([{ input: buf, left: Math.round(T / 2 - cx * esc + desvio), top: Math.round(T / 2 - cy * esc) }]).png().toBuffer(); void H;
  return 'data:image/jpeg;base64,' + (await sharp(big).extract({ left: T / 2 - 640, top: T / 2 - 360, width: 1280, height: 720 }).jpeg({ quality: 88 }).toBuffer()).toString('base64');
}
const b = await navegador(), { ps } = await sala(b, 6), h = ps[0], por = Object.fromEntries(ps.map(p => [p.quem, p]));
const cam = async (p, ...a) => { const u = await quadro(...a); await p.evaluate(x => window.__cam(x), u); await dorme(250); };
await h.locator('.capa', { hasText: 'Guerra' }).click(); await bt(h, 'Cada um por si').click(); await bt(h, /^2 min$/).click(); await bt(h, /^Começar$/).click();
for (const q of Object.keys(TINTAS)) {
  await h.locator('.times button', { hasText: q }).click(); await cam(h, q, 1); await bt(h, 'Registrar camisa').waitFor(); await dorme(300);
  await h.waitForFunction(() => [...document.querySelectorAll('footer .bt')].some(x => /Registrar/.test(x.textContent) && !x.disabled), null, { timeout: 15000 });
  if (q === 'Beto') await foto(h, 'tiro-registro');
  await bt(h, 'Registrar camisa').click(); await h.locator('footer .bt', { hasText: /Salvar|assim mesmo/ }).click(); await dorme(150);
}
await foto(h, 'tiro-equipe'); relatar('registra 5 camisas', await h.locator('.times .amostra').count() === 5);
await bt(h, /Começar com/).click(); await dorme(600); await foto(h, 'tiro-espalha'); await h.locator('.gatilho').waitFor({ timeout: 16000 });
let ok = 0, n = 0; const ruins = [];
for (const luz of ['normal', 'fraca', 'amarela']) for (const esc of [1.3, .6, .3]) for (const q of Object.keys(TINTAS)) {
  await cam(h, q, esc, luz); await dorme(550);
  const t = await h.locator('.lock span').innerText({ timeout: 400 }).catch(() => 'nada'); n++;
  if (t.includes(q)) ok++; else ruins.push(`${q}/${luz}/${esc}=${t}`);
}
relatar('reconhece quem está na mira', ok / n > .8, `${ok}/${n} ${ruins.join(', ')}`);
await bt(h, '2×').count(); await h.evaluate(() => window.__cam('data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7')); await dorme(900); await h.locator('[aria-label^="Trocar arma"]').click(); await dorme(250); await foto(h, 'tiro-arsenal'); relatar('cinco armas', await h.locator('.arsenal button').count() === 5);
for (const [k, nome] of [['fuzil', 'Fuzil'], ['sniper', 'Sniper']]) { await h.locator('.arsenal button', { hasText: nome }).click(); await dorme(500); await h.locator('.gatilho').click(); await dorme(40); await foto(h, 'tiro-' + k); if (k === 'sniper') { await bt(h, '3×').click(); await dorme(200); await foto(h, 'tiro-luneta'); } await h.locator('[aria-label^="Trocar arma"]').click(); }
await h.locator('.arsenal button').first().click();
await cam(h, 'Beto', .8); await dorme(600); await foto(h, 'tiro-mira');
await h.locator('.gatilho').click(); await dorme(60); await foto(h, 'tiro-disparo'); await dorme(200);
relatar('dano chega no alvo', await por.Beto.locator('.hv .barra i').evaluate(e => e.style.width) === '75%', await por.Beto.locator('.hv .barra i').evaluate(e => e.style.width));
for (let i = 0; i < 3; i++) { await dorme(500); await h.locator('.gatilho').click(); }
await por.Beto.locator('.morto').waitFor({ timeout: 3000 }); await dorme(400); await foto(por.Beto, 'tiro-morto'); await foto(h, 'tiro-abate');
relatar('quatro tiros derrubam', (await h.locator('.abt').innerText()).startsWith('1'));
await h.evaluate(() => window.__cam('data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7')); await dorme(900);
relatar('mirar no vazio não acusa ninguém', !await tem(h, '.lock'));
await ate(async () => !(await tem(por.Beto, '.morto')), 10000, 'Beto voltar'); relatar('volta depois do castigo', true);
await h.locator('.abt').click(); await bt(h, 'Encerrar a guerra').click(); await h.locator('.resultado').waitFor(); await dorme(500); await foto(h, 'tiro-fim');
relatar('sem erros de página', !erros.length, erros.join(' | ')); await b.close();
