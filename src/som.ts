/* Sons sintetizados na hora: nada para baixar. */
let ac: AudioContext | null = null, ruido: AudioBuffer | null = null;
export let mudo = localStorage.getItem('mg-mudo') === '1';
export const trocarMudo = () => { mudo = !mudo; localStorage.setItem('mg-mudo', mudo ? '1' : '0'); };
export function destravarSom() {
  if (!window.AudioContext && !(window as any).webkitAudioContext) return;
  if (!ac) {
    ac = new (window.AudioContext || (window as any).webkitAudioContext)();
    ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
addEventListener('pointerdown', destravarSom);
function nota(f: number, t0: number, dur: number, tipo: OscillatorType = 'triangle', vol = .18, ate = f) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
}
function sopro(t0: number, dur: number, freq: number, vol = .3, q = 1) {
  if (!ac || !ruido) return;
  const b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0;
  b.buffer = ruido; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  b.connect(f).connect(g).connect(ac.destination); b.start(t, Math.random() * .5, dur);
}
const S: Record<string, () => void> = {
  toque: () => nota(520, 0, .06, 'triangle', .1, 680),
  comeco: () => [392, 523, 659].forEach((f, i) => nota(f, i * .09, .22)),
  tique: () => nota(1100, 0, .04, 'square', .04),
  certo: () => { nota(660, 0, .12); nota(990, .09, .25); },
  errado: () => nota(220, 0, .3, 'sawtooth', .1, 110),
  vira: () => sopro(0, .16, 2400, .18),
  vitoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * .11, .3)),
  rolha: () => { nota(190, 0, .13, 'sine', .55, 900); sopro(0, .07, 1200, .5); sopro(.08, .5, 5200, .12); },
  agua: () => sopro(0, .09, 3200, .22, 2),
  acertei: () => { nota(1400, 0, .05, 'square', .07); nota(1900, .05, .08, 'square', .07); },
  levei: () => { nota(160, 0, .25, 'sawtooth', .22, 60); sopro(0, .2, 500, .4); },
  vazio: () => nota(300, 0, .04, 'square', .06),
  recarga: () => { sopro(0, .06, 1800, .25); sopro(.18, .08, 900, .3); },
};
export function som(n: string) { if (!mudo) { try { S[n]?.(); } catch { /* áudio bloqueado */ } } }
export function vibrar(p: number | number[]) { try { navigator.vibrate?.(p); } catch { /* iPhone não vibra pelo navegador */ } }
