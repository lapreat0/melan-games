import type { Ctx, Jogo } from '../tipos';
import { colocacao, embaralhar } from '../tipos';
import { CACA, CACA_LIVRE } from './banco';
const PREMIO = [4, 3, 2, 1];
const nova = (s: any, ctx: Ctx) => { s.fase = 'grita'; s.achou = []; s.nao = {}; s.veto = {}; s.ok = {}; s.fim = ctx.agora + 4200; };
const mostrar = (s: any, ctx: Ctx) => { s.fase = 'mostra'; s.fim = ctx.agora + 40000; };
/** quem vale, na ordem em que achou */
const validos = (s: any, ctx: Ctx) => { const on = ctx.js.filter(j => j.on).length; return s.achou.filter((a: any) => (s.veto[a.id]?.length ?? 0) * 2 <= on - 1); };
const ganhos = (s: any, ctx: Ctx) => Object.fromEntries(validos(s, ctx).map((a: any, i: number) => [a.id, PREMIO[i] ?? 1]));
export const cacada: Jogo = {
  id: 'cacada', min: 2,
  iniciar(ctx, op) {
    const ids = ctx.js.map(j => j.id), n = op.n === 8 ? 8 : 5, livres = Math.floor(n * .4);
    const s: any = { r: 0, ids, itens: embaralhar([...ctx.sortear(CACA, 'caca', n - livres), ...ctx.sortear(CACA_LIVRE, 'cacalivre', livres)]), tot: Object.fromEntries(ids.map(i => [i, 0])) };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a, ctx) {
    if (s.fase === 'caca') {
      if (typeof a.foto === 'string' && a.foto.length < 24000 && a.foto.startsWith('data:image/jpeg;base64,') && a.r === s.r && !s.achou.some((x: any) => x.id === id)) {
        s.achou.push({ id, foto: a.foto, ia: !!a.ia, t: Math.round((ctx.agora - s.t0) / 100) / 10 });
        ctx.fx(null, { t: 'achou', q: id });
        // depois do primeiro, os outros têm no máximo mais 25 segundos
        s.fim = Math.min(s.fim, ctx.agora + 25000);
      }
      if (a.nao) s.nao[id] = 1;
    }
    if (s.fase === 'mostra') {
      if (a.veto && a.veto !== id) { const v = s.veto[a.veto] ?? []; s.veto[a.veto] = v.includes(id) ? v.filter((x: string) => x !== id) : [...v, id]; }
      if (a.ok) s.ok[id] = 1;
    }
  },
  checar(s, ctx) {
    if (s.fase === 'caca') {
      if (ctx.todos({ ...s.nao, ...Object.fromEntries(s.achou.map((a: any) => [a.id, 1])) })) mostrar(s, ctx);
    } else if (s.fase === 'mostra' && ctx.todos(s.ok)) this.tempo(s, ctx);
  },
  tempo(s, ctx) {
    if (s.fase === 'grita') { s.fase = 'caca'; s.t0 = ctx.agora; s.fim = ctx.agora + 75000; }
    else if (s.fase === 'caca') mostrar(s, ctx);
    else {
      for (const [i, n] of Object.entries(ganhos(s, ctx)) as [string, number][]) s.tot[i] += n;
      s.r++; if (s.r < s.itens.length) nova(s, ctx); else ctx.encerrar(colocacao(s.tot), s.tot);
    }
  },
  ver(s, id, ctx) {
    const [t, c] = s.itens[Math.min(s.r, s.itens.length - 1)], m = s.fase === 'mostra';
    return { r: s.r, n: s.itens.length, item: t, classe: c, nao: s.nao, ok: s.ok, tot: s.tot, eu: s.achou.some((a: any) => a.id === id), achou: s.achou.map((a: any) => m ? a : { id: a.id }), veto: m ? s.veto : {}, ganhos: m ? ganhos(s, ctx) : {} };
  },
};
