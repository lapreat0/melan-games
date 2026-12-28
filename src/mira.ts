/* Câmera + IA local: acha pessoas na mira e reconhece cada uma pela cor da camisa. Nada sai do celular além de 29 números de cor. */
import type { ObjectDetector } from '@mediapipe/tasks-vision';

let ia: Promise<ObjectDetector> | null = null, geral: Promise<ObjectDetector> | null = null;
const criar = (op: { scoreThreshold: number; maxResults: number; categoryAllowlist?: string[] }) => import('@mediapipe/tasks-vision').then(({ ObjectDetector }) => ObjectDetector.createFromOptions(
    { wasmLoaderPath: new URL('./ia/vision_wasm_internal.js', location.href).href, wasmBinaryPath: new URL('./ia/vision_wasm_internal.wasm', location.href).href },
    { baseOptions: { modelAssetPath: './ia/pessoa.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', ...op },
  ));
export const carregarIA = () => ia ??= criar({ scoreThreshold: .32, maxResults: 6, categoryAllowlist: ['person'] }).catch(e => { ia = null; throw e; });
/** o mesmo modelo, agora olhando para todas as 80 coisas que ele conhece */
export const carregarObjetos = () => geral ??= criar({ scoreThreshold: .28, maxResults: 10 }).catch(e => { geral = null; throw e; });
/** o modelo confunde parentes próximos; aqui eles valem */
const PRIMOS: Record<string, string[]> = {
  bottle: ['vase', 'wine glass'], cup: ['bowl', 'wine glass', 'vase'], bowl: ['cup'], couch: ['bed', 'chair'], bed: ['couch'], chair: ['couch', 'bench'], backpack: ['handbag', 'suitcase'], handbag: ['backpack', 'suitcase'], suitcase: ['handbag', 'backpack'],
  'potted plant': ['vase'], tv: ['laptop'], laptop: ['tv', 'keyboard'], remote: ['cell phone'], 'cell phone': ['remote'], microwave: ['oven', 'tv'], orange: ['apple', 'sports ball'], 'sports ball': ['orange'], spoon: ['fork'], refrigerator: ['oven'], sink: ['toilet', 'bowl'],
};
let vezRecorte = 0;
/** alterna entre o quadro todo e o miolo, para pegar tanto a geladeira quanto a colher */
export function objetoNoCentro(det: ObjectDetector, v: HTMLVideoElement, classe: string) {
  const l = Math.min(v.videoWidth, v.videoHeight) * (vezRecorte++ % 2 ? .55 : 1);
  g.drawImage(v, (v.videoWidth - l) / 2, (v.videoHeight - l) / 2, l, l, 0, 0, 320, 320);
  return det.detect(c).detections.some(r => {
    const q = r.categories[0], b = r.boundingBox;
    if (!q || !b || Math.abs(b.originX + b.width / 2 - 160) > 110 || Math.abs(b.originY + b.height / 2 - 160) > 120) return false;
    return q.categoryName === classe || (q.score > .38 && !!PRIMOS[classe]?.includes(q.categoryName));
  });
}
export interface Caixa { x: number; y: number; w: number; h: number } // em pixels do vídeo
export interface Alvo { caixa: Caixa; cab: boolean; cor: number[] }

const c = document.createElement('canvas'); c.width = c.height = 320;
const g = c.getContext('2d', { willReadFrequently: true })!;
const k = document.createElement('canvas'); k.width = 24; k.height = 30;
const kg = k.getContext('2d', { willReadFrequently: true })!;

export const MATIZES = 12;
/** assinatura: 12 matizes vivos + 12 apagados + 5 tons de cinza, somando 1 */
export function assinatura(d: Uint8ClampedArray): number[] {
  const h = new Array(29).fill(0);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, gr = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), dl = mx - mn, s = mx ? dl / mx : 0;
    if (s < .2 || mx < .16) { const p = Math.min(3.999, mx * 4), j = Math.floor(p), f = p - j; h[24 + j] += 1 - f; h[25 + j] += f; continue; }
    const m = (mx === r ? ((gr - b) / dl + 6) % 6 : mx === gr ? (b - r) / dl + 2 : (r - gr) / dl + 4) / 6 * MATIZES;
    const j = Math.floor(m) % 12, f = m - Math.floor(m), v = Math.max(0, Math.min(1, (s - .3) / .3));
    h[j] += (1 - f) * v; h[(j + 1) % 12] += f * v; h[12 + j] += (1 - f) * (1 - v); h[12 + (j + 1) % 12] += f * (1 - v);
  }
  const n = h.reduce((a, b) => a + b, 0) || 1;
  return h.map(x => +(x / n).toFixed(4));
}
/** 0 = nada a ver, 1 = igual */
export const parecido = (a: number[], b: number[]) => a.reduce((n, x, i) => n + Math.sqrt(x * (b[i] ?? 0)), 0);
export function reconhecer(cor: number[], cores: Record<string, number[][]>, menos: string[] = []) {
  const l = Object.entries(cores).filter(([i]) => !menos.includes(i)).map(([id, am]) => ({ id, s: Math.max(...am.map(a => parecido(a, cor))) })).sort((a, b) => b.s - a.s);
  return l[0] && l[0].s > .5 ? l[0].id : null;
}
export function corDoTorso(v: HTMLVideoElement, b: Caixa) {
  // miolo do peito: evita rosto, braços e fundo. Se a pessoa está perto, a caixa sai pelo rodapé e só aparece o tronco.
  const perto = b.h < b.w * 1.7, y0 = perto ? .42 : .22, y1 = perto ? .85 : .46;
  kg.drawImage(v, b.x + b.w * .32, b.y + b.h * y0, b.w * .36, b.h * (y1 - y0), 0, 0, 24, 30);
  return assinatura(kg.getImageData(0, 0, 24, 30).data);
}
function procurar(det: ObjectDetector, v: HTMLVideoElement, frac: number): Alvo | null {
  const W = v.videoWidth, H = v.videoHeight, lado = Math.min(W, H) * frac, ox = (W - lado) / 2, oy = (H - lado) / 2, e = lado / 320;
  g.drawImage(v, ox, oy, lado, lado, 0, 0, 320, 320);
  let m: { d: number; b: Caixa } | null = null;
  for (const r of det.detect(c).detections) {
    const q = r.boundingBox; if (!q) continue;
    const b = { x: ox + q.originX * e, y: oy + q.originY * e, w: q.width * e, h: q.height * e };
    const dx = Math.abs(W / 2 - (b.x + b.w / 2)) / (b.w / 2), dy = Math.abs(H / 2 - (b.y + b.h / 2)) / (b.h / 2);
    if (dx > 1.12 || dy > 1.05) continue; // folga pequena: mão treme
    const d = dx + dy * .4 - r.categories[0].score * .3;
    if (!m || d < m.d) m = { d, b };
  }
  if (!m) return null;
  const b = m.b, topoVisivel = b.y > oy + 4, cabeca = b.h < b.w * 1.7 ? .3 : .15;
  return { caixa: b, cab: topoVisivel && H / 2 < b.y + b.h * cabeca, cor: corDoTorso(v, b) };
}
/** recorte largo pega quem está perto; o apertado enxerga longe */
export function mirar(det: ObjectDetector, v: HTMLVideoElement, zoom: number, modo: 'largo' | 'longe' | 'os2'): Alvo | null {
  if (!v.videoWidth) return null;
  return (modo !== 'longe' && procurar(det, v, 1 / zoom)) || (modo !== 'largo' && procurar(det, v, .45 / zoom)) || null;
}
