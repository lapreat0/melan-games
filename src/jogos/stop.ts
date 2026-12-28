import type { Jogo } from '../tipos';
import { colocacao, embaralhar, texto } from '../tipos';
import { STOP_CATS, STOP_LETRAS } from './banco';
import { chaveResp } from './manada';
const N = 6;
const nova = (s: any, ctx: any) => { s.fase = 'letra'; s.resp = {}; s.quem = null; s.cats = s.todas.slice(s.r * N, s.r * N + N); s.fim = ctx.agora + 3800; };
const parar = (s: any, ctx: any, quem: string | null) => { s.fase = 'entrega'; s.quem = quem; s.entregou = {}; s.fim = ctx.agora + 2600; };
/** pontos de cada resposta da categoria atual: 15 só um respondeu, 10 única, 5 repetida */
export const avaliar = (s: any, ctx: any) => {
  const on = ctx.js.filter((j: any) => j.on).length, val: Record<string, string> = {};
  for (const id of s.ids) {
    const t = s.resp[id]?.[s.k], k = chaveResp(t ?? '');
    if (!k || k[0] !== s.letra.toLowerCase()) continue;
    if ((s.veto[id]?.length ?? 0) * 2 > on - 1) continue; // a maioria dos outros recusou
    val[id] = k;
  }
  const l = Object.values(val);
  return Object.fromEntries(s.ids.map((i: string) => [i, !val[i] ? 0 : l.length === 1 ? 15 : l.filter(x => x === val[i]).length > 1 ? 5 : 10]));
};
const conferir = (s: any, ctx: any, k: number) => { s.fase = 'confere'; s.k = k; s.veto = {}; s.ok = {}; s.fim = ctx.agora + 40000; };
const fechar = (s: any, ctx: any) => {
  const p: Record<string, number> = avaliar(s, ctx);
  for (const i of s.ids) s.tot[i] += p[i];
  if (s.k + 1 < N) return conferir(s, ctx, s.k + 1);
  s.r++;
  if (s.r < s.letras.length) { s.letra = s.letras[s.r]; return nova(s, ctx); }
  ctx.encerrar(colocacao(s.tot), s.tot);
};
export const stop: Jogo = {
  id: 'stop', min: 2,
  iniciar(ctx, op) {
    const ids = ctx.js.map(j => j.id), r = op.n === 1 ? 1 : 2, letras = [...new Set(embaralhar(STOP_LETRAS))].slice(0, r);
    const s: any = { r: 0, ids, letras, letra: letras[0], todas: embaralhar(ctx.sortear(STOP_CATS, 'stop', r * N)), tot: Object.fromEntries(ids.map(i => [i, 0])) };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a, ctx) {
    const l = Array.isArray(a.l) ? a.l.slice(0, N).map((x: unknown) => texto(x, 28)) : null;
    if ((s.fase === 'escreve' || s.fase === 'entrega') && l) s.resp[id] = l;
    if (s.fase === 'escreve' && a.stop && l && l.length === N && l.every((x: string) => chaveResp(x)[0] === s.letra.toLowerCase())) { parar(s, ctx, id); s.entregou[id] = 1; }
    else if (s.fase === 'entrega' && l) s.entregou[id] = 1;
    if (s.fase === 'confere') {
      if (a.veto && a.veto !== id && a.k === s.k) { const v = (s.veto[a.veto] ??= []); s.veto[a.veto] = v.includes(id) ? v.filter((x: string) => x !== id) : [...v, id]; }
      if (a.ok && a.k === s.k) s.ok[id] = 1;
    }
  },
  checar(s, ctx) { if (s.fase === 'entrega' && ctx.todos(s.entregou)) conferir(s, ctx, 0); else if (s.fase === 'confere' && ctx.todos(s.ok)) fechar(s, ctx); },
  tempo(s, ctx) {
    if (s.fase === 'letra') { s.fase = 'escreve'; s.fim = ctx.agora + 100000; }
    else if (s.fase === 'escreve') parar(s, ctx, null);
    else if (s.fase === 'entrega') conferir(s, ctx, 0);
    else fechar(s, ctx);
  },
  ver(s, _id, ctx) {
    const c = s.fase === 'confere';
    return { r: s.r, n: s.letras.length, letra: s.letra, cats: s.cats, quem: s.quem, tot: s.tot, ...(c ? { k: s.k, resp: Object.fromEntries(s.ids.map((i: string) => [i, s.resp[i]?.[s.k] ?? ''])), veto: s.veto, val: avaliar(s, ctx), ok: s.ok } : {}) };
  },
};
