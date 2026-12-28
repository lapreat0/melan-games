import { useEffect, useRef, useState } from 'preact/hooks';
import type { ObjectDetector } from '@mediapipe/tasks-vision';
import { agir, app, useFx } from '../cliente';
import { ARMAS } from '../jogos/rolha';
import { assinatura, carregarIA, mirar, parecido, reconhecer, type Alvo } from '../mira';
import { som, vibrar } from '../som';
import { arte, Av, Bt, Confete, contar, eu, festa, Folha, jog, Moldura, souDono, useResta } from '../ui';
import { Resultado } from './sala';

function useCamera() {
  const ref = useRef<HTMLVideoElement>(null), [erro, se] = useState(''), fx = useRef<MediaStream | null>(null), [luz, sl] = useState<null | boolean>(null);
  const abrir = async () => {
    se('');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      fx.current?.getTracks().forEach(t => t.stop()); fx.current = s;
      if (!ref.current) return s.getTracks().forEach(t => t.stop());
      ref.current.srcObject = s; await ref.current.play().catch(() => {});
      sl((s.getVideoTracks()[0].getCapabilities?.() as any)?.torch ? false : null);
    } catch { se('Preciso da câmera para este jogo. Libere o acesso nas configurações do navegador e toque em tentar de novo.'); }
  };
  useEffect(() => {
    abrir();
    // o iPhone congela a câmera quando o app vai para o fundo
    const v = () => { if (document.visibilityState === 'visible' && (fx.current?.getVideoTracks()[0]?.readyState !== 'live' || ref.current?.paused)) abrir(); };
    document.addEventListener('visibilitychange', v);
    return () => { document.removeEventListener('visibilitychange', v); fx.current?.getTracks().forEach(t => t.stop()); fx.current = null; };
  }, []);
  const lanterna = () => { const n = !luz; (fx.current?.getVideoTracks()[0] as any)?.applyConstraints({ advanced: [{ torch: n }] }).then(() => sl(n)).catch(() => {}); };
  return { ref, erro, abrir, luz, lanterna };
}
function useIA() {
  const [det, sd] = useState<ObjectDetector | null>(null), [falha, sf] = useState(false);
  useEffect(() => { let v = true; carregarIA().then(d => v && sd(() => d)).catch(() => v && sf(true)); return () => { v = false; }; }, []);
  return { det, falha };
}
const corCss = (a: number[]) => {
  // cor dominante, só para dar um retorno visual do que foi registrado
  const m = a.slice(0, 29).indexOf(Math.max(...a));
  return m < 12 ? `hsl(${m * 30} 80% 50%)` : m < 24 ? `hsl(${(m - 12) * 30} 32% 55%)` : `hsl(0 0% ${[8, 30, 52, 76, 96][m - 24]}%)`;
};

