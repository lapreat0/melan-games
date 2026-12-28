import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { agir, app, perfil, prazo } from './cliente';
import { som, vibrar } from './som';
import type { Jogador } from './tipos';

export const AVATARES = ['melancia', 'abacaxi', 'uva', 'morango', 'coco', 'limao', 'laranja', 'abacate'];
export const CORES_AV = ['#2f9e4f', '#ffb81f', '#8a4be0', '#f5303f', '#8b5a35', '#b9cc12', '#ff8a1c', '#5d9440'];
export const arte = (n: string) => `./arte/${n}.webp`;
export const jog = (id: string): Jogador => app.env?.sala.js.find(j => j.id === id) ?? { id, nome: '?', avatar: 0, par: null, on: false, pts: 0 };
export const souDono = () => !!app.dono;
export const eu = () => perfil.id;

export const Av = ({ id, a, t = 48, cl = '' }: { id?: string; a?: number; t?: number; cl?: string }) =>
  <img class={'av ' + cl} src={arte('av_' + AVATARES[(a ?? jog(id!).avatar) % 8])} style={{ width: t + "px", height: t + "px" }} alt="" draggable={false} />;

export function Bt({ children, onClick, cl = '', off, ...r }: { children: ComponentChildren; onClick?: () => void; cl?: string; off?: boolean; [k: string]: any }) {
  return <button class={'bt ' + cl} disabled={off} onClick={() => { som('toque'); onClick?.(); }} {...r}>{children}</button>;
}

/** relógio do prazo atual, em segundos */
export function useResta() {
  const [, f] = useState(0);
  useEffect(() => { const t = setInterval(() => f(x => x + 1), 200); return () => clearInterval(t); }, []);
  const p = prazo();
  return p === null ? null : Math.max(0, (p - Date.now()) / 1000);
}
/** dispara uma vez, `antes` ms antes do prazo (para enviar o que estava pela metade) */
export function useNoPrazo(f: () => void, antes: number, chave: unknown) {
  const g = useRef(f); g.current = f;
  useEffect(() => {
    const p = prazo();
    if (p === null) return;
    const t = setTimeout(() => g.current(), Math.max(0, p - Date.now() - antes));
    return () => clearTimeout(t);
  }, [chave]);
}
export function Relogio() {
  const r = useResta(), ult = useRef(99);
  if (r === null) return null;
  const s = Math.ceil(r);
  if (s <= 5 && s > 0 && s < ult.current) som('tique');
  ult.current = s;
  return <span class={'relogio' + (s <= 10 ? ' pouco' : '')} aria-label={s + ' segundos'}>{s > 59 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s}</span>;
}
/** quem já fez e quem falta */
export function Faltam({ feito, fora = [], txt = 'Esperando' }: { feito: Record<string, unknown>; fora?: string[]; txt?: string }) {
  const ids: string[] = app.env?.jogo?.v.ids ?? [];
  const l = ids.filter(i => !fora.includes(i)), falta = l.filter(i => feito[i] === undefined && jog(i).on);
  return <div class="faltam">
    <div class="fila">{l.map(i => <span key={i} class={feito[i] !== undefined ? 'ok' : jog(i).on ? '' : 'off'}><Av id={i} t={40} /></span>)}</div>
    <p>{falta.length ? `${txt} ${falta.length > 3 ? falta.length + ' pessoas' : falta.map(i => i === eu() ? 'você' : jog(i).nome).join(', ')}` : 'Todo mundo pronto'}</p>
  </div>;
}
export function Escrever({ dica, max = 40, enviar, rotulo = 'Enviar', chave }: { dica: string; max?: number; enviar: (t: string) => void; rotulo?: string; chave: unknown }) {
  const [t, st] = useState(''), foi = useRef(false);
  const vai = () => { const x = t.trim(); if (!x || foi.current) return; foi.current = true; enviar(x); (document.activeElement as HTMLElement)?.blur(); };
  useNoPrazo(vai, 1200, chave);
  return <form class="escrever" onSubmit={e => { e.preventDefault(); vai(); }}>
    <input value={t} maxLength={max} placeholder={dica} aria-label={dica} onInput={e => st((e.target as HTMLInputElement).value)} autocomplete="off" autocapitalize="sentences" enterkeyhint="send" />
    <Bt off={!t.trim()} type="submit" onClick={vai}>{rotulo}</Bt>
  </form>;
}
export function Folha({ titulo, fechar, children }: { titulo: string; fechar: () => void; children: ComponentChildren }) {
  return <div class="veu" onClick={e => e.target === e.currentTarget && fechar()}>
    <div class="folha" role="dialog" aria-label={titulo}><header><h2>{titulo}</h2><button class="x" aria-label="Fechar" onClick={fechar}>✕</button></header>{children}</div>
  </div>;
}
export function Moldura({ nome, r, n, children, cl = '' }: { nome: string; r?: number; n?: number; children: ComponentChildren; cl?: string }) {
  const [menu, sm] = useState(false);
  return <div class={'tela jogo ' + cl}>
    <header class="topo"><button class="nome" onClick={() => sm(true)}>{nome}<i>≡</i></button>{n ? <span class="rod">{Math.min((r ?? 0) + 1, n)} de {n}</span> : null}<Relogio /></header>
    <main>{children}</main>
    {menu && <Folha titulo={nome} fechar={() => sm(false)}>
      {souDono() ? <><Bt cl="larg" onClick={() => { agir({ $: 'pular' }); sm(false); }}>Pular esta etapa</Bt><p class="nota">Use se alguém travou ou caiu.</p><Bt cl="larg liso" onClick={() => { agir({ $: 'sair' }); }}>Encerrar e voltar para a sala</Bt></>
        : <p class="nota">Só quem criou a sala pode pular etapas ou encerrar o jogo.</p>}
    </Folha>}
  </div>;
}
export function Confete({ n = 46 }: { n?: number }) {
  const [p] = useState(() => Array.from({ length: n }, (_, i) => ({ l: Math.random() * 100, d: Math.random() * .9, t: 2 + Math.random() * 1.8, r: Math.random() * 720 - 360, c: ['#ff4b57', '#ffc22e', '#3f6bff', '#2ec4b6', '#ff8fb8', '#fff3dc'][i % 6], x: Math.random() * 120 - 60 })));
  return <div class="confete" aria-hidden="true">{p.map((q, i) => <i key={i} style={{ left: q.l + '%', background: q.c, animationDelay: q.d + 's', animationDuration: q.t + 's', '--r': q.r + 'deg', '--x': q.x + 'px' }} />)}</div>;
}
export const festa = () => { som('vitoria'); vibrar([60, 40, 60, 40, 160]); };
export const contar = (n: number, um: string, mais: string) => `${n} ${n === 1 ? um : mais}`;
