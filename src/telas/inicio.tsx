import { useEffect, useRef, useState } from 'preact/hooks';
import { app, avisar, criarSala, entrarPorCodigo, entrarPorQR, mudou, perfil, salvarPerfil } from '../cliente';
import { esquecerSala, salaSalva } from '../anfitriao';
import { aceitarConvite } from '../rede';
import { som } from '../som';
import { arte, AVATARES, Av, Bt, Folha } from '../ui';
import { Leitor, QR } from './qr';
import { pwa, usePwa } from '../pwa';

const PROXIMO = 'Toque para trocar de fruta';
export function Inicio() {
  const [nome, sn] = useState(perfil.nome), [av, sa] = useState(perfil.avatar), [ajuda, sj] = useState(false), [salva, ss] = useState(salaSalva());
  const p = usePwa();
  const ok = nome.trim().length > 0;
  const guardar = () => { perfil.nome = nome.trim(); perfil.avatar = av; salvarPerfil(); };
  return <div class="tela inicio">
    <h1><img src={arte('logo')} alt="" />Melan<br />Games</h1>
    <section class="eu">
      <button class="troca" aria-label={PROXIMO} onClick={() => { som('toque'); const n = (av + 1) % 8; sa(n); perfil.avatar = n; salvarPerfil(); }}><Av key={av} a={av} t={132} cl="pula" /></button>
      <div class="pontos" aria-hidden="true">{AVATARES.map((_, i) => <i key={i} class={i === av ? 'on' : ''} />)}</div>
      <input value={nome} maxLength={12} placeholder="Seu nome" aria-label="Seu nome" autocomplete="off" onInput={e => { sn((e.target as HTMLInputElement).value); }} onBlur={guardar} />
    </section>
    <section class="acoes">
      {salva && <Bt cl="larg claro" off={!ok} onClick={() => { guardar(); criarSala(true); }}>Continuar a sala {salva.sala.codigo}</Bt>}
      <Bt cl="larg" off={!ok} onClick={() => { guardar(); if (salva) { esquecerSala(); ss(null); } criarSala(); }}>Criar sala</Bt>
      <Bt cl="larg liso" off={!ok} onClick={() => { guardar(); app.tela = 'entrar'; mudou(); }}>Entrar numa sala</Bt>
    </section>
    <button class={'selo ' + p.estado} onClick={() => sj(true)}>{p.estado === 'pronto' ? (p.instalado ? 'Pronto para jogar sem internet' : 'Pronto sem internet. Instalar?') : p.estado === 'baixando' ? `Guardando no celular… ${Math.round(p.n / p.de * 100)}%` : 'Instalar no celular'}</button>
    {ajuda && <Folha titulo="Instalar no celular" fechar={() => sj(false)}>
      {pwa.pedir && <Bt cl="larg" onClick={() => pwa.pedir?.()}>Instalar agora</Bt>}
      <h3>iPhone</h3><p>Abra este link no Safari, toque em Compartilhar e depois em <b>Adicionar à Tela de Início</b>.</p>
      <h3>Android</h3><p>Abra no Chrome, toque nos três pontinhos e em <b>Instalar app</b>.</p>
      <p class="nota">Depois de instalar, abra pelo ícone uma vez ainda com internet e espere aparecer "Pronto para jogar sem internet". Dali em diante funciona até no meio do mato.</p>
    </Folha>}
  </div>;
}
export function Entrar() {
  const [modo, sm] = useState<'codigo' | 'qr'>('codigo'), [cod, sc] = useState(''), [indo, si] = useState(false), [erro, se] = useState('');
  const [resp, sr] = useState(''), pc = useRef<RTCPeerConnection | null>(null), pegou = useRef(false);
  const ult = (() => { try { const u = JSON.parse(localStorage.getItem('mg-ultima') || 'null'); return u && Date.now() - u.quando < 8 * 3600e3 ? u.codigo as string : ''; } catch { return ''; } })();
  const vai = async (c: string) => {
    if (indo) return;
    si(true); se('');
    try { await entrarPorCodigo(c); } catch (e: any) { se(e.message); si(false); }
  };
  const lido = async (t: string) => {
    const link = /#([A-Z]{4})$/.exec(t);
    if (link) { sm('codigo'); sc(link[1]); return vai(link[1]); }
    if (pegou.current) return;
    if (!t.startsWith('MG|O|')) return avisar(t.startsWith('MG|R|') ? 'Esse é o QR de outro convidado. Leia o do anfitrião.' : 'Esse QR não é do Melan Games.');
    pegou.current = true; som('certo');
    try { const r = await aceitarConvite(t, entrarPorQR); if (r) { pc.current = r.pc; sr(r.qr); } }
    catch { pegou.current = false; avisar('Não deu certo. Tente ler de novo.'); }
  };
  useEffect(() => { const h = /^#([A-Z]{4})$/.exec(location.hash.toUpperCase()); if (h) { history.replaceState(null, '', location.pathname); sc(h[1]); vai(h[1]); } }, []);
  return <div class="tela entrar">
    <header class="topo"><button class="nome" onClick={() => { pc.current?.close(); app.tela = 'inicio'; mudou(); }}><i>‹</i>Voltar</button></header>
    <h2 class="gr">Entrar na sala</h2>
    <div class="abas" role="tablist"><button role="tab" aria-selected={modo === 'codigo'} onClick={() => sm('codigo')}>Com código</button><button role="tab" aria-selected={modo === 'qr'} onClick={() => sm('qr')}>Com QR Code</button></div>
    {modo === 'codigo' ? <form class="codigo" onSubmit={e => { e.preventDefault(); if (cod.length === 4) vai(cod); }}>
      <label class="casas"><input value={cod} maxLength={4} aria-label="Código da sala" autocomplete="off" autocapitalize="characters" spellcheck={false} onInput={e => { const x = (e.target as HTMLInputElement).value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); sc(x); se(''); if (x.length === 4) vai(x); }} />{[0, 1, 2, 3].map(i => <b key={i} class={i === cod.length ? 'cur' : ''}>{cod[i] ?? ''}</b>)}</label>
      <p class="nota">São as 4 letras que aparecem no celular de quem criou a sala.</p>
      {erro && <p class="erro">{erro}</p>}
      {indo && <p class="indo">Procurando a sala…</p>}
      {ult && !indo && !cod && <Bt cl="larg liso" type="button" onClick={() => { sc(ult); vai(ult); }}>Voltar para a sala {ult}</Bt>}
      {erro && !indo && <Bt cl="larg" type="button" onClick={() => vai(cod)}>Tentar de novo</Bt>}
    </form> : resp ? <section class="par"><h3>Agora mostre este QR para o anfitrião</h3><QR txt={resp} /><p class="nota">Assim que ele ler, você entra sozinho. Vocês dois precisam estar no mesmo Wi-Fi ou hotspot.</p><Bt cl="liso" onClick={() => { pc.current?.close(); pegou.current = false; sr(''); }}>Ler de novo</Bt></section>
      : <section class="par"><h3>Aponte para o QR do anfitrião</h3><Leitor achou={lido} /><p class="nota">Funciona sem internet, desde que todos estejam no mesmo Wi-Fi ou hotspot.</p></section>}
  </div>;
}
