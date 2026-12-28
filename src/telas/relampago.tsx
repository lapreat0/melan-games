import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { agir } from '../cliente';
import { PROVAS } from '../jogos/relampago';
import { som, vibrar } from '../som';
import { arte, Av, AVATARES, Bt, Confete, eu, Faltam, festa, jog, Moldura } from '../ui';
import { Resultado } from './sala';

/** sorteio igual em todos os celulares */
const sorte = (s: number) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = <T,>(l: T[], r: () => number) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
type Q = { sem: number; fim: (n: number | null) => void };
const agora = () => performance.now();

function Verde({ sem, fim }: Q) {
  const [c, sc] = useState(false), t = useRef(0);
  useEffect(() => { const x = setTimeout(() => { sc(true); requestAnimationFrame(() => { t.current = agora(); }); }, 1800 + sorte(sem)() * 4200); return () => clearTimeout(x); }, []);
  return <button class={'cheio ' + (c ? 'verde' : 'verm')} onPointerDown={() => { if (!c) { som('errado'); fim(null); } else fim(Math.round(agora() - (t.current || agora()))); }}>{c ? 'AGORA!' : 'Espere…'}</button>;
}
const C4: [string, string][] = [['Vermelho', '#e02436'], ['Azul', '#2450e8'], ['Verde', '#1c8a42'], ['Roxo', '#8a35d8']];
function Tinta({ sem, fim }: Q) {
  const l = useMemo(() => { const r = sorte(sem); return Array.from({ length: 6 }, () => { const a = Math.floor(r() * 4); return [a, (a + 1 + Math.floor(r() * 3)) % 4]; }); }, []);
  const [i, si] = useState(0), t = useRef(agora()), pen = useRef(0);
  return <div class="prova"><h2 class="tinta" key={i} style={{ color: C4[l[i][1]][1] }}>{C4[l[i][0]][0]}</h2><p>{i + 1} de 6</p><div class="opcoes">{C4.map(([n, c], k) => <button key={n} class="cor" aria-label={n} style={{ background: c }} onPointerDown={() => { if (k !== l[i][1]) { pen.current += 1000; som('errado'); vibrar(80); return; } som('toque'); if (i === 5) fim(Math.round(agora() - t.current + pen.current)); else si(i + 1); }} />)}</div><p class="nota">Cada erro soma 1 segundo.</p></div>;
}
function Ordem({ sem, fim }: Q) {
  const l = useMemo(() => mix(Array.from({ length: 12 }, (_, i) => i + 1), sorte(sem)), []), [n, sn] = useState(1), t = useRef(agora());
  return <div class="prova g12">{l.map(x => <button key={x} class={x < n ? 'foi' : ''} onPointerDown={() => { if (x !== n) { if (x > n) som('errado'); return; } som('toque'); if (n === 12) fim(Math.round(agora() - t.current)); else sn(n + 1); }}>{x}</button>)}</div>;
}
function Cego({ fim }: Q) {
  const [s, ss] = useState(0), t = useRef(agora());
  useEffect(() => { const x = setInterval(() => ss((agora() - t.current) / 1000), 50); return () => clearInterval(x); }, []);
  return <button class="cheio cego" onPointerDown={() => fim(Math.round(Math.abs(agora() - t.current - 5000)))}><b>{s < 2.2 ? s.toFixed(1) : '?'}</b>Pare no 5</button>;
}
function Toques({ fim }: Q) {
  const [n, sn] = useState(0), r = useRef(0), a = useRef(false);
  useEffect(() => { const x = setTimeout(() => { a.current = true; fim(r.current); }, 6000); return () => clearTimeout(x); }, []);
  return <button class="cheio dedo" onPointerDown={() => { if (!a.current) { r.current++; sn(r.current); som('toque'); } }}><img src={arte('av_melancia')} style={{ transform: `scale(${1 + Math.min(.9, n * .012)}) rotate(${n % 2 ? 5 : -5}deg)` }} alt="" /><b>{n}</b></button>;
}
function Intruso({ sem, fim }: Q) {
  const l = useMemo(() => { const r = sorte(sem); return [9, 16, 20, 30].map((q, k) => { const a = Math.floor(r() * 8); return { q, col: [3, 4, 4, 5][k], a, b: (a + 1 + Math.floor(r() * 7)) % 8, onde: Math.floor(r() * q) }; }); }, []);
  const [i, si] = useState(0), t = useRef(agora()), pen = useRef(0), x = l[i];
  return <div class="prova intruso" key={i} style={{ gridTemplateColumns: `repeat(${x.col},1fr)` }}>{Array.from({ length: x.q }, (_, k) => <button key={k} aria-label="fruta" onPointerDown={() => { if (k !== x.onde) { pen.current += 1000; som('errado'); return; } som('certo'); if (i === 3) fim(Math.round(agora() - t.current + pen.current)); else si(i + 1); }}><img src={arte('av_' + AVATARES[k === x.onde ? x.b : x.a])} alt="" draggable={false} /></button>)}</div>;
}
function Conta({ sem, fim }: Q) {
  const { l, n } = useMemo(() => { const r = sorte(sem), n = 7 + Math.floor(r() * 8), o = 6 + Math.floor(r() * 6); return { n, l: mix([...Array(n).fill(0), ...Array.from({ length: o }, () => 1 + Math.floor(r() * 7))], r).map(a => ({ a, y: 4 + r() * 78, d: r() * 5.2, t: 1.5 + r() * 1.2, v: r() > .5 })) }; }, []);
  const [f, sf] = useState(false), [q, sq] = useState(10);
  useEffect(() => { const x = setTimeout(() => sf(true), 7900); return () => clearTimeout(x); }, []);
  return f ? <div class="prova"><h2 class="gr">Quantas melancias?</h2><div class="passos"><Bt cl="claro" onClick={() => sq(Math.max(0, q - 1))} aria-label="Menos">−</Bt><b class="num">{q}</b><Bt cl="claro" onClick={() => sq(q + 1)} aria-label="Mais">+</Bt></div><Bt cl="larg" onClick={() => fim(Math.abs(q - n))}>Confirmar</Bt></div>
    : <div class="feira">{l.map((x, i) => <img key={i} src={arte('av_' + AVATARES[x.a])} class={x.v ? 'v' : ''} style={{ top: x.y + '%', animationDelay: x.d + 's', animationDuration: x.t + 's' }} alt="" />)}</div>;
}
function Memoria({ sem, fim }: Q) {
  const seq = useMemo(() => { const r = sorte(sem); return Array.from({ length: 12 }, () => Math.floor(r() * 4)); }, []);
  const [n, sn] = useState(3), [ac, sa] = useState(-1), [vez, sv] = useState(false), k = useRef(0), fez = useRef(0), acabou = useRef(false);
  const NT = ['#ff4b57', '#3f6bff', '#ffd23d', '#2f9e4f'];
  // o tempo da prova acaba em 45 s: entrega o que já conseguiu
  useEffect(() => { const x = setTimeout(() => { if (!acabou.current) fim(fez.current); }, 43500); return () => clearTimeout(x); }, []);
  useEffect(() => {
    sv(false); k.current = 0; const ts: any[] = [];
    for (let i = 0; i < n; i++) { ts.push(setTimeout(() => { sa(seq[i]); som('tique'); }, 600 + i * 520)); ts.push(setTimeout(() => sa(-1), 600 + i * 520 + 340)); }
    ts.push(setTimeout(() => sv(true), 600 + n * 520));
    return () => ts.forEach(clearTimeout);
  }, [n]);
  const fechar = (x: number) => { acabou.current = true; fim(x); };
  return <div class="prova"><h2 class="gr">{vez ? 'Repita' : 'Olhe'}</h2><div class="simon">{NT.map((c, i) => <button key={c} aria-label={'Cor ' + (i + 1)} class={ac === i ? 'on' : ''} style={{ background: c }} onPointerDown={() => {
    if (!vez || acabou.current) return;
    if (seq[k.current] !== i) { som('errado'); return fechar(fez.current); }
    som('toque'); sa(i); setTimeout(() => sa(-1), 130);
    if (++k.current === n) { fez.current = n; som('certo'); if (n === 12) return fechar(12); sv(false); setTimeout(() => sn(n + 1), 350); }
  }} />)}</div><p>{n} cores</p></div>;
}
const TELAS: Record<string, (q: Q) => any> = { verde: Verde, tinta: Tinta, ordem: Ordem, cego: Cego, toques: Toques, intruso: Intruso, conta: Conta, memoria: Memoria };
const fmt = (p: string, n: number | null | undefined) => n === undefined ? 'sem resultado' : n === null ? 'queimou' : PROVAS[p].un === 's' ? (n / 1000).toFixed(2).replace('.', ',') + ' s' : `${n} ${PROVAS[p].un}`;
export function Relampago({ v }: { v: any }) {
  const N = 'Relâmpago', p = PROVAS[v.prova], T = TELAS[v.prova], [c, sc] = useState(3), mandou = useRef(-1);
  useEffect(() => {
    if (v.fase === 'pronto') { sc(4); let n = 4; const t = setInterval(() => { n--; sc(n); if (n > 0 && n < 4) som('tique'); }, 1000); return () => clearInterval(t); }
    if (v.fase === 'joga') { som('comeco'); vibrar(50); }
    if (v.fase === 'placar') som(v.ganhos[eu()] && Math.max(...Object.values(v.ganhos) as number[]) === v.ganhos[eu()] ? 'certo' : 'vira');
    if (v.fase === 'fim') festa();
  }, [v.fase, v.r]);
  const fim = (n: number | null) => { if (mandou.current === v.r) return; mandou.current = v.r; agir({ res: n }); };
  if (v.fase === 'fim') { const l = Object.entries(v.tot as Record<string, number>).sort((a, b) => b[1] - a[1]); return <Moldura nome={N}><Confete /><div class="desfecho"><Av id={l[0][0]} t={110} cl="pula" /><div><h2 class="gr">{l[0][0] === eu() ? 'Você é o raio da noite' : `${jog(l[0][0]).nome} é o raio da noite`}</h2><p>{l[0][1]} pontos nas provas.</p></div></div><Resultado /></Moldura>; }
  if (v.fase === 'pronto') return <Moldura nome={N} r={v.r} n={v.n} cl="semrel"><div class="centro"><h2 class="gg">{p.nome}</h2><p class="chama">{p.como}</p><b class="num" key={c}>{c > 0 && c < 4 ? c : ''}</b></div></Moldura>;
  if (v.fase === 'joga') return <Moldura nome={N} r={v.r} n={v.n} cl="semrel">{v.meu !== undefined ? <><div class="centro"><p>Seu resultado</p><h2 class="gg">{v.meu === null ? 'Queimou a largada' : fmt(v.prova, v.meu)}</h2></div><Faltam feito={v.feito} /></> : <T key={v.r} sem={v.sem} fim={fim} />}</Moldura>;
  const l = [...Object.keys(v.tot)].sort((a, b) => (v.ganhos[b] ?? 0) - (v.ganhos[a] ?? 0));
  return <Moldura nome={N} r={v.r} n={v.n} cl="semrel"><h2 class="gr">{p.nome}</h2><ol class="rank">{l.map(i => <li key={i} class={v.ganhos[i] && v.ganhos[i] === v.ganhos[l[0]] ? 'top' : ''}><Av id={i} t={44} /><span>{i === eu() ? 'Você' : jog(i).nome}</span><strong>+{v.ganhos[i] ?? 0}</strong><small>{fmt(v.prova, v.res[i])}. Total {v.tot[i]}</small></li>)}</ol></Moldura>;
}
