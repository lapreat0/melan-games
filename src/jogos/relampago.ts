import type { Jogo } from '../tipos';
import { embaralhar } from '../tipos';

/** menor = vence quem tiver o menor resultado. dur = tempo máximo em ms */
export const PROVAS: Record<string, { nome: string; como: string; menor: boolean; dur: number; un: string }> = {
  verde: { nome: 'Sinal verde', como: 'Toque assim que a tela ficar verde. Queimou a largada, perdeu.', menor: true, dur: 9000, un: 'ms' },
  tinta: { nome: 'Cor da tinta', como: 'Toque na cor da TINTA, não na palavra. São 6.', menor: true, dur: 20000, un: 's' },
  ordem: { nome: 'Do 1 ao 12', como: 'Toque os números em ordem, o mais rápido possível.', menor: true, dur: 22000, un: 's' },
  cego: { nome: 'Relógio cego', como: 'Pare em 5 segundos exatos. O relógio some no meio.', menor: true, dur: 11000, un: 'ms' },
  toques: { nome: 'Dedo nervoso', como: 'Toque o máximo que conseguir em 6 segundos.', menor: false, dur: 8500, un: 'toques' },
  intruso: { nome: 'Intruso', como: 'Ache a fruta diferente. São 4 telas.', menor: true, dur: 24000, un: 's' },
  conta: { nome: 'Olho de feirante', como: 'Quantas melancias passaram? Conte e responda.', menor: true, dur: 17000, un: 'de erro' },
  memoria: { nome: 'Memória', como: 'Repita a sequência de cores. Vale a mais longa.', menor: false, dur: 45000, un: 'cores' },
};
const nova = (s: any, ctx: any) => { s.fase = 'pronto'; s.res = {}; s.sem = Math.floor(Math.random() * 1e9); s.fim = ctx.agora + 5000; };
const fechar = (s: any, ctx: any) => {
  const p = PROVAS[s.provas[s.r]], n = ctx.js.length;
  const l = (Object.entries(s.res) as [string, number | null][]).filter(x => x[1] !== null).sort((a, b) => p.menor ? a[1]! - b[1]! : b[1]! - a[1]!);
  s.ganhos = {};
  l.forEach(([id, v]) => { const pos = l.findIndex(x => x[1] === v), g = Math.max(1, n - pos) + (pos === 0 ? 1 : 0); s.ganhos[id] = g; s.tot[id] += g; });
  s.fase = 'placar'; s.fim = ctx.agora + 6500;
};
export const relampago: Jogo = {
  id: 'relampago', min: 2,
  iniciar(ctx, op) {
    const s: any = { r: 0, provas: embaralhar(Object.keys(PROVAS)).slice(0, op.curto ? 5 : 8), tot: Object.fromEntries(ctx.js.map(j => [j.id, 0])) };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a) { if (s.fase === 'joga' && 'res' in a && s.res[id] === undefined) s.res[id] = Number.isFinite(a.res) ? a.res : null; },
  checar(s, ctx) { if (s.fase === 'joga' && ctx.todos(s.res)) fechar(s, ctx); },
  tempo(s, ctx) {
    if (s.fase === 'pronto') { s.fase = 'joga'; s.fim = ctx.agora + PROVAS[s.provas[s.r]].dur; }
    else if (s.fase === 'joga') fechar(s, ctx);
    else {
      s.r++;
      if (s.r < s.provas.length) return nova(s, ctx);
      // o total interno é alto: no placar da noite entra só a colocação
      const l = Object.entries(s.tot).sort((a: any, b: any) => b[1] - a[1]) as [string, number][], premio = [5, 3, 2, 1];
      ctx.encerrar(Object.fromEntries(l.map(([id, t]) => [id, premio[l.findIndex(x => x[1] === t)] ?? 0])));
    }
  },
  ver(s, id) {
    return { r: s.r, n: s.provas.length, prova: s.provas[Math.min(s.r, s.provas.length - 1)], sem: s.sem, feito: Object.fromEntries(Object.keys(s.res ?? {}).map(k => [k, 1])), meu: s.res?.[id], tot: s.tot, ...(s.fase === 'placar' ? { res: s.res, ganhos: s.ganhos } : {}) };
  },
};
