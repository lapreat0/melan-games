/* Batatinha Frita 1, 2, 3: anda no verde, congela no vermelho. O sensor de cada celular é o juiz. */
import type { Ctx, Jogo } from '../tipos';
import { colocacao } from '../tipos';
const PASSO = 2.5, TOMBO = 30, LIMITE = 100000;
const verde = (s: any, ctx: Ctx) => { s.fase = 'verde'; s.dur = 2200 + Math.random() * 3300; s.caiu = {}; s.fim = Math.min(ctx.agora + s.dur, s.acaba); };
const largada = (s: any, ctx: Ctx) => { s.fase = 'pronto'; s.oculto = false; s.vai = {}; s.pos = Object.fromEntries(s.ids.map((i: string) => [i, 0])); s.caiu = {}; s.venceu = null; s.fim = ctx.agora + 60000; };
const chegou = (s: any, ctx: Ctx, q: string | null) => {
  s.fase = 'chegada'; s.oculto = false; s.venceu = q;
  const p = colocacao(s.pos); for (const i of s.ids) s.tot[i] += p[i];
  s.fim = ctx.agora + 9000;
};
export const batata: Jogo = {
  id: 'batata', min: 2,
  iniciar(ctx, op) { const ids = ctx.js.map(j => j.id), s: any = { r: 0, n: op.n === 1 ? 1 : 3, ids, tot: Object.fromEntries(ids.map(i => [i, 0])) }; largada(s, ctx); return s; },
  acao(s, id, a, ctx) {
    if (s.fase === 'pronto' && a.vai) s.vai[id] = 1;
    // passos dados no fim do verde ainda chegam um instante depois, pela rede
    if ((s.fase === 'verde' || (s.fase === 'vermelho' && ctx.agora - s.t0 < 350)) && a.p > 0) {
      s.pos[id] = Math.min(100, s.pos[id] + Math.min(4, Math.floor(a.p)) * PASSO);
      if (s.pos[id] >= 100) chegou(s, ctx, id);
    }
    if (s.fase === 'vermelho' && a.mexeu && !s.caiu[id] && ctx.agora - s.t0 > 500) { s.caiu[id] = 1; s.pos[id] = Math.max(0, s.pos[id] - TOMBO); ctx.fx(null, { t: 'pego', q: id }); }
  },
  checar(s, ctx) { if (s.fase === 'pronto' && ctx.todos(s.vai)) { s.fase = 'conta'; s.fim = ctx.agora + 4000; } },
  tempo(s, ctx) {
    if (s.fase === 'pronto') { s.fase = 'conta'; s.fim = ctx.agora + 4000; }
    else if (s.fase === 'conta') { s.oculto = true; s.acaba = ctx.agora + LIMITE; verde(s, ctx); }
    else if (s.fase === 'verde') {
      if (ctx.agora >= s.acaba) return chegou(s, ctx, null);
      s.fase = 'vermelho'; s.t0 = ctx.agora; s.fim = ctx.agora + 2600 + Math.random() * 1900;
    } else if (s.fase === 'vermelho') verde(s, ctx);
    else { s.r++; if (s.r < s.n) largada(s, ctx); else ctx.encerrar(colocacao(s.tot), s.tot); }
  },
  ver(s) { return { r: s.r, n: s.n, vai: s.vai, pos: s.pos, caiu: s.caiu, dur: s.dur, venceu: s.venceu, tot: s.tot }; },
};
