/* Conexão entre os celulares. Um é o anfitrião; os outros ligam direto nele (WebRTC).
   Com internet: o encontro é por código (PeerJS só apresenta os aparelhos).
   Sem internet: o encontro é por dois QR Codes, na mesma rede Wi-Fi ou hotspot. */
import Peer, { type DataConnection } from 'peerjs';

export interface Elo { enviar(o: any): void; fechar(): void; aoReceber: (o: any) => void; aoFechar: () => void; vistoEm: number; aberto: boolean }

const PEDACO = 14000;
let seq = 0;

function criarElo(mandar: (s: string) => void, fechar: () => void): Elo & { chegou(s: string): void; caiu(): void } {
  const partes = new Map<string, string[]>();
  const elo = {
    vistoEm: Date.now(), aberto: true,
    aoReceber: (_: any) => {}, aoFechar: () => {},
    enviar(o: any) {
      if (!elo.aberto) return;
      const s = JSON.stringify(o);
      try {
        if (s.length <= PEDACO) return mandar('0' + s);
        const id = (seq++).toString(36), n = Math.ceil(s.length / PEDACO);
        for (let i = 0; i < n; i++) mandar(`1${id}|${i}|${n}|` + s.slice(i * PEDACO, (i + 1) * PEDACO));
      } catch { /* canal fechando: o batimento detecta */ }
    },
    fechar() { elo.caiu(); try { fechar(); } catch { /* já fechado */ } },
    chegou(s: string) {
      elo.vistoEm = Date.now();
      let txt = s.slice(1);
      if (s[0] === '1') {
        const m = /^1([^|]+)\|(\d+)\|(\d+)\|/.exec(s);
        if (!m) return;
        const lista = partes.get(m[1]) ?? [];
        lista[+m[2]] = s.slice(m[0].length);
        partes.set(m[1], lista);
        if (Object.keys(lista).length < +m[3]) return;
        partes.delete(m[1]);
        txt = lista.join('');
      }
      let o: any;
      try { o = JSON.parse(txt); } catch { return; }
      elo.aoReceber(o);
    },
    caiu() { if (elo.aberto) { elo.aberto = false; elo.aoFechar(); } },
  };
  return elo;
}

/* ---------- por código (com internet) ---------- */
const PREFIXO = 'melangames-v1-';
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const novoCodigo = () => Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('');

function eloPeer(c: DataConnection): Elo {
  const e = criarElo(s => c.send(s), () => c.close());
  c.on('data', d => e.chegou(String(d)));
  c.on('close', () => e.caiu());
  c.on('error', () => e.caiu());
  return e;
}

