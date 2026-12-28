import { useEffect, useRef, useState } from 'preact/hooks';
import qrcode from 'qrcode-generator';
import jsQR from 'jsqr';

export function QR({ txt }: { txt: string }) {
  const q = qrcode(0, 'L'); q.addData(txt); q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return <div class="qr"><svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label="QR Code"><path d={d} fill="#3b0a18" shape-rendering="crispEdges" /></svg></div>;
}
export function Leitor({ achou }: { achou: (t: string) => void }) {
  const v = useRef<HTMLVideoElement>(null), f = useRef(achou), [erro, se] = useState('');
  f.current = achou;
  useEffect(() => {
    let vivo = true, fluxo: MediaStream | null = null, t: any, ultimo = '';
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!;
    const ler = () => {
      const e = v.current;
      if (!vivo) return;
      if (e && e.videoWidth) {
        const k = Math.min(1, 720 / Math.max(e.videoWidth, e.videoHeight));
        c.width = e.videoWidth * k; c.height = e.videoHeight * k;
        g.drawImage(e, 0, 0, c.width, c.height);
        const r = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' });
        if (r?.data && r.data !== ultimo) { ultimo = r.data; f.current(r.data); }
      }
      t = setTimeout(ler, 110);
    };
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } } }).then(s => {
      fluxo = s;
      if (!vivo) return s.getTracks().forEach(x => x.stop());
      v.current!.srcObject = s; v.current!.play().catch(() => {}); ler();
    }).catch(() => se('Não consegui abrir a câmera. Libere o acesso nas configurações do navegador e tente de novo.'));
    if (!navigator.mediaDevices) se('Este navegador não abre a câmera. Use o Safari no iPhone ou o Chrome no Android.');
    return () => { vivo = false; clearTimeout(t); fluxo?.getTracks().forEach(x => x.stop()); };
  }, []);
  return erro ? <p class="erro">{erro}</p> : <div class="leitor"><video ref={v} playsInline muted /><i /></div>;
}
