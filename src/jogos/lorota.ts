import type { Jogo } from '../tipos';
import { colocacao, embaralhar, texto } from '../tipos';
import { FATOS } from './fatos';
import { chaveResp } from './manada';
const nova = (s: any, ctx: any) => { s.fase = 'mente'; s.ment = {}; s.voto = {}; s.ok = {}; s.fim = ctx.agora + 60000; };
const abrir = (s: any, ctx: any) => {
  const g: Record<string, any> = {}, v = s.fatos[s.r][1];
  for (const [id, t] of Object.entries(s.ment) as [string, string][]) (g[chaveResp(t)] ??= { t, de: [] }).de.push(id);
  s.ops = embaralhar([...Object.values(g), { t: v, de: [], v: true }]); s.fase = 'escolhe'; s.fim = ctx.agora + 35000;
};
const mostrar = (s: any, ctx: any) => {
  s.fase = 'mostra'; s.fim = ctx.agora + 45000; s.ganhos = Object.fromEntries(s.ids.map((i: string) => [i, 0]));
  for (const [id, k] of Object.entries(s.voto) as [string, number][]) { const o = s.ops[k]; if (o.v) s.ganhos[id] += 2; else o.de.forEach((x: string) => { s.ganhos[x]++; }); }
  s.ids.forEach((i: string) => { s.tot[i] += s.ganhos[i]; });
};
export const lorota: Jogo = {
  id: 'lorota', min: 3,
  iniciar(ctx, op) {
    const ids = ctx.js.map(j => j.id), s: any = { r: 0, ids, fatos: ctx.sortear(FATOS, 'fatos', op.n === 3 ? 3 : 5), tot: Object.fromEntries(ids.map(i => [i, 0])) };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a, ctx) {
    if (s.fase === 'mente' && texto(a.txt)) {
      const t = texto(a.txt, 40).toLowerCase();
      // acertou a verdade sem querer: pede outra, sem contar para ninguém
      if (chaveResp(t) === chaveResp(s.fatos[s.r][1])) return ctx.fx(id, { t: 'verdade' });
      s.ment[id] = t;
    }
    if (s.fase === 'escolhe' && Number.isInteger(a.k) && s.ops[a.k] && !s.ops[a.k].de.includes(id)) s.voto[id] = a.k;
    if (s.fase === 'mostra' && a.ok) s.ok[id] = 1;
  },
  checar(s, ctx) {
    if (s.fase === 'mente' && ctx.todos(s.ment)) abrir(s, ctx); else if (s.fase === 'escolhe' && ctx.todos(s.voto)) mostrar(s, ctx);
    else if (s.fase === 'mostra' && ctx.todos(s.ok)) this.tempo(s, ctx);
  },
  tempo(s, ctx) {
    if (s.fase === 'mente') abrir(s, ctx); else if (s.fase === 'escolhe') mostrar(s, ctx);
    else { s.r++; if (s.r < s.fatos.length) nova(s, ctx); else ctx.encerrar(colocacao(s.tot), s.tot); }
  },
  ver(s, id) {
    const m = s.fase === 'mostra', f = s.fatos[Math.min(s.r, s.fatos.length - 1)], so = (o: any) => Object.fromEntries(Object.keys(o).map(k => [k, 1]));
    return { r: s.r, n: s.fatos.length, frase: f[0], minha: s.ment[id], feito: so(s.fase === 'mente' ? s.ment : s.voto), ok: s.ok, meu: s.voto[id],
      ops: s.fase === 'mente' ? undefined : s.ops?.map((o: any) => m ? o : { t: o.t, meu: o.de.includes(id) }), ...(m ? { voto: s.voto, ganhos: s.ganhos, certa: f[1], porque: f[2] } : {}) };
  },
};
