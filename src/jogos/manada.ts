import type { Jogo } from '../tipos';
import { colocacao, texto } from '../tipos';
import { MANADA } from './banco';

export const chaveResp = (t: string) => {
  const p = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  if (p.length > 1) while (p.length > 1 && ['o', 'a', 'os', 'as', 'um', 'uma', 'de', 'do', 'da'].includes(p[0])) p.shift();
  return p.map(x => x.length > 3 ? x.replace(/s$/, '') : x).join(' ');
};
const nova = (s: any, ctx: any) => { s.fase = 'escreve'; s.resp = {}; s.ok = {}; s.fim = ctx.agora + 35000; };
const juntar = (s: any, ctx: any) => {
  const g: Record<string, any> = {};
  for (const [id, t] of Object.entries(s.resp) as [string, string][]) { const k = chaveResp(t); if (!k) continue; (g[k] ??= { t, ids: [] }).ids.push(id); }
  s.grupos = Object.values(g).sort((a: any, b: any) => b.ids.length - a.ids.length);
  s.fase = 'mostra'; s.ok = {}; s.fim = ctx.agora + 40000; julgar(s);
};
const julgar = (s: any) => {
  const g = s.grupos as any[], max = Math.max(0, ...g.map(x => x.ids.length)), top = g.filter(x => x.ids.length === max), so = g.filter(x => x.ids.length === 1);
  s.certos = max >= 2 && top.length === 1 ? top[0].ids : [];
  s.isolado = so.length === 1 && g.length > 1 ? so[0].ids[0] : null;
};
const fechar = (s: any, ctx: any) => {
  s.certos.forEach((i: string) => { s.tot[i]++; });
  if (s.isolado) s.ovelha = s.isolado;
  s.r++;
  if (s.r < s.perg.length) return nova(s, ctx);
  const pts = { ...s.tot };
  if (s.ovelha) pts[s.ovelha] = Math.max(0, pts[s.ovelha] - 2);
  ctx.encerrar(colocacao(pts), pts);
};
export const manada: Jogo = {
  id: 'manada', min: 3,
  iniciar(ctx, op) {
    const s: any = { r: 0, perg: ctx.sortear(MANADA, 'man', op.curto ? 5 : 8), tot: Object.fromEntries(ctx.js.map(j => [j.id, 0])), ovelha: null, juiz: null };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a) {
    if (s.fase === 'escreve' && texto(a.txt)) s.resp[id] = texto(a.txt, 40);
    if (s.fase === 'mostra') {
      // "é a mesma coisa": junta duas respostas; qualquer um pode, a mesa fiscaliza
      const g = s.grupos;
      if (Number.isInteger(a.de) && Number.isInteger(a.para) && a.de !== a.para && g[a.de] && g[a.para] && a.qtd === g.length) {
        g[a.para].ids.push(...g[a.de].ids); g.splice(a.de, 1); g.sort((x: any, y: any) => y.ids.length - x.ids.length); s.ok = {}; julgar(s);
      } else if (a.ok) s.ok[id] = 1;
    }
  },
  checar(s, ctx) {
    if (s.fase === 'escreve' && ctx.todos(s.resp)) juntar(s, ctx);
    else if (s.fase === 'mostra' && ctx.todos(s.ok)) fechar(s, ctx);
  },
  tempo(s, ctx) { if (s.fase === 'escreve') juntar(s, ctx); else fechar(s, ctx); },
  ver(s, id) {
    const m = s.fase === 'mostra';
    return { r: s.r, n: s.perg.length, perg: s.perg[Math.min(s.r, s.perg.length - 1)], minha: s.resp[id], feito: Object.fromEntries(Object.keys(s.resp).map(k => [k, 1])), tot: s.tot, ovelha: s.ovelha, ok: s.ok, ...(m ? { grupos: s.grupos, certos: s.certos, isolado: s.isolado } : {}) };
  },
};
