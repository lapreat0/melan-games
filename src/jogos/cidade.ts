/* Cidade Dorme sem mestre: o app sorteia, recebe as escolhas em segredo e narra. */
import type { Ctx, Jogo } from '../tipos';
import { embaralhar } from '../tipos';
import { NARRA } from './banco';
const um = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const vivos = (s: any): string[] => s.ids.filter((i: string) => !s.mortos[i]);
const maus = (s: any) => vivos(s).filter(i => s.papel[i] === 'assassino');
const narrar = (s: any, t: string) => { s.narra = { k: (s.narra?.k ?? 0) + 1, t }; };
const PAPEL: Record<string, string> = { assassino: 'o assassino', anjo: 'o anjo', detetive: 'o detetive', cidadao: 'um cidadão inocente' };
const noite = (s: any, ctx: Ctx) => { s.fase = 'noite'; s.dia++; s.esc = {}; s.ok = {}; narrar(s, um(NARRA.noite)); s.fim = ctx.agora + 50000; };
const maisVotado = (v: Record<string, string>) => { const c: Record<string, number> = {}; Object.values(v).forEach(x => { c[x] = (c[x] ?? 0) + 1; }); const m = Math.max(0, ...Object.values(c)), t = Object.keys(c).filter(k => c[k] === m); return t.length === 1 ? t[0] : null; };
const acabou = (s: any, ctx: Ctx) => {
  const m = maus(s).length, v = vivos(s).length;
  if (m > 0 && m < v - m) return false;
  s.venceu = m === 0 ? 'cidade' : 'assassino';
  const pts = Object.fromEntries(s.ids.map((i: string) => [i, s.papel[i] === 'assassino' ? (m ? 5 : 0) : m ? (s.papel[i] === 'cidadao' && s.palpite[i] && s.papel[s.palpite[i]] === 'assassino' ? 1 : 0) : 3 + (s.mortos[i] ? 0 : 1)]));
  narrar(s, m === 0 ? 'O assassino caiu. A cidade venceu e a festa continua.' : 'O assassino venceu. A cidade nunca mais dormiu tranquila.');
  ctx.encerrar(pts);
  return true;
};
const amanhecer = (s: any, ctx: Ctx) => {
  const ataque = Object.fromEntries(Object.entries(s.esc as Record<string, string>).filter(([i]) => !s.mortos[i] && s.papel[i] === 'assassino'));
  const alvo = maisVotado(ataque) ?? Object.values(ataque)[0] ?? null, anjo = vivos(s).find(i => s.papel[i] === 'anjo'), protegido = anjo ? s.esc[anjo] ?? null : null;
  s.anjoAntes = protegido;
  for (const i of s.ids) { if (s.papel[i] === 'cidadao' && !s.mortos[i] && s.esc[i]) s.palpite[i] = s.esc[i]; if (s.mortos[i] && s.esc[i] && !s.mortos[s.esc[i]]) ctx.fx(s.esc[i], { t: 'frio' }); }
  s.vitima = alvo && alvo !== protegido ? alvo : null;
  if (s.vitima) s.mortos[s.vitima] = 'noite';
  narrar(s, 'Amanheceu. ' + (s.vitima ? um(NARRA.morte).replace('{v}', ctx.nome(s.vitima)) + ` Era ${PAPEL[s.papel[s.vitima]]}.` : um(alvo ? NARRA.salvo : NARRA.nada)));
  s.fase = 'manha'; s.ok = {}; s.fim = ctx.agora + 25000;
};
const debater = (s: any, ctx: Ctx) => { if (acabou(s, ctx)) return; s.fase = 'debate'; s.querem = {}; s.fim = ctx.agora + 120000; };
const votar = (s: any, ctx: Ctx) => { s.fase = 'voto'; s.votos = {}; s.fim = ctx.agora + 45000; };
const julgar = (s: any, ctx: Ctx) => {
  const x = maisVotado(s.votos), r = x && x !== 'ninguem' ? x : null;
  s.preso = r; if (r) s.mortos[r] = 'voto';
  narrar(s, r ? `A cidade decidiu: ${ctx.nome(r)} está fora. Era ${PAPEL[s.papel[r]]}.` : 'A cidade não chegou a um acordo. Ninguém sai hoje.');
  s.fase = 'julga'; s.ok = {}; s.fim = ctx.agora + 20000;
};
export const cidade: Jogo = {
  id: 'cidade', min: 4,
  iniciar(ctx) {
    const ids = ctx.js.map(j => j.id), n = ids.length, papeis = ['assassino', ...(n >= 8 ? ['assassino'] : []), 'detetive', 'anjo'], m = embaralhar(ids);
    return { fase: 'papel', ids, dia: 0, papel: Object.fromEntries(m.map((i, k) => [i, papeis[k] ?? 'cidadao'])), mortos: {}, visto: {}, palpite: {}, achados: {}, anjoAntes: null, narra: null, fim: null };
  },
  acao(s, id, a, ctx) {
    const vivo = !s.mortos[id], alvoVivo = a.alvo && s.ids.includes(a.alvo) && !s.mortos[a.alvo];
    if (s.fase === 'papel' && a.visto) s.visto[id] = 1;
    if (s.fase === 'noite' && alvoVivo && s.esc[id] === undefined) {
      const p = s.papel[id];
      if (vivo && p !== 'anjo' && a.alvo === id) return;
      if (vivo && p === 'assassino' && s.papel[a.alvo] === 'assassino') return;
      if (vivo && p === 'anjo' && a.alvo === s.anjoAntes) return;
      s.esc[id] = a.alvo;
      if (vivo && p === 'detetive') s.achados[a.alvo] = s.papel[a.alvo] === 'assassino';
    }
    if ((s.fase === 'manha' || s.fase === 'julga') && a.ok) s.ok[id] = 1;
    if (s.fase === 'debate' && a.votar && vivo) s.querem[id] = 1;
    if (s.fase === 'voto' && vivo && (a.voto === 'ninguem' || (a.voto !== id && s.ids.includes(a.voto) && !s.mortos[a.voto]))) s.votos[id] = a.voto;
    void ctx;
  },
  checar(s, ctx) {
    const m = Object.keys(s.mortos);
    if (s.fase === 'papel' && ctx.todos(s.visto)) noite(s, ctx);
    else if (s.fase === 'noite' && ctx.todos(s.esc, m)) amanhecer(s, ctx);
    else if (s.fase === 'manha' && ctx.todos(s.ok)) debater(s, ctx);
    else if (s.fase === 'debate' && ctx.todos(s.querem, m)) votar(s, ctx);
    else if (s.fase === 'voto' && ctx.todos(s.votos, m)) julgar(s, ctx);
    else if (s.fase === 'julga' && ctx.todos(s.ok) && !acabou(s, ctx)) noite(s, ctx);
  },
  tempo(s, ctx) {
    if (s.fase === 'papel') noite(s, ctx); else if (s.fase === 'noite') amanhecer(s, ctx); else if (s.fase === 'manha') debater(s, ctx);
    else if (s.fase === 'debate') votar(s, ctx); else if (s.fase === 'voto') julgar(s, ctx); else if (!acabou(s, ctx)) noite(s, ctx);
  },
  ver(s, id) {
    const p = s.papel[id], fim = s.fase === 'fim', m = !!s.mortos[id];
    return {
      dia: s.dia, papel: p, morto: m, mortos: s.mortos, narra: s.narra, visto: s.visto, ok: s.ok, querem: s.querem, escolhi: s.esc?.[id], anjoAntes: p === 'anjo' ? s.anjoAntes : undefined, achados: p === 'detetive' ? s.achados : undefined,
      feito: s.fase === 'noite' ? Object.fromEntries(Object.keys(s.esc).filter(i => !s.mortos[i]).map(i => [i, 1])) : undefined, votou: s.votos ? Object.fromEntries(Object.keys(s.votos).map(i => [i, 1])) : {}, meuVoto: s.votos?.[id], vitima: s.vitima, preso: s.preso,
      votos: s.fase === 'julga' ? s.votos : undefined,
      // quem morreu já pode ver tudo; os papéis de quem saiu são públicos; assassinos se conhecem
      papeis: Object.fromEntries(s.ids.filter((i: string) => fim || m || s.mortos[i] || i === id || (p === 'assassino' && s.papel[i] === 'assassino')).map((i: string) => [i, s.papel[i]])), venceu: s.venceu,
    };
  },
};
