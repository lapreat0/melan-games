import type { Jogo } from '../tipos';
import { colocacao } from '../tipos';
import { TESTA } from './banco';
const vez = (s: any, ctx: any) => {
  while (s.r < s.ordem.length && !ctx.js.find((j: any) => j.id === s.ordem[s.r])?.on) s.r++;
  if (s.r >= s.ordem.length) return ctx.encerrar(colocacao(s.tot), s.tot);
  Object.assign(s, { fase: 'prepara', feitas: [], fim: null, k: 0, lista: ctx.sortear(TESTA, 'testa', 26) });
};
export const testa: Jogo = {
  id: 'testa', min: 2,
  iniciar(ctx, op) { const ordem = ctx.js.map(j => j.id), s: any = { r: 0, ordem, mimica: op.modo === 'mimica', tot: Object.fromEntries(ordem.map(i => [i, 0])) }; vez(s, ctx); return s; },
  acao(s, id, a, ctx) {
    const vezDele = id === s.ordem[s.r];
    if (s.fase === 'prepara' && a.vai && vezDele) { s.fase = 'conta'; s.fim = ctx.agora + 3600; }
    // vale inclinar o celular da testa ou um amigo tocar no dele
    if (s.fase === 'joga' && typeof a.ok === 'boolean' && a.k === s.k && s.k < s.lista.length) {
      s.feitas.push([s.lista[s.k], a.ok]); s.k++;
      if (a.ok) s.tot[s.ordem[s.r]]++;
      if (s.k >= s.lista.length) this.tempo(s, ctx);
    }
    if (s.fase === 'placar' && a.prox) this.tempo(s, ctx);
  },
  checar(s, ctx) { if (!ctx.js.find(j => j.id === s.ordem[s.r])?.on && s.fase !== 'placar') { s.r++; vez(s, ctx); } },
  tempo(s, ctx) {
    if (s.fase === 'prepara') { s.r++; vez(s, ctx); }
    else if (s.fase === 'conta') { s.fase = 'joga'; s.fim = ctx.agora + 60000; }
    else if (s.fase === 'joga') { s.fase = 'placar'; s.fim = ctx.agora + 20000; }
    else { s.r++; vez(s, ctx); }
  },
  ver(s) { return { r: s.r, n: s.ordem.length, vez: s.ordem[s.r], mimica: s.mimica, k: s.k, palavra: s.fase === 'joga' ? s.lista[s.k] : undefined, feitas: s.feitas, tot: s.tot }; },
};
