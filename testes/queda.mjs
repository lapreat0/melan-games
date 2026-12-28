// Convidado que cai e volta; anfitrião que fecha o app e retoma
import { ate, bt, dorme, erros, foto, navegador, relatar, sala, tem } from './lib.mjs';
const b = await navegador(), { ps } = await sala(b, 4), [h, p2, p3, p4] = ps;
await h.locator('.capa', { hasText: 'Manada' }).click(); await bt(h, /^Começar$/).click(); await p2.locator('.escrever').waitFor();
await p2.reload(); await dorme(300);
await bt(p2, 'Entrar numa sala').click(); await bt(p2, 'Voltar para a sala').click();
await p2.locator('.escrever').waitFor({ timeout: 15000 }); relatar('convidado recarrega e volta à mesma partida', true);
for (const p of [h, p3, p4]) { await p.locator('.escrever input').fill('banana'); await p.locator('.escrever .bt').click(); }
await p2.close(); await ate(() => tem(h, '.grupos'), 14000, 'seguir sem quem caiu'); relatar('jogo segue sem quem saiu', true);
await h.reload(); await bt(h, 'Continuar a sala').click(); await h.locator('.grupos').waitFor();
await ate(async () => !(await tem(p3, '.caiu')) && await p3.evaluate(() => !!document.querySelector('.grupos')), 30000, 'convidado religar');
await ate(async () => (await h.locator('.faltam .fila span:not(.off)').count()) >= 0 && await bt(h, 'Próxima pergunta').isVisible(), 9000, 'tela do anfitrião');
await dorme(9000);
await bt(p3, 'Próxima pergunta').click(); await bt(p4, 'Próxima pergunta').click(); await bt(h, 'Próxima pergunta').click();
await ate(() => tem(p4, '.escrever'), 9000, 'partida continuar'); relatar('anfitrião fecha, retoma e todos religam', !erros.length, erros.join(' | '));
await foto(h, 'retomada'); await b.close();
