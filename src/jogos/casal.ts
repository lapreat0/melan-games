import type { Jogo } from '../tipos';
import { colocacao, embaralhar } from '../tipos';
import { DO_PAR, QUEM_DOS_DOIS } from './banco';

const RODADAS = 8;
export function montarCasais(js: { id: string; par: string | null }[]): string[][] {
  const livres = [...js], casais: string[][] = [];
  for (const j of js) if (j.par && livres.includes(j)) { const p = livres.find(x => x.id === j.par); if (p) { casais.push([j.id, p.id]); livres.splice(livres.indexOf(j), 1); livres.splice(livres.indexOf(p), 1); } }
  while (livres.length > 1) casais.push([livres.shift()!.id, livres.shift()!.id]);
  return casais;
}
const nova = (s: any, ctx: any) => { s.fase = 'responde'; s.resp = {}; s.ok = {}; s.fim = ctx.agora + 25000; };
const mostrar = (s: any, ctx: any) => {
  s.fase = 'mostra'; s.ok = {}; s.fim = ctx.agora + 25000;
  s.bateu = s.casais.map(([a, b]: string[], i: number) => { const ok = s.resp[a] !== undefined && s.resp[a] === s.resp[b]; if (ok) s.tot[i]++; return ok; });
};
const seguir = (s: any, ctx: any) => {
  s.r++;
  if (s.r < RODADAS) return nova(s, ctx);
  const pts: any = {};
  s.casais.forEach((c: string[], i: number) => c.forEach(id => { pts[id] = s.tot[i]; }));
  ctx.encerrar(colocacao(pts), pts);
};
export const casal: Jogo = {
  id: 'casal', min: 2,
  iniciar(ctx) {
    const casais = montarCasais(ctx.js), q = ctx.sortear(QUEM_DOS_DOIS, 'qdd', 5), d = ctx.sortear(DO_PAR, 'par', 3);
    const perg = embaralhar([...q.map(t => ({ t })), ...d.map(([t, op], i) => ({ t, op, lado: (i + (Math.random() > .5 ? 1 : 0)) % 2 }))]);
    const s: any = { r: 0, casais, perg, tot: casais.map(() => 0) };
    nova(s, ctx);
    return s;
  },
  acao(s, id, a) {
    if (s.fase === 'responde' && s.casais.some((c: string[]) => c.includes(id))) {
      const p = s.perg[s.r], c = s.casais.find((x: string[]) => x.includes(id));
      if (p.op ? Number.isInteger(a.r) && p.op[a.r] : c.includes(a.r)) s.resp[id] = a.r;
    }
    if (s.fase === 'mostra' && a.ok) s.ok[id] = 1;
  },
  checar(s, ctx) {
    const fora = ctx.js.filter(j => !s.casais.some((c: string[]) => c.includes(j.id))).map(j => j.id);
    if (s.fase === 'responde' && ctx.todos(s.resp, fora)) mostrar(s, ctx);
    else if (s.fase === 'mostra' && ctx.todos(s.ok, fora)) seguir(s, ctx);
  },
  tempo(s, ctx) { if (s.fase === 'responde') mostrar(s, ctx); else seguir(s, ctx); },
  ver(s, id) {
    const m = s.fase === 'mostra', p = s.perg[Math.min(s.r, RODADAS - 1)];
    return { r: s.r, n: RODADAS, p, casais: s.casais, tot: s.tot, minha: s.resp[id], feito: Object.fromEntries(Object.keys(s.resp).map(k => [k, 1])), ok: s.ok, resp: m ? s.resp : undefined, bateu: m ? s.bateu : undefined };
  },
};
