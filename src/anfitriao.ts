/* Motor que roda no celular do anfitrião: guarda a verdade da partida e manda a cada um só o que pode ver. */
import type { Ctx, Envelope, Jogador, Sala } from './tipos';
import { embaralhar, texto } from './tipos';
import type { Elo } from './rede';
import { JOGOS } from './jogos';
/** muda quando as mensagens ou os jogos mudam: APK antigo e site novo não se misturam */
export const PROTO = 3;

const CHAVE = 'mg-sala';
const ler = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
export const salaSalva = (): { quando: number; sala: Sala } | null => {
  const s = ler(CHAVE);
  return s && Date.now() - s.quando < 6 * 3600e3 ? s : null;
};
export const esquecerSala = () => localStorage.removeItem(CHAVE);

export class Anfitriao {
  sala: Sala;
  jogo: { id: string; n: number; s: any; js: string[] } | null = null;
  elos = new Map<string, Elo>();
  private relogio: any;
  private salvar: any;

  constructor(private eu: { id: string; nome: string; avatar: number }, codigo: string, private local: (m: any) => void, retomar = false) {
    const salvo = retomar ? ler(CHAVE) : null;
    this.sala = salvo?.sala ?? { codigo, anfitriao: eu.id, js: [], vitrine: null, partidas: 0 };
    this.jogo = salvo?.jogo ?? null;
    this.sala.js.forEach(j => { j.on = j.id === eu.id; });
    this.entrou(eu);
    addEventListener('pagehide', this.gravar);
    this.relogio = setInterval(() => this.tique(), 250);
    this.difundir();
  }
  parar() { removeEventListener('pagehide', this.gravar); clearInterval(this.relogio); clearTimeout(this.salvar); this.elos.forEach(e => { e.enviar({ t: 'tchau' }); setTimeout(() => e.fechar(), 200); }); }

  ligar(elo: Elo) {
    let id = '';
    elo.aoReceber = m => {
      if (m.t === 'ping') return elo.enviar({ t: 'pong' });
      if (m.t === 'oi') {
        if (m.p !== PROTO) return elo.enviar({ t: 'velha' });
        id = texto(m.id, 40);
        if (!id || id === this.eu.id) return;
        if (!this.sala.js.some(j => j.id === id) && this.sala.js.length >= 12) return elo.enviar({ t: 'cheia' });
        const velho = this.elos.get(id);
        this.elos.set(id, elo);
        if (velho && velho !== elo) { velho.aoFechar = () => {}; velho.fechar(); }
        this.entrou({ id, nome: m.nome, avatar: m.avatar });
        this.difundir();
      } else if (m.t === 'a' && id) this.acao(id, m.a);
    };
    elo.aoFechar = () => { if (id && this.elos.get(id) === elo) { this.elos.delete(id); this.saiu(id); } };
  }
  private entrou(p: { id: string; nome: string; avatar: number }) {
    const j = this.sala.js.find(x => x.id === p.id);
    const nome = texto(p.nome, 12) || 'Sem nome';
    if (j) { j.on = true; j.nome = nome; j.avatar = Number(p.avatar) || 0; }
    else this.sala.js.push({ id: p.id, nome, avatar: Number(p.avatar) || 0, par: null, on: true, pts: 0 });
  }
  private saiu(id: string) {
    const j = this.sala.js.find(x => x.id === id);
    if (j) j.on = false;
    this.checar();
    this.difundir();
  }

  private ctx(): Ctx {
    const ids = this.jogo?.js ?? [];
    const js = ids.map(i => this.sala.js.find(j => j.id === i)).filter(Boolean) as Jogador[];
    return {
      js, agora: Date.now(),
      nome: id => this.sala.js.find(j => j.id === id)?.nome ?? '?',
      todos: (feito, fora = []) => js.filter(j => j.on && !fora.includes(j.id)).every(j => feito[j.id] !== undefined),
      fx: (para, dados) => { for (const j of js) if (para === null || para === j.id) this.mandar(j.id, { t: 'fx', d: dados }); },
      encerrar: (pts, noJogo) => {
        const s = this.jogo!.s;
        s.fase = 'fim'; s.fim = null; s.pts = pts; s.noJogo = noJogo;
        this.sala.partidas++;
        for (const j of js) j.pts += pts[j.id] ?? 0;
      },
      sortear: (lista, chave, n = 1) => {
        const k = 'mg-uso-' + chave;
        let usados: number[] = ler(k) ?? [];
        const saida: number[] = [];
        while (saida.length < Math.min(n, lista.length)) {
          let livres = lista.map((_, i) => i).filter(i => !usados.includes(i) && !saida.includes(i));
          if (!livres.length) { usados = []; livres = lista.map((_, i) => i).filter(i => !saida.includes(i)); }
          const x = embaralhar(livres)[0];
          saida.push(x); usados.push(x);
        }
        localStorage.setItem(k, JSON.stringify(usados));
        return saida.map(i => lista[i]);
      },
    };
  }

