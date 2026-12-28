import type { Jogo } from '../tipos';
import { colocacao, texto } from '../tipos';
import { ESPECTROS } from './banco';

export const pontosDist = (d: number) => d <= 4 ? 4 : d <= 10 ? 3 : d <= 17 ? 2 : d <= 25 ? 1 : 0;
const nova = (s: any, ctx: any) => {
  while (s.r < s.ordem.length && !ctx.js.find((j: any) => j.id === s.ordem[s.r])?.on) s.r++;
  if (s.r >= s.ordem.length) return ctx.encerrar(colocacao(s.tot), s.tot);
  Object.assign(s, { fase: 'dica', dica: '', alvo: 4 + Math.floor(Math.random() * 93), chutes: {}, ganhos: {}, ok: {}, fim: ctx.agora + 75000 });
};
const mostrar = (s: any, ctx: any) => {
  s.fase = 'mostra'; s.fim = ctx.agora + 25000; s.ok = {};
  const med = s.ordem[s.r], l = Object.entries(s.chutes) as [string, number][];
  let soma = 0;
  for (const [id, v] of l) { const p = pontosDist(Math.abs(v - s.alvo)); s.ganhos[id] = p; s.tot[id] += p; soma += p; }
  s.ganhos[med] = l.length ? Math.round(soma / l.length) : 0; s.tot[med] += s.ganhos[med];
};
export const sintonia: Jogo = {
  id: 'sintonia', min: 2,
  iniciar(ctx) {
    const ordem = ctx.js.map(j => j.id);
    const s: any = { r: 0, ordem, esp: ctx.sortear(ESPECTROS, 'esp', ordem.length), tot: Object.fromEntries(ordem.map(i => [i, 0])) };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a, ctx) {
    const med = s.ordem[s.r];
    if (s.fase === 'dica' && id === med && texto(a.dica)) { s.dica = texto(a.dica, 40); s.fase = 'chute'; s.fim = ctx.agora + 45000; }
    if (s.fase === 'chute' && id !== med && Number.isFinite(a.chute)) s.chutes[id] = Math.max(0, Math.min(100, Math.round(a.chute)));
    if (s.fase === 'mostra' && a.ok) s.ok[id] = 1;
  },
  checar(s, ctx) {
    if (s.fase === 'chute' && ctx.todos(s.chutes, [s.ordem[s.r]])) mostrar(s, ctx);
    else if (s.fase === 'mostra' && ctx.todos(s.ok)) { s.r++; nova(s, ctx); }
  },
  tempo(s, ctx) {
    if (s.fase === 'chute') mostrar(s, ctx);
    else { s.r++; nova(s, ctx); }
  },
  ver(s, id) {
    if (s.fase === 'fim') return {};
    const med = s.ordem[s.r], m = s.fase === 'mostra';
    return { r: s.r, n: s.ordem.length, med, esp: s.esp[s.r], dica: s.dica, alvo: m || id === med ? s.alvo : undefined, meu: s.chutes[id], feito: Object.fromEntries(Object.keys(s.chutes).map(k => [k, 1])), chutes: m ? s.chutes : undefined, ganhos: m ? s.ganhos : undefined, ok: s.ok };
  },
};
