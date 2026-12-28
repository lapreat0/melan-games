import type { Jogo } from '../tipos';
import { embaralhar } from '../tipos';
import { CATEGORIAS } from './banco';

const votar = (s: any, ctx: any) => {
  s.fase = 'voto'; s.votos = {}; s.fim = ctx.agora + 45000;
};
const apurar = (s: any, ctx: any) => {
  const c: Record<string, number> = {};
  Object.values(s.votos).forEach((v: any) => { c[v] = (c[v] || 0) + 1; });
  const max = Math.max(0, ...Object.values(c)), top = Object.keys(c).filter(k => c[k] === max);
  s.acusado = top.length === 1 ? top[0] : null;
  if (s.acusado === s.imp) { s.fase = 'chute'; s.fim = ctx.agora + 30000; } else terminar(s, ctx, null);
};
const terminar = (s: any, ctx: any, chute: string | null) => {
  s.chute = chute;
  const pego = s.acusado === s.imp, acertou = chute === s.palavra, pts: any = {};
  for (const j of ctx.js) pts[j.id] = j.id === s.imp ? (!pego ? 4 : acertou ? 2 : 0) : (pego && !acertou ? 2 : 0) + (s.votos[j.id] === s.imp ? 1 : 0);
  s.venceu = !pego ? 'impostor' : acertou ? 'impostor' : 'grupo';
  ctx.encerrar(pts);
};
export const impostor: Jogo = {
  id: 'impostor', min: 3,
  iniciar(ctx, op) {
    const [cat] = ctx.sortear(CATEGORIAS, 'cat'), [a, b] = embaralhar(cat.itens);
    return { fase: 'carta', cego: op.modo === 'cego', cat: cat.nome, itens: embaralhar(cat.itens), palavra: a, outra: b, imp: embaralhar(ctx.js)[0].id, visto: {}, ordem: ctx.js.map(j => j.id), vez: 0, votos: {}, fim: null };
  },
  acao(s, id, a, ctx) {
    if (s.fase === 'carta' && a.visto) s.visto[id] = 1;
    if (s.fase === 'dicas' && a.falei && s.ordem[s.vez % s.ordem.length] === id) proxima(s, ctx);
    if (s.fase === 'debate' && a.votar) { s.querem[id] = 1; }
    if (s.fase === 'voto' && a.voto && a.voto !== id && s.ordem.includes(a.voto)) s.votos[id] = a.voto;
    if (s.fase === 'chute' && id === s.imp && s.itens.includes(a.chute)) terminar(s, ctx, a.chute);
  },
  checar(s, ctx) {
    if (s.fase === 'carta' && ctx.todos(s.visto)) { s.fase = 'dicas'; s.vez = 0; pularAusente(s, ctx); }
    else if (s.fase === 'dicas') pularAusente(s, ctx);
    else if (s.fase === 'debate' && ctx.todos(s.querem)) votar(s, ctx);
    else if (s.fase === 'voto' && ctx.todos(s.votos)) apurar(s, ctx);
  },
  tempo(s, ctx) {
    if (s.fase === 'carta') { s.fase = 'dicas'; s.vez = 0; pularAusente(s, ctx); }
    else if (s.fase === 'dicas') proxima(s, ctx);
    else if (s.fase === 'debate') votar(s, ctx);
    else if (s.fase === 'voto') apurar(s, ctx);
    else if (s.fase === 'chute') terminar(s, ctx, null);
  },
  ver(s, id) {
    const eu = id === s.imp, fim = s.fase === 'fim';
    return {
      cat: s.cat, cego: s.cego, visto: s.visto, ordem: s.ordem, vez: s.vez, querem: s.querem, votou: Object.keys(s.votos), meuVoto: s.votos[id],
      // no modo "ninguém sabe", o impostor recebe outra palavra e não desconfia
      palavra: eu ? (s.cego ? s.outra : null) : s.palavra, souImp: eu && (!s.cego || s.fase === 'chute' || fim),
      acusado: s.fase === 'chute' || fim ? s.acusado : undefined, itens: s.fase === 'chute' && eu ? s.itens : undefined,
      ...(fim ? { imp: s.imp, certa: s.palavra, outra: s.outra, chute: s.chute, votos: s.votos, venceu: s.venceu } : {}),
    };
  },
};
function pularAusente(s: any, ctx: any) {
  while (s.fase === 'dicas' && !ctx.js.find((j: any) => j.id === s.ordem[s.vez % s.ordem.length])?.on) proxima(s, ctx);
}
function proxima(s: any, ctx: any) {
  s.vez++;
  if (s.vez >= s.ordem.length * 2) { s.fase = 'debate'; s.querem = {}; s.fim = ctx.agora + 90000; }
}
