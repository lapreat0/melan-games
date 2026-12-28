import type { Jogo } from '../tipos';
import { montarCasais } from './casal';

export interface Arma { nome: string; dano: number; espera: number; pente: number; recarga: number; auto?: boolean; zoom?: number; festa?: boolean }
export const ARMAS: Record<string, Arma> = {
  pistola: { nome: 'Pistola', dano: 25, espera: 330, pente: 12, recarga: 1500 },
  fuzil: { nome: 'Fuzil', dano: 11, espera: 125, pente: 30, recarga: 2300, auto: true },
  sniper: { nome: 'Sniper', dano: 80, espera: 1700, pente: 5, recarga: 2800, zoom: 3 },
  garrafa: { nome: 'Espumante', dano: 34, espera: 850, pente: 6, recarga: 2200, festa: true },
  agua: { nome: 'Pistola d’água', dano: 12, espera: 230, pente: 24, recarga: 1700, auto: true, festa: true },
};
const VOLTA = 8000, ESCUDO = 3000;
const time = (s: any, id: string) => s.times.findIndex((t: string[]) => t.includes(id));
export const rolha: Jogo = {
  id: 'rolha', min: 2,
  iniciar(ctx, op) {
    const ids = ctx.js.map(j => j.id), casais = op.modo === 'todos' ? [] : montarCasais(ctx.js), so = ids.filter(i => !casais.some(c => c.includes(i)));
    return { fase: 'equipe', arsenal: ['real', 'festa'].includes(op.arsenal) ? op.arsenal : 'tudo', dur: [2, 3, 5].includes(op.min) ? op.min : 3, times: [...casais, ...so.map(i => [i])], cores: {}, vida: Object.fromEntries(ids.map(i => [i, 100])), volta: {}, escudo: {}, tiro: {}, ab: Object.fromEntries(ids.map(i => [i, 0])), cai: Object.fromEntries(ids.map(i => [i, 0])), feed: [], fim: null };
  },
  acao(s, id, a, ctx) {
    if (s.fase === 'equipe' && a.cor && s.cores && s.vida[a.de] !== undefined && Array.isArray(a.cor) && a.cor.length < 64) {
      // guarda até 3 amostras por pessoa (frente, costas, outra luz)
      s.cores[a.de] = [...(s.cores[a.de] ?? []), a.cor.map(Number)].slice(-3);
    }
    if (s.fase === 'equipe' && a.limpa && s.vida[a.limpa] !== undefined) delete s.cores[a.limpa];
    if (s.fase === 'equipe' && a.vai && Object.keys(s.cores).length >= 2) { s.fase = 'espalha'; s.fim = ctx.agora + 12000; }
    if (s.fase === 'guerra' && a.alvo && ARMAS[a.arma]) {
      const g = ARMAS[a.arma], alvo = a.alvo;
      if (s.vida[alvo] === undefined || time(s, alvo) === time(s, id) || s.volta[id] || s.volta[alvo]) return;
      // ritmo máximo da arma, com folga para a rede entregar tiros embolados
      const livre = Math.max((s.tiro[id] ?? 0) + g.espera * .8, ctx.agora - 500);
      if (livre > ctx.agora + 60) return;
      s.tiro[id] = livre;
      if (s.escudo[alvo] > ctx.agora) return ctx.fx(id, { t: 'escudo', q: alvo });
      const d = Math.round(g.dano * (a.cab ? 1.8 : 1));
      s.vida[alvo] -= d;
      const caiu = s.vida[alvo] <= 0;
      ctx.fx(id, { t: 'acertei', q: alvo, d, cab: !!a.cab, caiu });
      ctx.fx(alvo, { t: 'levei', q: id, d, caiu });
      if (caiu) {
        s.vida[alvo] = 0; s.ab[id]++; s.cai[alvo]++; s.volta[alvo] = ctx.agora + VOLTA;
        s.feed = [{ a: id, v: alvo, cab: !!a.cab, k: ctx.agora }, ...s.feed].slice(0, 4);
      }
    }
    if (s.fase === 'guerra' && a.voltei && s.volta[id] && s.volta[id] <= ctx.agora + 300) { delete s.volta[id]; s.vida[id] = 100; s.escudo[id] = ctx.agora + ESCUDO; }
  },
  tempo(s, ctx) {
    if (s.fase === 'equipe') { if (Object.keys(s.cores).length >= 2) { s.fase = 'espalha'; s.fim = ctx.agora + 12000; } }
    else if (s.fase === 'espalha') { s.fase = 'guerra'; s.fim = ctx.agora + s.dur * 60000; }
    else {
      const tot = s.times.map((t: string[]) => t.reduce((n, i) => n + s.ab[i], 0)), ord = [...tot].sort((a: number, b: number) => b - a), premio = [5, 3, 1];
      const pts: any = {};
      s.times.forEach((t: string[], i: number) => t.forEach(id => { pts[id] = tot[i] > 0 ? premio[ord.indexOf(tot[i])] ?? 0 : 0; }));
      ctx.encerrar(pts);
    }
  },
  ver(s, id, ctx) {
    return { dur: s.dur, arsenal: s.arsenal, times: s.times, cores: s.cores, vida: s.vida, ab: s.ab, cai: s.cai, feed: s.feed, volta: s.volta[id] ? Math.max(0, s.volta[id] - ctx.agora) : null, foraDe: Object.keys(s.volta) };
  },
};
