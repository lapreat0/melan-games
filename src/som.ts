/* Efeitos (sintetizados + gravados), música e narrador. */
const loja = localStorage, nativo = () => (window as any).MelanNativo;
let ac: AudioContext | null = null, ruido: AudioBuffer | null = null, saida: GainNode, gMus: GainNode;
export let mudo = loja.getItem('mg-mudo') === '1';
export const trocarMudo = () => { mudo = !mudo; loja.setItem('mg-mudo', mudo ? '1' : '0'); if (mudo) calar(); acertarMusica(); };
/* Seis celulares tocando a mesma música na mesma sala viram bagunça:
   música e narrador saem só do celular do anfitrião, a não ser que a pessoa ligue no dela. */
let escolha = loja.getItem('mg-caixa'), souAnfitriao = false;
export const caixa = () => escolha === null ? souAnfitriao : escolha === '1';
export const trocarCaixa = () => { escolha = caixa() ? '0' : '1'; loja.setItem('mg-caixa', escolha); if (!caixa()) calar(); acertarMusica(); };

const GRAVADOS = ['pistola', 'fuzil', 'sniper', 'recarga', 'explosao', 'galo', 'sino', 'aplausos', 'gongo', 'carta', 'suspense'];
const amostras: Record<string, AudioBuffer> = {};
const buscar = async (n: string) => ac!.decodeAudioData(await (await fetch(`./som/${n}.mp3`)).arrayBuffer());
export function destravarSom() {
  if (!window.AudioContext && !(window as any).webkitAudioContext) return;
  if (!ac) {
    ac = new (window.AudioContext || (window as any).webkitAudioContext)();
    saida = ac.createDynamicsCompressor() as any; saida.connect(ac.destination);
    gMus = ac.createGain(); gMus.gain.value = 0; gMus.connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    GRAVADOS.forEach(n => buscar(n).then(b => { amostras[n] = b; }).catch(() => {}));
    // o iPhone só deixa falar sozinho depois de uma fala vazia disparada por toque
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch { /* sem voz */ }
    acertarMusica();
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
addEventListener('pointerdown', destravarSom);
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { calar(); ac.suspend().catch(() => {}); } else ac.resume().catch(() => {}); });

function nota(f: number, t0: number, dur: number, tipo: OscillatorType = 'triangle', vol = .18, ate = f) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(g).connect(saida); o.start(t); o.stop(t + dur + .02);
}
function sopro(t0: number, dur: number, freq: number, vol = .3, q = 1) {
  if (!ac || !ruido) return;
  const b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0;
  b.buffer = ruido; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  b.connect(f).connect(g).connect(saida); b.start(t, Math.random() * .5, dur);
}
const S: Record<string, () => void> = {
  toque: () => nota(520, 0, .06, 'triangle', .1, 680),
  comeco: () => [392, 523, 659].forEach((f, i) => nota(f, i * .09, .22)),
  tique: () => nota(1100, 0, .04, 'square', .04),
  pavio: () => { nota(880, 0, .05, 'square', .07); nota(660, .06, .04, 'square', .04); },
  certo: () => { nota(660, 0, .12); nota(990, .09, .25); },
  errado: () => nota(220, 0, .3, 'sawtooth', .1, 110),
  vira: () => sopro(0, .16, 2400, .18),
  vitoria: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * .11, .3)); if (caixa()) som('aplausos'); },
  frio: () => { nota(300, 0, 1.2, 'sine', .16, 90); sopro(0, 1.1, 420, .2, 3); },
  // reservas, caso a gravação não tenha carregado
  garrafa: () => { nota(190, 0, .13, 'sine', .55, 900); sopro(0, .07, 1200, .5); sopro(.08, .5, 5200, .12); },
  agua: () => sopro(0, .09, 3200, .22, 2),
  pistola: () => { sopro(0, .16, 900, .9); nota(150, 0, .12, 'square', .3, 50); },
  fuzil: () => { sopro(0, .08, 1300, .7); nota(170, 0, .06, 'square', .2, 60); },
  sniper: () => { sopro(0, .6, 600, 1); nota(110, 0, .3, 'square', .35, 35); },
  explosao: () => { sopro(0, 1.2, 300, 1); nota(90, 0, .8, 'sawtooth', .4, 25); },
  galo: () => [600, 800, 950, 700].forEach((f, i) => nota(f, i * .16, .2, 'sawtooth', .07)),
  sino: () => { nota(330, 0, 1.6, 'sine', .3); nota(664, 0, 1.1, 'sine', .12); },
  gongo: () => nota(200, 0, 1.2, 'triangle', .4, 180),
  acertei: () => { nota(1400, 0, .05, 'square', .07); nota(1900, .05, .08, 'square', .07); },
  levei: () => { nota(160, 0, .25, 'sawtooth', .22, 60); sopro(0, .2, 500, .4); },
  vazio: () => nota(300, 0, .04, 'square', .06),
  recarga: () => { sopro(0, .06, 1800, .25); sopro(.18, .08, 900, .3); },
};
export function som(n: string) {
  if (mudo || !ac) return;
  try {
    if (!amostras[n]) return S[n]?.();
    const b = ac.createBufferSource(), g = ac.createGain();
    b.buffer = amostras[n]; g.gain.value = .7; b.connect(g).connect(saida); b.start();
  } catch { /* áudio bloqueado */ }
}
/** a musiquinha do "batatinha frita", esticada para caber no tempo do verde */
export function cantiga(ms: number) {
  if (mudo || !ac || !caixa()) return;
  const n = [392, 392, 440, 392, 523, 494, 392, 440, 392, 587], p = ms / 1000 / (n.length + .5);
  n.forEach((f, i) => nota(f, i * p, Math.min(.4, p * .9), 'square', .09));
}
export function vibrar(p: number | number[]) {
  // iPhone não vibra pelo navegador
  try { if (nativo()?.vibrar && typeof p === 'number') nativo().vibrar(p); else navigator.vibrate?.(p); } catch { /* sem motor */ }
}

