// casal contra casal: mirar no par não machuca; pistola d'água segurando o botão tira vida do rival
import { bt, dorme, erros, foto, navegador, relatar, sala, tem } from './lib.mjs';
import sharp from 'sharp';
const F = process.argv[2] + '/bus.jpg', b = await navegador(), { ps } = await sala(b, 4), h = ps[0];
const q = async (p, cx, cy) => { const u = 'data:image/jpeg;base64,' + (await sharp({ create: { width: 2400, height: 2400, channels: 3, background: '#8a8a86' } }).composite([{ input: F, left: 1200 - cx, top: 1200 - cy }]).png().toBuffer().then(x => sharp(x).extract({ left: 560, top: 840, width: 1280, height: 720 }).jpeg().toBuffer())).toString('base64'); await p.evaluate(x => window.__cam(x), u); await dorme(500); };
await h.locator('.capa', { hasText: 'Guerra' }).click(); await bt(h, /^Começar$/).click();
for (const [n, x, y] of [['Beto', 135, 580], ['Carla', 292, 560]]) { await h.locator('.times button', { hasText: n }).click(); await q(h, x, y); await h.waitForFunction(() => [...document.querySelectorAll('footer .bt')].some(x => /Registrar/.test(x.textContent) && !x.disabled), null, { timeout: 15000 }); await bt(h, 'Registrar camisa').click(); await h.locator('footer .bt', { hasText: /Salvar|assim/ }).click(); }
await dorme(200); await foto(h, 'casais-equipe'); await bt(h, /Começar com/).click(); await h.locator('.gatilho').waitFor({ timeout: 16000 });
await q(h, 135, 580); await dorme(500); await h.locator('.gatilho').click(); await dorme(120);
relatar('par não leva dano', /seu par/.test(await h.locator('.marca').innerText()) && await tem(h, '.lock.amigo'));
await h.locator('.lado button').first().click(); await h.locator('.arsenal button', { hasText: 'Fuzil' }).click(); await dorme(500); await q(h, 292, 560); const r = await h.locator('.gatilho').boundingBox(); await h.mouse.move(r.x + 40, r.y + 40); await h.mouse.down(); await dorme(900); await foto(h, 'casais-fuzil'); await h.mouse.up();
const v = await ps[2].locator('.hv .barra i').evaluate(e => parseInt(e.style.width)); relatar('fuzil em rajada', v < 75, v + '%'); relatar('sem erros', !erros.length, erros.join()); await b.close();
