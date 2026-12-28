import type { Jogo } from '../tipos';
import { embaralhar, texto } from '../tipos';
import { TEMAS_CEM } from './banco';

const RODADAS = 3;
const nova = (s: any, ctx: any) => {
  const nums = embaralhar(Array.from({ length: 100 }, (_, i) => i + 1));
  Object.assign(s, { fase: 'dica', num: Object.fromEntries(s.ids.map((i: string, k: number) => [i, nums[k]])), dicas: {}, lista: [], pronto: {}, viu: 0, fim: ctx.agora + 75000 });
};
const ordenar = (s: any, ctx: any) => {
  s.lista = embaralhar(Object.keys(s.dicas)); s.pronto = {};
  if (s.lista.length < 2) return proxima(s, ctx);
  s.fase = 'ordena'; s.fim = ctx.agora + 120000;
};
const revelar = (s: any, ctx: any) => { s.fase = 'revela'; s.viu = 1; s.fim = ctx.agora + 2200; };
const erros = (s: any) => s.lista.filter((id: string, i: number) => i > 0 && s.num[id] < s.num[s.lista[i - 1]]).length;
const proxima = (s: any, ctx: any) => {
  s.r++;
  if (s.r >= RODADAS) return ctx.encerrar(Object.fromEntries(s.ids.map((i: string) => [i, s.pts0])));
  nova(s, ctx);
};
export const cem: Jogo = {
  id: 'cem', min: 3,
  iniciar(ctx) {
    const s: any = { r: 0, ids: ctx.js.map(j => j.id), temas: ctx.sortear(TEMAS_CEM, 'cem', RODADAS), pts0: 0, hist: [] };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a) {
    if (s.fase === 'dica' && texto(a.dica)) s.dicas[id] = texto(a.dica, 40);
    if (s.fase === 'ordena') {
      if (a.mv && s.lista.includes(a.mv)) {
        const l = s.lista.filter((x: string) => x !== a.mv);
        l.splice(Math.max(0, Math.min(l.length, a.para | 0)), 0, a.mv);
        if (l.join() !== s.lista.join()) { s.lista = l; s.pronto = {}; }
      }
      if (a.pronto !== undefined) { if (a.pronto) s.pronto[id] = 1; else delete s.pronto[id]; }
    }
  },
  checar(s, ctx) {
    if (s.fase === 'dica' && ctx.todos(s.dicas)) ordenar(s, ctx);
    else if (s.fase === 'ordena' && ctx.todos(s.pronto)) revelar(s, ctx);
  },
  tempo(s, ctx) {
    if (s.fase === 'dica') ordenar(s, ctx);
    else if (s.fase === 'ordena') revelar(s, ctx);
    else if (s.fase === 'revela') {
      if (s.viu < s.lista.length) { s.viu++; s.fim = ctx.agora + (s.viu === s.lista.length ? 7000 : 1700); if (s.viu === s.lista.length) { const e = erros(s), g = e === 0 ? 2 : e === 1 ? 1 : 0; s.pts0 += g; s.hist.push({ e, g }); } }
      else proxima(s, ctx);
    }
  },
  ver(s, id) {
    const v = s.fase === 'revela';
    return { r: s.r, n: RODADAS, tema: s.temas[Math.min(s.r, RODADAS - 1)], num: s.num[id], dicas: s.fase === 'dica' ? undefined : s.dicas, minha: s.dicas[id], feito: Object.fromEntries(Object.keys(s.dicas).map(k => [k, 1])), lista: s.lista, pronto: s.pronto, hist: s.hist,
      viu: v ? s.viu : 0, nums: v ? Object.fromEntries(s.lista.slice(0, s.viu).map((i: string) => [i, s.num[i]])) : {} };
  },
};