/* ---------- música ---------- */
let querida: string | null = null, tocando: string | null = null, fonte: AudioBufferSourceNode | null = null, falando = false;
const VOL = .3;
const volume = (v: number, t = .5) => { if (ac) { gMus.gain.cancelScheduledValues(ac.currentTime); gMus.gain.setTargetAtTime(v, ac.currentTime, t / 3); } };
export function musica(n: string | null, anfitriao: boolean) { if (n === querida && anfitriao === souAnfitriao) return; querida = n; souAnfitriao = anfitriao; acertarMusica(); }
async function acertarMusica() {
  if (!ac) return;
  const quero = !mudo && caixa() ? querida : null;
  if (quero === tocando) return;
  tocando = quero;
  volume(0, .4);
  const velha = fonte; fonte = null;
  setTimeout(() => { try { velha?.stop(); } catch { /* já parou */ } }, 700);
  if (!quero) return;
  try {
    // só uma faixa aberta por vez, para não encher a memória do celular
    const [b] = await Promise.all([buscar(quero), new Promise(r => setTimeout(r, 720))]);
    if (tocando !== quero) return;
    const f = ac.createBufferSource(); f.buffer = b; f.loop = true; f.connect(gMus); f.start(); fonte = f;
    volume(falando ? VOL * .25 : VOL, 1.2);
  } catch { /* sem a faixa, o jogo segue */ }
}

/* ---------- narrador ---------- */
let fimFala: any = 0;
const acabouFala = () => { falando = false; clearTimeout(fimFala); if (fonte) volume(VOL, .8); };
(window as any).melanFalou = acabouFala;
export function calar() { try { nativo()?.calar?.(); window.speechSynthesis?.cancel(); } catch { /* sem voz */ } acabouFala(); }
export function falar(t: string) {
  if (mudo || !caixa()) return;
  calar(); falando = true; if (fonte) volume(VOL * .25, .3);
  fimFala = setTimeout(acabouFala, 2500 + t.length * 95);
  try {
    if (nativo()?.falar) return nativo().falar(t);
    const u = new SpeechSynthesisUtterance(t), vs = speechSynthesis.getVoices().filter(v => /^pt/i.test(v.lang));
    u.lang = 'pt-BR'; u.rate = .95; u.pitch = .85;
    u.voice = vs.find(v => /br/i.test(v.lang) && v.localService) ?? vs.find(v => /br/i.test(v.lang)) ?? vs[0] ?? null;
    u.onend = acabouFala; speechSynthesis.speak(u);
  } catch { acabouFala(); }
}
