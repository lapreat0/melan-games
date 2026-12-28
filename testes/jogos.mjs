// node testes/jogos.mjs impostor,cem   — 6 celulares jogam pela interface até o fim
import { ate, bt, comecar, dorme, erros, fim, foto, navegador, relatar, sala, tem } from './lib.mjs';
const quais = process.argv[2].split(',');
const FOTOS = process.env.OBJETOS; // pasta com fotos de objetos, para a Caçada
if (quais.includes('cacada')) { var { readFileSync } = await import('node:fs'); }
const b = await navegador(), { ps } = await sala(b, 6), h = ps[0];
await foto(h, 'sala');
// só sorteia objetos que têm foto de teste
if (FOTOS) await h.evaluate(() => localStorage.setItem('mg-uso-caca', JSON.stringify([4, 5, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25])));
const vistas = new Set();
const fotoFase = async (jogo, p) => { const k = jogo + '-' + await p.evaluate(() => (document.querySelector('.pedido small')?.textContent ?? document.querySelector('.narra,h2,.tema b')?.textContent ?? 'x').slice(0, 16).replace(/[^\wÀ-ú]+/g, '_')); if (!vistas.has(k) && vistas.size < 60) { vistas.add(k); await foto(p, k); } };
const clicar = async (p, t) => { const l = bt(p, t); if (await l.count() && await l.isEnabled().catch(() => false)) { await l.click({ timeout: 900 }).catch(() => {}); return true; } return false; };
const escreve = async (p, t) => { const l = p.locator('.escrever input'); if (await l.count()) { await l.fill(t, { timeout: 900 }).catch(() => {}); await p.locator('.escrever .bt').click({ timeout: 900 }).catch(() => {}); return true; } return false; };
const BOT = {
  async impostor(p, i) {
    if (await tem(p, '.carta')) { if (await tem(p, '.faltam')) return; const r = await p.locator('.carta').boundingBox(); await p.mouse.move(r.x + 100, r.y + 100); await p.mouse.down(); await dorme(420); await fotoFase('carta', p); await p.mouse.up(); return clicar(p, 'Já vi minha carta'); }
    if (await clicar(p, 'Já falei') || await clicar(p, 'Quero votar')) return;
    if (await tem(p, '.voto') && !await tem(p, '.voto.on')) return p.locator('.voto').nth(i % 3).click();
    if (await tem(p, '.opcoes')) return p.locator('.opcoes .bt').nth(2).click();
  },
  async rabisco(p, i) {
    if (await tem(p, '.prancheta')) {
      const r = await p.locator('.papel').boundingBox();
      for (let s = 0; s < 3; s++) { await p.locator('.tintas button').nth((i + s) % 6).click(); const x = r.x + 60 + s * 60, y = r.y + 80 + i * 12; await p.mouse.move(x, y); await p.mouse.down(); for (let k = 0; k < 14; k++) await p.mouse.move(x + Math.cos(k / 2) * 55 + 40, y + Math.sin(k / 2) * 55 + 50); await p.mouse.up(); }
      await fotoFase('rabisco', p); return clicar(p, /^Pronto$/);
    }
    if (await escreve(p, 'Um rabisco do ' + p.quem)) return;
    if (await tem(p, '.curtir:not(:disabled):not(.on)')) await p.locator('.curtir').click({ timeout: 700 }).catch(() => {});
    await clicar(p, 'A frase sobreviveu') && await dorme(60);
    return await clicar(p, 'Virar a página') || await clicar(p, 'Próximo álbum') || clicar(p, 'Ver resultado');
  },
  async sintonia(p, i) {
    if (await escreve(p, 'Café requentado')) return;
    if (await bt(p, 'Travar aqui').count()) { const r = await p.locator('.radio').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + 30); await p.mouse.down(); await p.mouse.move(r.x + 60 + i * 45, r.y + 60, { steps: 3 }); await p.mouse.up(); return clicar(p, 'Travar aqui'); }
    return clicar(p, /^Próxima$/);
  },
  async cem(p, i) {
    if (await escreve(p, 'Coisa nota ' + i)) return;
    if (await bt(p, 'Para mim está certo').count()) {
      const meu = +/O seu é (\d+)/.exec(await p.locator('.nota.forte').innerText())[1], l = await p.locator('.ordenar li').count(), eu = p.locator('.ordenar li', { hasText: 'Você' }), r = await eu.boundingBox(), o = await p.locator('.ordenar').boundingBox();
      if (!p.moveu) { p.moveu = 1; const alvo = Math.min(l - 1, Math.floor(meu / 100 * l)); await p.mouse.move(r.x + 90, r.y + 30); await p.mouse.down(); await p.mouse.move(r.x + 90, o.y + alvo * 66 + 30, { steps: 4 }); if (i === 1) await fotoFase('cemarrasta', p); await p.mouse.up(); return dorme(900); }
      return clicar(p, 'Para mim está certo');
    }
    p.moveu = 0;
  },
  async manada(p, i) { if (await escreve(p, i < 3 ? ['As bananas', 'banana', 'Banana '][i] : i === 3 ? 'uva' : i === 4 ? 'Uvas' : 'jaca')) return; return await clicar(p, 'Próxima pergunta') || clicar(p, 'Ver resultado'); },
  async casal(p, i) { if (await tem(p, '.dois') && !await tem(p, '.dois .on')) return p.locator('.dois button').nth(i % 2).click(); if (await tem(p, '.opcoes') && !await tem(p, '.opcoes .on')) return p.locator('.opcoes .bt').nth(i < 4 ? 1 : i % 4).click(); return await clicar(p, /^Próxima$/) || clicar(p, 'Ver resultado'); },
  async relampago(p, i) {
    if (await tem(p, '.g12')) { for (let k = 1; k <= 12; k++) await p.locator('.g12 button').filter({ hasText: new RegExp(`^${k}$`) }).click(); return; }
    if (await tem(p, '.verde')) return p.locator('.verde').click();
    if (await tem(p, '.cego')) { await dorme(3500 + i * 150); return p.locator('.cego').click({ timeout: 800 }).catch(() => {}); }
    if (await tem(p, '.dedo')) { for (let k = 0; k < 10 + i; k++) await p.locator('.dedo').click({ timeout: 500 }).catch(() => {}); return; }
    if (await tem(p, '.cor')) return p.locator('.cor').nth(Math.floor(Math.random() * 4)).click({ timeout: 500 }).catch(() => {});
    if (await tem(p, '.intruso')) { const n = await p.evaluate(() => { const s = [...document.querySelectorAll('.intruso img')].map(x => x.src); return s.findIndex(x => s.filter(y => y === x).length === 1); }); return p.locator('.intruso button').nth(n).click({ timeout: 500 }).catch(() => {}); }
    if (await clicar(p, 'Confirmar')) return;
    if (await tem(p, '.simon')) return p.locator('.simon button').nth(i % 4).click({ timeout: 500 }).catch(() => {});
  },
};
Object.assign(BOT, {
  async cacada(p, i) {
    if (await tem(p, '.busca')) {
      if (await clicar(p, /^Fotografar$/)) return;
      if (i === 5) return clicar(p, 'Desisto');
      const it = await p.locator('.pega').innerText(), f = { 'banana': 'banana', 'copo': 'cup', 'garrafa': 'bottle', 'televis': 'tv', 'controle': 'remote', 'cadeira': 'chair' }, q = Object.keys(f).find(k => it.includes(k));
      if (FOTOS && q && p.item !== it) { p.item = it; await dorme(300 * i); await p.evaluate(u => window.__cam(u), 'data:image/jpeg;base64,' + readFileSync(`${FOTOS}/${f[q]}.jpg`).toString('base64')); }
      await fotoFase('busca', p); await dorme(500); return clicar(p, 'É isto aqui');
    }
    if (i === 2 && await tem(p, '.fotos button:not(:disabled)') && Math.random() < .3) await p.locator('.fotos button:not(:disabled)').first().click({ timeout: 500 }).catch(() => {});
    return await clicar(p, 'Próxima caçada') || clicar(p, 'Ver resultado');
  },
  async batata(p, i) {
    if (await clicar(p, 'Estou na linha')) return;
    // metade pelo sensor de movimento, metade pelo botão
    const sinal = m => p.evaluate(m => dispatchEvent(new DeviceMotionEvent('devicemotion', { acceleration: { x: m, y: 0, z: 0 }, accelerationIncludingGravity: { x: m, y: 0, z: 9.8 } })), m);
    if (await tem(p, '.ande')) { if (i % 2) { await sinal(5); return dorme(90 + i * 40); } return p.locator('.passo').dispatchEvent('pointerdown').catch(() => {}); }
    if (i === 3 && await tem(p, '.pare2')) for (let k = 0; k < 12; k++) { await sinal(4); await dorme(60); }
  },
  async bomba(p, i) { if (await tem(p, '.bombona')) { await dorme(250); return p.locator('.voto').nth(i % 2).click({ timeout: 500 }).catch(() => {}); } },
  async stop(p, i) {
    if (await tem(p, '.stop')) {
      const L = await p.locator('.stop .letra').innerText(), c = p.locator('.stop input');
      for (let k = 0; k < 6; k++) await c.nth(k).fill(k === 1 && i === 2 ? 'zzz' : L + (k === 0 ? 'ana' : k === 2 ? 'x' + (i % 3) : 'b' + i + k), { timeout: 900 });
      if (i === 5) { await dorme(1500); await fotoFase('stopform', p); return clicar(p, 'Stop!'); }
      return dorme(700);
    }
    if (await tem(p, '.grupos') && await bt(p, /Próxima categoria|Fechar rodada/).count()) { if (i === 1 && !p.vetou) { p.vetou = 1; await p.locator('.grupos button:not(:disabled)').first().click(); } return await clicar(p, 'Próxima categoria') || clicar(p, 'Fechar rodada'); }
  },
  async lorota(p, i) {
    if (await escreve(p, ['um pão de queijo', 'três jacarés', 'pão de queijo', 'a sogra', 'um fusca azul', 'meia usada'][i])) return;
    if (await tem(p, '.revela')) return await clicar(p, 'Próximo fato') || clicar(p, 'Ver resultado');
    if (await tem(p, '.grupos') && !await tem(p, '.grupos .top')) return p.locator('.grupos button:not(:disabled)').nth(i % 3).click();
  },
  async testa(p, i) {
    if (await clicar(p, 'Estou pronto')) return;
    if (await tem(p, '.testao')) { if (await tem(p, '.testao b')) await fotoFase('testao', p); const z = p.z = (p.z ?? 0) + 1; return p.evaluate(b => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b, gamma: b === 90 ? 80 : 5 })), z % 2 ? 90 : z % 4 ? 175 : 5); }
    if (i === 0 && Math.random() < .3 && await clicar(p, 'Acertou')) return;
    return clicar(p, 'Continuar');
  },
  async cidade(p, i) {
    if (await tem(p, '.carta')) { if (await tem(p, '.faltam')) return; const r = await p.locator('.carta').boundingBox(); await p.mouse.move(r.x + 100, r.y + 100); await p.mouse.down(); await dorme(420); p.papel = await p.locator('.verso b').innerText(); await fotoFase('papel', p); await p.mouse.up(); return clicar(p, 'Já sei quem eu sou'); }
    if (await tem(p, '.escura .voto')) { await p.locator('.voto').nth(i % 2).click(); await fotoFase('noite', p); return clicar(p, 'Confirmar'); }
    if (await clicar(p, 'Quero votar')) return;
    if (await tem(p, '.voto') && !await tem(p, '.voto.on')) return p.locator('.voto').nth(i % 2).click();
    return await clicar(p, 'Abrir o debate') || clicar(p, /^Continuar$/);
  },
});
const NOME = { cacada: 'Caçada', batata: 'Batatinha Frita', bomba: 'Bomba', stop: 'Stop', lorota: 'Lorota', testa: 'Na Testa', cidade: 'Cidade Dorme', impostor: 'Impostor', rabisco: 'Rabisco', sintonia: 'Sintonia', cem: 'De 1 a 100', manada: 'Manada', casal: 'Casal Alinhado', relampago: 'Relâmpago' };
for (const j of quais) {
  const t0 = Date.now();
  try {
    await h.locator('.capa', { hasText: NOME[j] }).click(); await dorme(350); await foto(h, 'vitrine-' + j);
    if (process.argv[3]) await bt(h, process.argv[3]).click();
    await bt(h, /^Começar$/).click(); await ate(() => tem(ps[5], '.jogo'), 6000, 'jogo no último celular');
    let parou = false;
    const max = Date.now() + ({ relampago: 200000, bomba: 260000, testa: 480000, stop: 240000 }[j] ?? 150000);
    await Promise.all(ps.map(async (p, i) => { while (!parou && !await fim(p)) { if (Date.now() > max) { parou = true; throw new Error('travou em ' + (await p.locator('main').innerText()).slice(0, 160)); } if (i < 2) await fotoFase(j, p); await BOT[j](p, i).catch(e => { if (!/Timeout|detached|null/.test(e.message)) throw e; }); await dorme(130); } }));
    await dorme(500); await foto(h, j + '-FIM');
    const pts = await Promise.all(ps.map(p => p.locator('.resultado .rank strong').allInnerTexts()));
    const iguais = new Set(pts.map(x => x.join())).size === 1;
    relatar(j, iguais && !erros.length, `${((Date.now() - t0) / 1000).toFixed(0)}s placar ${pts[0].join(' ')} ${erros.splice(0).join(' | ')}`);
    await bt(h, 'Outro jogo').click(); await h.locator('.estante').waitFor();
  } catch (e) { relatar(j, false, e.message + ' ' + erros.splice(0).join(' | ')); await foto(h, j + '-ERRO'); await bt(h, '≡').click().catch(() => {}); await bt(h, 'Encerrar e voltar').click({ timeout: 2000 }).catch(() => {}); }
}
await b.close();