function Registrar({ id, fechar, v }: { id: string; fechar: () => void; v: any }) {
  const cam = useCamera(), { det } = useIA(), [feito, sf] = useState<{ cor: number[]; igual?: string } | null>(null), [indo, si] = useState(false), [dica, sd] = useState('');
  const captar = async () => {
    const e = cam.ref.current;
    if (!e?.videoWidth || indo) return;
    si(true); sd('');
    const am: number[][] = [];
    for (let i = 0; i < 6; i++) { const a = det && mirar(det, e, 1, 'os2'); if (a) am.push(a.cor); await new Promise(r => setTimeout(r, 110)); }
    si(false);
    if (det && am.length < 2) { som('errado'); return sd('Não enxerguei uma pessoa. Chegue a uns 2 metros, com luz, e mostre o tronco inteiro.'); }
    let cor: number[];
    if (am.length) cor = am[0].map((_, i) => +(am.reduce((n, a) => n + a[i], 0) / am.length).toFixed(4));
    else { const c = document.createElement('canvas'); c.width = 24; c.height = 30; const g = c.getContext('2d')!, l = Math.min(e.videoWidth, e.videoHeight) * .2; g.drawImage(e, (e.videoWidth - l) / 2, (e.videoHeight - l) / 2, l, l, 0, 0, 24, 30); cor = assinatura(g.getImageData(0, 0, 24, 30).data); }
    const meuTime = v.times.find((t: string[]) => t.includes(id)) ?? [];
    const igual = Object.entries(v.cores as Record<string, number[][]>).filter(([i]) => !meuTime.includes(i)).find(([, l]) => l.some(a => parecido(a, cor) > .86))?.[0];
    som('certo'); vibrar(50); sf({ cor, igual });
  };
  return <div class="camera">
    <video ref={cam.ref} playsInline muted /><div class="moldp" />
    <header><button class="x" aria-label="Fechar" onClick={fechar}>✕</button><b>Camisa de {id === eu() ? 'você' : jog(id).nome}</b></header>
    <footer>{cam.erro ? <><p>{cam.erro}</p><Bt cl="larg" onClick={cam.abrir}>Tentar de novo</Bt></>
      : feito ? <><p><i class="amostra" style={{ background: corCss(feito.cor) }} />{feito.igual ? `Muito parecida com a de ${jog(feito.igual).nome}. O jogo vai confundir os dois. Melhor trocar a camisa.` : 'Cor registrada.'}</p><Bt cl="larg" onClick={() => { agir({ cor: feito.cor, de: id }); fechar(); }}>{feito.igual ? 'Usar assim mesmo' : 'Salvar'}</Bt><Bt cl="larg liso" onClick={() => sf(null)}>Fazer de novo</Bt></>
        : <><p>{dica || 'Enquadre o tronco da pessoa na moldura.'}</p><Bt cl="larg" off={indo || !det} onClick={captar}>{indo ? 'Registrando…' : det ? 'Registrar camisa' : 'Carregando a mira…'}</Bt></>}</footer>
  </div>;
}
function Equipe({ v }: { v: any }) {
  const [reg, sr] = useState<string | null>(null), n = Object.keys(v.cores).length, total = v.times.flat().length, { falha } = useIA();
  if (reg) return <Registrar id={reg} v={v} fechar={() => sr(null)} />;
  return <Moldura nome="Guerra em Casa">
    <h2 class="gr">Registrem as camisas</h2><p>Toque numa pessoa e aponte a câmera para ela. Basta um celular registrar cada um.</p>
    {falha && <p class="erro">A mira inteligente não carregou neste celular. Abra o app uma vez com internet até aparecer "Pronto para jogar sem internet".</p>}
    <div class={'times' + (v.times.every((t: string[]) => t.length === 1) ? ' solo' : '')}>{v.times.map((t: string[], i: number) => <div key={i}>{t.map(id => <button key={id} onClick={() => { som('toque'); sr(id); }}><Av id={id} t={76} /><span>{id === eu() ? 'Você' : jog(id).nome}</span>{v.cores[id] ? <i class="amostra" style={{ background: corCss(v.cores[id].at(-1)) }} /> : <small>registrar</small>}</button>)}</div>)}</div>
    {n > 0 && n < total && <p class="nota">Quem não for registrado não pode ser acertado.</p>}
    {souDono() ? <Bt cl="larg" off={n < 2} onClick={() => agir({ vai: 1 })}>{n < total ? `Começar com ${n} de ${total}` : 'Todos prontos, começar'}</Bt> : <p class="nota forte">{contar(n, 'camisa registrada', 'camisas registradas')} de {total}.</p>}
  </Moldura>;
}
const tela = (v: HTMLVideoElement, b: { x: number; y: number; w: number; h: number }, zoom: number) => {
  const W = v.clientWidth, H = v.clientHeight, e = Math.max(W / v.videoWidth, H / v.videoHeight) * zoom;
  const px = (n: number) => n.toFixed(1) + 'px';
  return { left: px((b.x - v.videoWidth / 2) * e + W / 2), top: px((b.y - v.videoHeight / 2) * e + H / 2), width: px(b.w * e), height: px(b.h * e) };
};
function Guerra({ v }: { v: any }) {
  const cam = useCamera(), { det } = useIA(), r = useResta(), espalha = v.fase === 'espalha';
  const arsenal = Object.keys(ARMAS).filter(k => v.arsenal === 'tudo' || !!ARMAS[k].festa === (v.arsenal === 'festa')), [arma, sa] = useState(arsenal[0]), [trocando, stc] = useState(false), [bala, sb] = useState<Record<string, number>>(() => Object.fromEntries(arsenal.map(k => [k, ARMAS[k].pente]))), [rec, sr] = useState(false), [zoom, sz] = useState(1);
  const [lock, sl] = useState<{ id: string | null; meu: boolean; b: any } | null>(null), [tiro, st] = useState(0), [marca, sm] = useState<{ t: string; k: number; c: string } | null>(null), [dor, sd] = useState(0), [porQuem, sq] = useState(''), [menu, sme] = useState(false);
  const ult = useRef<{ a: Alvo; t: number } | null>(null), vR = useRef(v), zR = useRef(zoom), prox = useRef(0), segura = useRef<any>(0), est = useRef({ arma, bala, rec });
  vR.current = v; zR.current = zoom; est.current = { arma, bala, rec };
  const morto = v.volta !== null, meuTime: string[] = v.times.find((t: string[]) => t.includes(eu())) ?? [eu()];
  const quem = (a: Alvo) => reconhecer(a.cor, vR.current.cores, [eu()]);
  useEffect(() => {
    if (!det) return;
    let vivo = true, n = 0, t: any;
    const laco = () => {
      if (!vivo) return;
      const e = cam.ref.current, t0 = performance.now();
      if (e && !document.hidden && vR.current.volta === null) {
        try {
          const a = mirar(det, e, zR.current, n++ % 2 ? 'longe' : 'largo');
          if (a) { ult.current = { a, t: Date.now() }; const id = quem(a); sl({ id, meu: !!id && meuTime.includes(id), b: tela(e, a.caixa, zR.current) }); }
          else if (!ult.current || Date.now() - ult.current.t > 420) sl(null);
        } catch { /* quadro ruim */ }
      }
      const g = performance.now() - t0;
      t = setTimeout(laco, Math.max(70, g * 1.1)); // celular lento ganha folga
    };
    laco();
    return () => { vivo = false; clearTimeout(t); };
  }, [det]);
  useFx(d => {
    if (d.t === 'acertei') { som('acertei'); vibrar(30); sm({ t: d.caiu ? `${jog(d.q).nome} caiu!` : (d.cab ? 'Na testa! ' : '') + '-' + d.d, k: Math.random(), c: d.caiu ? 'caiu' : d.cab ? 'cab' : '' }); }
    if (d.t === 'escudo') sm({ t: 'Acabou de voltar', k: Math.random(), c: 'cinza' });
    if (d.t === 'levei') { som('levei'); vibrar(d.caiu ? [200, 80, 200] : 120); sd(Math.random()); sq(d.q); }
  });
  // volta sozinho quando o castigo acaba
  const libera = useRef(0);
  useEffect(() => {
    if (!morto) return;
    libera.current = app.recebidoEm + v.volta;
    soltar();
    const t = setInterval(() => { if (Date.now() >= libera.current) agir({ voltei: 1 }); }, 300);
    return () => clearInterval(t);
  }, [morto]);
  const recarregar = () => { const e = est.current; if (e.rec || e.bala[e.arma] === ARMAS[e.arma].pente) return; sr(true); som('recarga'); const q = e.arma; setTimeout(() => { sb(b => ({ ...b, [q]: ARMAS[q].pente })); sr(false); som('toque'); }, ARMAS[q].recarga); };
  const pegar = (k: string) => { stc(false); if (k === arma || est.current.rec) return; sa(k); sz(1); st(0); som('recarga'); prox.current = Date.now() + 350; };
  const atirar = () => {
    const e = est.current, g = ARMAS[e.arma], t = Date.now();
    if (espalha || vR.current.volta !== null || vR.current.fase !== 'guerra' || e.rec || t < prox.current) return;
    if (e.bala[e.arma] <= 0) { som('vazio'); return recarregar(); }
    prox.current = t + g.espera;
    est.current = { ...e, bala: { ...e.bala, [e.arma]: e.bala[e.arma] - 1 } };
    sb(b => ({ ...b, [e.arma]: b[e.arma] - 1 })); st(x => x + 1); som(e.arma); vibrar(g.auto ? 14 : g.zoom ? 90 : 40);
    let a = ult.current && t - ult.current.t < 260 ? ult.current.a : null;
    if (!a && det && cam.ref.current) try { a = mirar(det, cam.ref.current, zR.current, 'os2'); } catch { a = null; }
    if (!a) return;
    const id = quem(a);
    if (!id) return sm({ t: 'Não reconheci a camisa', k: Math.random(), c: 'cinza' });
    if (meuTime.includes(id)) return sm({ t: 'É o seu par!', k: Math.random(), c: 'cinza' });
    agir({ alvo: id, arma: e.arma, cab: a.cab });
  };
  const soltar = () => { clearInterval(segura.current); segura.current = 0; };
  useEffect(() => soltar, []);
  const b = bala[arma], g = ARMAS[arma], perto = g.zoom ?? 2, luneta = !!g.zoom && zoom > 1, vida = v.vida[eu()], falta = morto ? Math.max(0, Math.ceil((app.recebidoEm + v.volta - Date.now()) / 1000)) : 0;
  const cor = lock ? lock.meu ? 'amigo' : lock.id ? 'mira' : 'duvida' : '';
  return <div class={'camera guerra' + (dor ? ' ferido' : '')}>
    <video ref={cam.ref} playsInline muted style={{ transform: `scale(${zoom})` }} />
    {lock && !morto && !espalha && <div class={'lock ' + cor} style={lock.b}><span>{lock.id ? <><Av id={lock.id} t={28} />{jog(lock.id).nome}{!lock.meu && <i class="vd"><i style={{ width: Math.max(0, v.vida[lock.id]) + '%' }} /></i>}</> : 'Quem é?'}</span></div>}
    {!espalha && !morto && <svg class={'cruz ' + cor} viewBox="-50 -50 100 100"><circle r="26" /><path d="M0-40V-16M0 40V16M-40 0H-16M40 0H16" /><circle r="2.500" class="p" /></svg>}
    {dor ? <div key={dor} class="sangue" /> : null}
    {marca && <b key={marca.k} class={'marca ' + marca.c}>{marca.t}</b>}
    {tiro ? <i key={tiro} class={'proj ' + (g.festa ? arma : 'chumbo')} /> : null}
    {luneta && !morto && !espalha && <div class="luneta" />}
    {tiro && !g.festa && !luneta && !morto ? <i key={'f' + tiro} class={'fogo ' + arma} /> : null}
    <header><div class="hv"><Av id={eu()} t={46} /><span class="barra"><i style={{ width: vida + '%' }} class={vida < 35 ? 'baixa' : ''} /></span></div><b class="tempo">{r === null ? '' : `${Math.floor(Math.ceil(r) / 60)}:${String(Math.ceil(r) % 60).padStart(2, '0')}`}</b><button class="abt" onClick={() => sme(true)}>{v.ab[eu()]}<small>{v.ab[eu()] === 1 ? 'abate' : 'abates'}</small></button></header>
    <div class="feed">{v.feed.map((f: any) => <p key={f.k}><Av id={f.a} t={24} />{jog(f.a).nome}<em>{f.cab ? 'na testa de' : 'acertou'}</em><Av id={f.v} t={24} />{jog(f.v).nome}</p>)}</div>
    {!morto && !luneta && <img key={arma + tiro} class={'arma ' + arma + (tiro ? ' coice' : '') + (rec ? ' rec' : '')} src={arte('arma_' + arma)} alt="" />}
    {!espalha && !morto && <footer>
      <div class="lado"><button onClick={() => stc(!trocando)} aria-expanded={trocando} aria-label={`Trocar arma. Agora: ${g.nome}`}><img src={arte('arma_' + arma)} alt="" /></button><button onClick={() => sz(zoom === 1 ? perto : 1)} aria-pressed={zoom > 1}>{zoom === 1 ? perto + '×' : '1×'}</button>{cam.luz !== null && <button onClick={cam.lanterna} aria-pressed={!!cam.luz}>Luz</button>}</div>
      <button class="gatilho" aria-label="Atirar" onContextMenu={e => e.preventDefault()} onPointerDown={() => { atirar(); if (g.auto) { soltar(); segura.current = setInterval(atirar, 25); } }} onPointerUp={soltar} onPointerCancel={soltar} onPointerLeave={soltar}><i /></button>
      <button class="mun" onClick={recarregar}><b>{rec ? '…' : b}</b><small>{rec ? 'recarregando' : b ? `de ${g.pente}` : 'recarregar'}</small></button>
    </footer>}
    {trocando && !morto && !espalha && <div class="arsenal">{arsenal.map(k => <button key={k} aria-pressed={k === arma} onClick={() => pegar(k)}><img src={arte('arma_' + k)} alt="" /><b>{ARMAS[k].nome}</b><small>{ARMAS[k].dano} de dano</small></button>)}</div>}
    {espalha && <div class="cobre"><h2 class="gg">Espalhem-se!</h2><b class="num">{r === null ? '' : Math.ceil(r)}</b><p>Mire no corpo e toque no botão. Na testa dói mais.</p></div>}
    {morto && <div class="cobre morto"><Av id={porQuem || eu()} t={130} cl="pula" /><h2 class="gg">{porQuem ? `${jog(porQuem).nome} te pegou` : 'Você caiu'}</h2><p>Levante a mão e saia de perto. Volta em</p><b class="num">{falta}</b></div>}
    {cam.erro && <div class="cobre"><p>{cam.erro}</p><Bt onClick={cam.abrir}>Tentar de novo</Bt></div>}
    {!det && !cam.erro && !espalha && <p class="carreg">Carregando a mira…</p>}
    {menu && <Folha titulo="Placar da guerra" fechar={() => sme(false)}><ol class="rank">{[...v.times.flat()].sort((x: string, y: string) => v.ab[y] - v.ab[x]).map((i: string) => <li key={i}><Av id={i} t={40} /><span>{i === eu() ? 'Você' : jog(i).nome}</span><strong>{v.ab[i]}</strong><small>caiu {v.cai[i]}x</small></li>)}</ol>{souDono() && <Bt cl="larg liso" onClick={() => { agir({ $: 'pular' }); sme(false); }}>Encerrar a guerra agora</Bt>}</Folha>}
  </div>;
}
export function Rolha({ v }: { v: any }) {
  useEffect(() => { if (v.fase === 'fim') festa(); if (v.fase === 'guerra') { som('comeco'); vibrar(200); } }, [v.fase]);
  if (v.fase === 'equipe') return <Equipe v={v} />;
  if (v.fase !== 'fim') return <Guerra v={v} />;
  const soma = (t: string[]) => t.reduce((n, i) => n + v.ab[i], 0), l = [...v.times].sort((a: string[], b: string[]) => soma(b) - soma(a)), emp = l.length > 1 && soma(l[0]) === soma(l[1]);
  return <Moldura nome="Guerra em Casa">{!emp && <Confete />}<div class="desfecho">{!emp && l[0].map((i: string) => <Av key={i} id={i} t={92} cl="pula" />)}<div><h2 class="gr">{emp ? 'Guerra empatada' : l[0].map((i: string) => jog(i).nome).join(' e ') + (l[0].length > 1 ? ' venceram' : ' venceu')}</h2><p>{l.filter((t: string[]) => t.length > 1 || soma(t) > 0).map((t: string[]) => `${t.map(i => jog(i).nome).join(' e ')}: ${contar(soma(t), 'abate', 'abates')}`).join('. ')}.</p></div></div><Resultado /></Moldura>;
}