  acao(id: string, a: any) {
    if (!a || typeof a !== 'object') return;
    const dono = id === this.eu.id, eu = this.sala.js.find(j => j.id === id);
    if (!eu) return;
    if (a.$) {
      if (a.$ === 'par') {
        const alvo = this.sala.js.find(j => j.id === a.id && j.id !== id);
        for (const j of this.sala.js) if (j.par === id || (alvo && j.par === alvo.id)) j.par = null;
        eu.par = alvo?.id ?? null;
        if (alvo) alvo.par = id;
      }
      if (a.$ === 'perfil') this.entrou({ id, nome: a.nome, avatar: a.avatar });
      if (dono) {
        if (a.$ === 'vitrine') this.sala.vitrine = a.id && JOGOS[a.id] ? a.id : null;
        if (a.$ === 'comecar') this.comecar(a.id, a.op ?? {});
        if (a.$ === 'pular' && this.jogo && this.jogo.s.fase !== 'fim') JOGOS[this.jogo.id].tempo(this.jogo.s, this.ctx());
        if (a.$ === 'sair') { this.jogo = null; this.sala.vitrine = null; }
        if (a.$ === 'zerar') { this.sala.js.forEach(j => { j.pts = 0; }); this.sala.partidas = 0; }
        if (a.$ === 'tirar' && !this.jogo) {
          this.elos.get(a.id)?.fechar();
          this.sala.js = this.sala.js.filter(j => j.id !== a.id || j.id === this.eu.id);
          this.sala.js.forEach(j => { if (j.par === a.id) j.par = null; });
        }
      }
    } else if (this.jogo && this.jogo.s.fase !== 'fim' && this.jogo.js.includes(id)) {
      JOGOS[this.jogo.id].acao(this.jogo.s, id, a, this.ctx());
      this.checar();
    }
    this.difundir();
  }
  private comecar(id: string, op: any) {
    const g = JOGOS[id], js = this.sala.js.filter(j => j.on);
    if (!g || js.length < g.min) return;
    this.jogo = { id, n: Date.now(), s: null, js: embaralhar(js).map(j => j.id) };
    this.jogo.s = g.iniciar(this.ctx(), op);
  }
  private checar() {
    const j = this.jogo;
    if (j && j.s.fase !== 'fim') JOGOS[j.id].checar?.(j.s, this.ctx());
  }
  private tique() {
    const agora = Date.now();
    this.elos.forEach(e => { if (agora - e.vistoEm > 9000) e.fechar(); });
    const j = this.jogo;
    if (j && j.s.fim && agora >= j.s.fim && j.s.fase !== 'fim') { JOGOS[j.id].tempo(j.s, this.ctx()); this.difundir(); }
  }
  envelope(id: string): Envelope {
    const j = this.jogo;
    let jogo: Envelope['jogo'] = null;
    if (j) {
      const dentro = j.js.includes(id);
      jogo = { id: j.id, n: j.n, resta: j.s.fim && !j.s.oculto ? Math.max(0, j.s.fim - Date.now()) : null,
        v: dentro ? { ...JOGOS[j.id].ver(j.s, id, this.ctx()), fase: j.s.fase, ids: j.js, pts: j.s.pts, noJogo: j.s.noJogo } : { fase: 'fora', ids: j.js } };
    }
    return { sala: this.sala, jogo };
  }
  private mandar(id: string, m: any) { if (id === this.eu.id) this.local(JSON.parse(JSON.stringify(m))); else this.elos.get(id)?.enviar(m); }
  difundir() {
    for (const j of this.sala.js) if (j.on) this.mandar(j.id, { t: 'e', e: this.envelope(j.id) });
    clearTimeout(this.salvar);
    this.salvar = setTimeout(this.gravar, 400);
  }
  private gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ quando: Date.now(), sala: this.sala, jogo: this.jogo })); } catch { /* sem espaço: só perde a retomada */ } };
}
