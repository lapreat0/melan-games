import type { Jogo } from '../tipos';
import { colocacao, texto } from '../tipos';
import { DESENHOS } from './banco';

const T_DES = 75000, T_ADV = 40000;
const abrir = (s: any, ctx: any) => { s.feito = {}; s.fase = s.passo % 2 ? 'adivinha' : 'desenha'; s.fim = ctx.agora + (s.passo % 2 ? T_ADV : T_DES) + 2500; };
const seguir = (s: any, ctx: any) => {
  s.cadeias.forEach((c: any, i: number) => {
    const a = s.ids[(i + s.passo) % s.ids.length];
    if (c.itens.length === s.passo) c.itens.push(s.passo % 2 ? { q: a, txt: s.feito[a] || '(não deu tempo)' } : { q: a, des: s.feito[a] || [] });
  });
  s.passo++;
  if (s.passo < s.total) return abrir(s, ctx);
  s.fase = 'album'; s.fim = null; s.c = 0; s.i = 0; s.curtidas = {}; s.salvou = {};
};
const virar = (s: any, ctx: any) => {
  if (s.i < s.cadeias[s.c].itens.length) s.i++;
  else if (s.c < s.cadeias.length - 1) { s.c++; s.i = 0; }
  else {
    const pts: any = {}; ctx.js.forEach((j: any) => { pts[j.id] = 0; });
    Object.values(s.curtidas).forEach((l: any) => l.de.forEach(() => { pts[l.autor]++; }));
    s.cadeias.forEach((c: any, k: number) => { if (s.salvou[k]) c.itens.forEach((x: any) => { pts[x.q] = (pts[x.q] ?? 0) + 1; }); });
    ctx.encerrar(colocacao(pts), pts);
  }
};
/** aceita só traços no formato [cor, espessura, x, y, x, y…] */
const limpar = (d: any) => (Array.isArray(d) ? d : []).slice(0, 400).filter((t: any) => Array.isArray(t) && t.length >= 4).map((t: any[]) => t.slice(0, 1200).map(n => Math.round(Number(n)) || 0));
export const rabisco: Jogo = {
  id: 'rabisco', min: 3,
  iniciar(ctx) {
    const ids = ctx.js.map(j => j.id), n = ids.length, frases = ctx.sortear(DESENHOS, 'des', n);
    const s: any = { ids, passo: 0, total: Math.min(6, n % 2 ? n - 1 : n), cadeias: frases.map(f => ({ frase: f, itens: [] })), feito: {} };
    abrir(s, ctx);
    return s;
  },
  acao(s, id, a, ctx) {
    if (s.fase === 'desenha' && a.des) s.feito[id] = limpar(a.des);
    if (s.fase === 'adivinha' && a.txt !== undefined) s.feito[id] = texto(a.txt, 60);
    if (s.fase === 'album') {
      const c = s.cadeias[s.c], x = c.itens[s.i - 1], dono = s.ids[s.c];
      const livre = !ctx.js.find(j => j.id === dono)?.on;
      if (a.vira && a.em === s.c * 100 + s.i && (id === dono || livre)) virar(s, ctx);
      if (a.salvou !== undefined && id === dono) s.salvou[s.c] = !!a.salvou;
      if (a.curte && x && x.q !== id) {
        const k = `${s.c}-${s.i - 1}`, l = (s.curtidas[k] ??= { autor: x.q, de: [] });
        l.de = l.de.includes(id) ? l.de.filter((y: string) => y !== id) : [...l.de, id];
      }
    }
  },
  checar(s, ctx) { if ((s.fase === 'desenha' || s.fase === 'adivinha') && ctx.todos(s.feito)) seguir(s, ctx); },
  tempo(s, ctx) { if (s.fase === 'album') virar(s, ctx); else seguir(s, ctx); },
  ver(s, id) {
    const n = s.ids.length, base = { passo: s.passo, total: s.total, feito: Object.fromEntries(Object.keys(s.feito).map(k => [k, 1])) };
    if (s.fase === 'desenha' || s.fase === 'adivinha') {
      const i = (s.ids.indexOf(id) - s.passo % n + n) % n, c = s.cadeias[i], u = c.itens[s.passo - 1];
      return { ...base, frase: s.passo === 0 ? c.frase : u?.txt, des: u?.des };
    }
    if (s.fase !== 'album') return base;
    const c = s.cadeias[s.c];
    return { ...base, c: s.c, i: s.i, em: s.c * 100 + s.i, dono: s.ids[s.c], frase: c.frase, qtd: c.itens.length, n: s.cadeias.length, item: c.itens[s.i - 1] ?? null, curtiu: s.curtidas[`${s.c}-${s.i - 1}`]?.de ?? [], salvou: s.salvou[s.c] };
  },
};
