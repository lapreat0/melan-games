import { useEffect, useRef, useState } from 'preact/hooks';
import { som } from '../som';
export type Traco = number[]; // [cor, espessura, x, y, x, y…] em 0–1000
export const TINTAS = ['#15211d', '#ff4b57', '#ff9a1c', '#ffd23d', '#2f9e4f', '#3f6bff', '#a45bff', '#ffffff'];
const risco = (g: CanvasRenderingContext2D, t: Traco, k: number) => {
  g.strokeStyle = g.fillStyle = TINTAS[t[0]] ?? '#15211d'; g.lineWidth = t[1] * k; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(t[2] * k, t[3] * k);
  if (t.length < 6) { g.arc(t[2] * k, t[3] * k, t[1] * k / 2, 0, 7); g.fill(); return; }
  for (let i = 4; i < t.length - 2; i += 2) g.quadraticCurveTo(t[i] * k, t[i + 1] * k, (t[i] + t[i + 2]) / 2 * k, (t[i + 1] + t[i + 3]) / 2 * k);
  g.lineTo(t[t.length - 2] * k, t[t.length - 1] * k); g.stroke();
};
/** mostra um desenho; com `anima`, redesenha traço a traço */
export function Desenho({ d, anima }: { d: Traco[]; anima?: boolean }) {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const e = c.current!, g = e.getContext('2d')!, k = e.width / 1000;
    g.clearRect(0, 0, e.width, e.height);
    if (!anima || !d.length) { d.forEach(t => risco(g, t, k)); return; }
    const total = d.reduce((n, t) => n + t.length, 0), dur = Math.min(2600, 500 + total * 2), t0 = performance.now();
    let r = 0;
    const q = (t: number) => {
      let falta = total * Math.min(1, (t - t0) / dur);
      g.clearRect(0, 0, e.width, e.height);
      for (const s of d) { if (falta <= 0) break; risco(g, falta >= s.length ? s : s.slice(0, Math.max(4, 2 + (Math.floor((falta - 2) / 2)) * 2)), k); falta -= s.length; }
      if (t - t0 < dur) r = requestAnimationFrame(q);
    };
    r = requestAnimationFrame(q);
    return () => cancelAnimationFrame(r);
  }, [d]);
  return <canvas ref={c} class="papel" width={800} height={800} />;
}
export function Prancheta({ aoMudar }: { aoMudar: (d: Traco[]) => void }) {
  const c = useRef<HTMLCanvasElement>(null), d = useRef<Traco[]>([]), at = useRef<Traco | null>(null), dedo = useRef(-1);
  const [cor, sc] = useState(0), [esp, se] = useState(14);
  const pinta = () => { const e = c.current!, g = e.getContext('2d')!; g.clearRect(0, 0, 800, 800); d.current.forEach(t => risco(g, t, .8)); if (at.current) risco(g, at.current, .8); };
  const xy = (ev: PointerEvent) => { const r = c.current!.getBoundingClientRect(); return [Math.round((ev.clientX - r.left) / r.width * 1000), Math.round((ev.clientY - r.top) / r.height * 1000)]; };
  const fim = () => { if (at.current) { d.current = [...d.current, at.current]; at.current = null; aoMudar(d.current); } dedo.current = -1; };
  return <div class="prancheta">
    <canvas ref={c} class="papel" width={800} height={800} aria-label="Área de desenho"
      onPointerDown={e => { if (dedo.current !== -1) return; dedo.current = e.pointerId; c.current!.setPointerCapture(e.pointerId); at.current = [cor, esp, ...xy(e)]; pinta(); }}
      onPointerMove={e => {
        if (e.pointerId !== dedo.current || !at.current) return;
        for (const q of (e as any).getCoalescedEvents?.() ?? [e]) { const [x, y] = xy(q), t = at.current, n = t.length; if (Math.hypot(x - t[n - 2], y - t[n - 1]) > 5 && n < 1190) t.push(x, y); }
        pinta();
      }} onPointerUp={fim} onPointerCancel={fim} />
    <div class="tintas">{TINTAS.map((t, i) => <button key={t} aria-label={'Cor ' + (i + 1)} aria-pressed={cor === i} style={{ background: t }} onClick={() => { sc(i); som('toque'); }} />)}</div>
    <div class="ferr">{[7, 14, 34].map(n => <button key={n} aria-label={'Espessura ' + n} aria-pressed={esp === n} onClick={() => se(n)}><i style={{ width: 5 + n * .6 + 'px', height: 5 + n * .6 + 'px' }} /></button>)}
      <button class="txt" onClick={() => { d.current = d.current.slice(0, -1); pinta(); aoMudar(d.current); }}>Desfazer</button><button class="txt" onClick={() => { d.current = []; pinta(); aoMudar([]); }}>Limpar</button></div>
  </div>;
}
