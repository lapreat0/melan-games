import type { Jogo } from '../tipos';
import { colocacao, embaralhar } from '../tipos';
import { BOMBA } from './banco';
const nova = (s: any, ctx: any) => {
  const on = ctx.js.filter((j: any) => j.on).map((j: any) => j.id);
  Object.assign(s, { fase: 'pronto', com: embaralhar(on.length ? on : s.ids)[0], de: null, passes: 0, oculto: false, fim: ctx.agora + 5000 });
};
export const bomba: Jogo = {
  id: 'bomba', min: 3,
  iniciar(ctx, op) {
    const ids = ctx.js.map(j => j.id), n = op.n === 8 ? 8 : 5;
    const s: any = { r: 0, ids, cats: ctx.sortear(BOMBA, 'bomba', n), boom: Object.fromEntries(ids.map(i => [i, 0])) };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a, ctx) {
    if (s.fase !== 'passa' || id !== s.com || !a.para || a.para === id || a.passo !== s.passes) return;
    if (!ctx.js.find(j => j.id === a.para)?.on) return;
    // não vale devolver na mesma hora (a não ser que só haja dois)
    if (a.para === s.de && ctx.js.filter(j => j.on).length > 2) return;
    s.de = id; s.com = a.para; s.passes++;
  },
  checar(s, ctx) { if (s.fase === 'passa' && !ctx.js.find(j => j.id === s.com)?.on) { const l = embaralhar(ctx.js.filter(j => j.on)); if (l[0]) { s.com = l[0].id; s.de = null; s.passes++; } } },
  tempo(s, ctx) {
    if (s.fase === 'pronto') { s.fase = 'passa'; s.oculto = true; s.t0 = ctx.agora; s.fim = ctx.agora + 18000 + Math.random() * 27000; }
    else if (s.fase === 'passa') { s.fase = 'boom'; s.boom[s.com]++; s.oculto = false; s.fim = ctx.agora + 6000; }
    else { s.r++; if (s.r < s.cats.length) nova(s, ctx); else { const p = Object.fromEntries(s.ids.map((i: string) => [i, s.cats.length - s.boom[i]])); ctx.encerrar(colocacao(p), p); } }
  },
  ver(s) { return { r: s.r, n: s.cats.length, cat: s.cats[Math.min(s.r, s.cats.length - 1)], com: s.com, de: s.de, passes: s.passes, boom: s.boom }; },
};