export function abrirSala(codigo: string, novo: (e: Elo) => void, situacao: (ok: boolean) => void): () => void {
  let peer: Peer | null = null, vivo = true, espera: any;
  const tentar = () => {
    if (!vivo) return;
    peer = new Peer(PREFIXO + codigo, { debug: 0 });
    peer.on('open', () => situacao(true));
    peer.on('connection', c => c.on('open', () => novo(eloPeer(c))));
    peer.on('disconnected', () => { situacao(false); if (vivo) espera = setTimeout(() => { if (peer && !peer.destroyed) try { peer.reconnect(); } catch { /* tenta de novo */ } }, 3000); });
    peer.on('error', (er: any) => {
      // As conexões já abertas continuam valendo mesmo sem o serviço de encontro.
      if (['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(er.type)) {
        situacao(false);
        if (peer?.destroyed || er.type === 'unavailable-id') { peer?.destroy(); clearTimeout(espera); espera = setTimeout(tentar, 4000); }
      }
    });
  };
  tentar();
  return () => { vivo = false; clearTimeout(espera); peer?.destroy(); };
}

export function entrarSala(codigo: string): Promise<Elo> {
  return new Promise((ok, falha) => {
    const peer = new Peer({ debug: 0 });
    const desistir = (m: string) => { clearTimeout(t); peer.destroy(); falha(new Error(m)); };
    const t = setTimeout(() => desistir('A sala não respondeu. Confira o código e se todos estão na mesma rede Wi-Fi.'), 12000);
    peer.on('open', () => {
      const c = peer.connect(PREFIXO + codigo, { serialization: 'raw', reliable: true });
      c.on('open', () => { clearTimeout(t); const e = eloPeer(c); const f = e.fechar; e.fechar = () => { f(); peer.destroy(); }; ok(e); });
    });
    peer.on('error', (er: any) => {
      if (er.type === 'peer-unavailable') desistir('Não achei essa sala. Confira as 4 letras.');
      else if (er.type === 'network' || er.type === 'server-error') desistir('Sem internet para usar o código. Use a opção de QR Code.');
    });
  });
}

/* ---------- por QR Code (sem internet) ---------- */
const b64 = (h: string) => btoa(String.fromCharCode(...h.split(':').map(x => parseInt(x, 16)))).replace(/=+$/, '');
const hex = (b: string) => [...atob(b)].map(c => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join(':');

export function compactar(sdp: string, tipo: 'O' | 'R'): string {
  const pega = (r: RegExp) => r.exec(sdp)?.[1]?.trim() ?? '';
  const cands: string[] = [];
  for (const m of sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)) {
    if (m[1] === '127.0.0.1' || m[1] === '::1') continue;
    const c = `${m[1]},${m[2]}`;
    if (!cands.includes(c)) cands.push(c);
  }
  // endereços de rede local primeiro
  const local = (c: string) => /^(192\.168|10\.|172\.(1[6-9]|2\d|3[01])\.|fe80|f[cd])|\.local,/i.test(c) ? 0 : 1;
  cands.sort((a, b) => local(a) - local(b));
  return ['MG', tipo, pega(/a=ice-ufrag:(.+)/), pega(/a=ice-pwd:(.+)/), b64(pega(/a=fingerprint:sha-256 (.+)/i)), cands.slice(0, 5).join(';')].join('|');
}
export function expandir(txt: string): { tipo: 'O' | 'R'; sdp: string } | null {
  const p = txt.split('|');
  if (p[0] !== 'MG' || p.length !== 6) return null;
  const linhas = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
    'a=ice-ufrag:' + p[2], 'a=ice-pwd:' + p[3], 'a=fingerprint:sha-256 ' + hex(p[4]), 'a=setup:' + (p[1] === 'O' ? 'actpass' : 'active'), 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144'];
  p[5].split(';').filter(Boolean).forEach((c, i) => {
    const k = c.lastIndexOf(',');
    linhas.push(`a=candidate:${i + 1} 1 udp ${2122260223 - i * 256} ${c.slice(0, k)} ${c.slice(k + 1)} typ host`);
  });
  return { tipo: p[1] as 'O' | 'R', sdp: linhas.join('\r\n') + '\r\n' };
}
const coletar = (pc: RTCPeerConnection) => new Promise<void>(ok => {
  if (pc.iceGatheringState === 'complete') return ok();
  pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && ok());
  setTimeout(ok, 3000);
});
function eloCanal(pc: RTCPeerConnection, dc: RTCDataChannel): Elo {
  const e = criarElo(s => dc.send(s), () => pc.close());
  dc.onmessage = m => e.chegou(String(m.data));
  dc.onclose = () => e.caiu();
  pc.addEventListener('connectionstatechange', () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') e.caiu(); });
  return e;
}
export async function criarConvite(novo: (e: Elo) => void) {
  const pc = new RTCPeerConnection();
  const dc = pc.createDataChannel('mg');
  dc.onopen = () => novo(eloCanal(pc, dc));
  await pc.setLocalDescription(await pc.createOffer());
  await coletar(pc);
  return {
    qr: compactar(pc.localDescription!.sdp, 'O'),
    async resposta(txt: string) {
      const r = expandir(txt);
      if (!r || r.tipo !== 'R') return false;
      await pc.setRemoteDescription({ type: 'answer', sdp: r.sdp });
      return true;
    },
    pc,
  };
}
export async function aceitarConvite(txt: string, novo: (e: Elo) => void) {
  const o = expandir(txt);
  if (!o || o.tipo !== 'O') return null;
  const pc = new RTCPeerConnection();
  pc.ondatachannel = ev => {
    const abrir = () => novo(eloCanal(pc, ev.channel));
    if (ev.channel.readyState === 'open') abrir(); else ev.channel.onopen = abrir;
  };
  await pc.setRemoteDescription({ type: 'offer', sdp: o.sdp });
  await pc.setLocalDescription(await pc.createAnswer());
  await coletar(pc);
  return { qr: compactar(pc.localDescription!.sdp, 'R'), pc };
}
