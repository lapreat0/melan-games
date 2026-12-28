/* Estado do app em cada celular (anfitrião ou convidado). */
import { useEffect, useReducer } from 'preact/hooks';
import type { Envelope } from './tipos';
import { Anfitriao, esquecerSala, PROTO } from './anfitriao';
import { abrirSala, entrarSala, novoCodigo, type Elo } from './rede';
import { som, vibrar } from './som';

const guardado = JSON.parse(localStorage.getItem('mg-perfil') || 'null');
export const perfil: { id: string; nome: string; avatar: number } = guardado ?? { id: Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36)).join('').slice(0, 14), nome: '', avatar: Math.floor(Math.random() * 8) };
export const salvarPerfil = () => localStorage.setItem('mg-perfil', JSON.stringify(perfil));
salvarPerfil();

type Tela = 'inicio' | 'entrar' | 'sala';
export const app = {
  tela: 'inicio' as Tela,
  env: null as Envelope | null,
  recebidoEm: 0,
  dono: null as Anfitriao | null,
  elo: null as Elo | null,
  online: false,      // código ativo (só anfitrião)
  caiu: false,        // convidado sem contato
  viaQR: false,
  codigo: '',
  aviso: '',
};
const ouvintes = new Set<() => void>();
export const mudou = () => ouvintes.forEach(f => f());
export function useApp() {
  const [, f] = useReducer((x: number) => x + 1, 0);
  useEffect(() => { const g = () => f(0); ouvintes.add(g); return () => { ouvintes.delete(g); }; }, []);
  return app;
}
const fxOuvintes = new Set<(d: any) => void>();
export function useFx(f: (d: any) => void) { useEffect(() => { fxOuvintes.add(f); return () => { fxOuvintes.delete(f); }; }); }
export function avisar(t: string) { app.aviso = t; mudou(); setTimeout(() => { if (app.aviso === t) { app.aviso = ''; mudou(); } }, 4200); }

function receber(m: any) {
  if (m.t === 'e') {
    const antes = app.env?.jogo;
    app.env = m.e; app.recebidoEm = Date.now(); app.caiu = false;
    const j = app.env!.jogo;
    if (j && (!antes || antes.n !== j.n)) { som('comeco'); vibrar(60); }
    mudou();
  } else if (m.t === 'fx') fxOuvintes.forEach(f => f(m.d));
  else if (m.t === 'tchau') { sairDaSala(); avisar('O anfitrião fechou a sala.'); }
  else if (m.t === 'velha') { sairDaSala(); avisar('Este celular e o do anfitrião estão com versões diferentes do jogo. Atualize os dois e tente de novo.'); }
  else if (m.t === 'cheia') { sairDaSala(); avisar('A sala já tem 12 pessoas.'); }
}
export function agir(a: any) { if (app.dono) app.dono.acao(perfil.id, a); else app.elo?.enviar({ t: 'a', a }); }
/** momento local em que o prazo acaba */
export const prazo = () => app.env?.jogo?.resta == null ? null : app.recebidoEm + app.env.jogo.resta;

let fecharCodigo = () => {};
export function criarSala(retomar = false) {
  const codigo = novoCodigo();
  app.dono = new Anfitriao(perfil, codigo, receber, retomar);
  app.codigo = app.dono.sala.codigo;
  fecharCodigo = abrirSala(app.codigo, e => app.dono?.ligar(e), ok => { app.online = ok; mudou(); });
  app.tela = 'sala';
  manterAcordado(); mudou();
}
function ligarConvidado(e: Elo) {
  app.elo = e; app.tela = 'sala'; app.caiu = false;
  e.aoReceber = receber;
  e.aoFechar = () => { if (app.elo === e) { app.caiu = true; mudou(); if (!app.viaQR) religar(); } };
  e.enviar({ t: 'oi', p: PROTO, ...perfil });
  manterAcordado(); mudou();
}
export async function entrarPorCodigo(codigo: string) {
  const e = await entrarSala(codigo);
  app.codigo = codigo; app.viaQR = false;
  localStorage.setItem('mg-ultima', JSON.stringify({ codigo, quando: Date.now() }));
  ligarConvidado(e);
}
export function entrarPorQR(e: Elo) { app.viaQR = true; app.codigo = ''; ligarConvidado(e); }
let religando = false;
async function religar() {
  if (religando) return;
  religando = true;
  while (app.caiu && app.tela === 'sala' && app.codigo) {
    try { const e = await entrarSala(app.codigo); if (app.tela !== 'sala') { e.fechar(); break; } ligarConvidado(e); }
    catch { await new Promise(r => setTimeout(r, 1500)); }
  }
  religando = false;
}
export function sairDaSala() {
  if (app.dono) { app.dono.parar(); fecharCodigo(); esquecerSala(); }
  const e = app.elo;
  app.dono = null; app.elo = null; app.env = null; app.caiu = false; app.tela = 'inicio';
  e?.fechar(); mudou();
}
setInterval(() => {
  const e = app.elo;
  if (!e || !e.aberto) return;
  e.enviar({ t: 'ping' });
  if (Date.now() - e.vistoEm > 8000) e.fechar();
}, 2000);

/* tela sempre acesa: se o celular dorme, a conexão cai */
let trava: any = null;
export async function manterAcordado() { try { trava = await (navigator as any).wakeLock?.request('screen'); } catch { trava = null; } }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || app.tela !== 'sala') return;
  if (!trava || trava.released) manterAcordado();
  app.elo?.enviar({ t: 'ping' });
});
