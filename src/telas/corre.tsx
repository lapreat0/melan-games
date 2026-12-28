import { useEffect, useRef, useState } from 'preact/hooks';
import { agir, app, useFx } from '../cliente';
import { carregarObjetos, objetoNoCentro } from '../mira';
import { cantiga, falar, som, vibrar } from '../som';
import { arte, Av, Bt, Confete, contar, eu, Faltam, festa, jog, Moldura, useResta } from '../ui';
import { Resultado } from './sala';
import { useCamera } from './rolha';
import { Vencedor } from './novos';

type P = { v: any };
const nm = (id: string) => id === eu() ? 'Você' : jog(id).nome, ids = (): string[] => app.env!.jogo!.v.ids;

/* ---------- Caçada ---------- */
function retrato(v: HTMLVideoElement) {
  const c = document.createElement('canvas'), l = Math.min(v.videoWidth, v.videoHeight); c.width = c.height = 260;
  c.getContext('2d')!.drawImage(v, (v.videoWidth - l) / 2, (v.videoHeight - l) / 2, l, l, 0, 0, 260, 260);
  let q = .7, u = c.toDataURL('image/jpeg', q);
  while (u.length > 23000 && q > .2) u = c.toDataURL('image/jpeg', q -= .1);
  return u;
}
function Busca({ v }: P) {
  const cam = useCamera(), r = useResta(), [forca, sf] = useState(0), [ia, si] = useState<'carregando' | 'ok' | 'sem'>('carregando'), [passou, sp] = useState(false), foi = useRef(false);
  const mandar = (certo: boolean) => { const e = cam.ref.current; if (foi.current || !e?.videoWidth) return; foi.current = true; som('certo'); vibrar(120); agir({ foto: retrato(e), ia: certo, r: v.r }); };
  useEffect(() => { const t = setTimeout(() => sp(true), 9000); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (!v.classe) return;
    let vivo = true, t: any, seg = 0;
    carregarObjetos().then(det => {
      if (!vivo) return; si('ok');
      const laco = () => {
        if (!vivo || foi.current) return;
        const e = cam.ref.current, t0 = performance.now();
        // precisa ver o objeto em três olhadas, para não valer borrão
        if (e?.videoWidth && !document.hidden) { try { seg = objetoNoCentro(det, e, v.classe) ? seg + 1 : Math.max(0, seg - .5); } catch { /* quadro ruim */ } sf(Math.min(1, seg / 3)); if (seg >= 3) return mandar(true); }
        t = setTimeout(laco, Math.max(120, (performance.now() - t0) * 1.2));
      };
      laco();
    }).catch(() => vivo && si('sem'));
    return () => { vivo = false; clearTimeout(t); };
  }, []);
  const manual = !v.classe || ia === 'sem' || passou;
  return <div class="camera busca"><video ref={cam.ref} playsInline muted />
    <div class="moldp quad" style={{ borderStyle: forca ? 'solid' : 'dashed', borderColor: forca ? '#6fe08c' : '' }}><i style={{ width: forca * 100 + '%' }} /></div>
    <header><b class="pega">Ache {v.item}</b><b class="tempo">{r === null ? '' : Math.ceil(r)}</b></header>
    {v.achou.length > 0 && <div class="feed">{v.achou.map((a: any) => <p key={a.id}><Av id={a.id} t={24} />{nm(a.id)} achou</p>)}</div>}
    <footer>{cam.erro ? <><p>{cam.erro}</p><Bt cl="larg" onClick={cam.abrir}>Tentar de novo</Bt></> : <>
      <p>{!v.classe ? 'Achou? Enquadre e fotografe. A turma julga.' : ia === 'carregando' ? 'Preparando o olho mágico…' : forca ? 'Segure assim…' : 'Aponte para o objeto, que eu reconheço sozinho.'}</p>
      {manual && <Bt cl="larg" onClick={() => mandar(false)}>{v.classe ? 'É isto aqui, a turma julga' : 'Fotografar'}</Bt>}<Bt cl="larg liso" onClick={() => agir({ nao: 1 })}>Desisto deste</Bt></>}</footer>
  </div>;
}
export function Cacada({ v }: P) {
  const N = 'Caçada';
  useFx(d => { if (d.t === 'achou' && d.q !== eu()) { som('gongo'); vibrar(60); } });
  useEffect(() => { if (v.fase === 'grita') { som('suspense'); falar(`Achem ${v.item}!`); } if (v.fase === 'caca') som('comeco'); if (v.fase === 'mostra') som('carta'); if (v.fase === 'fim') festa(); }, [v.fase, v.r]);
  // já deixa o reconhecimento carregado antes da primeira corrida
  useEffect(() => { carregarObjetos().catch(() => {}); }, []);
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><Vencedor tot={v.tot} un="ponto" uns="pontos" /><Resultado /></Moldura>;
  if (v.fase === 'grita') return <Moldura nome={N} r={v.r} n={v.n}><div class="centro"><img class="media" src={arte('j_cacada')} alt="" /><p class="chama">Achem</p><h2 class="gg">{v.item}</h2><p>Corra, mas não na escada.</p></div></Moldura>;
  if (v.fase === 'caca') return v.eu || v.nao[eu()] ? <Moldura nome={N} r={v.r} n={v.n}><div class="centro"><h2 class="gg">{v.eu ? `${v.achou.findIndex((a: any) => a.id === eu()) + 1}º a achar` : 'Fica para a próxima'}</h2><p>Os outros ainda estão procurando.</p></div><Faltam feito={{ ...v.nao, ...Object.fromEntries(v.achou.map((a: any) => [a.id, 1])) }} txt="Procurando:" /></Moldura> : <Busca key={v.r} v={v} />;
  return <Moldura nome={N} r={v.r} n={v.n}><p class="pedido"><small>Era para achar</small>{v.item}</p>
    <div class="fotos">{v.achou.map((a: any) => { const c = v.veto[a.id] ?? []; return <button key={a.id} disabled={a.id === eu()} class={(v.ganhos[a.id] ? '' : 'nulo ') + (c.includes(eu()) ? 'on' : '')} onClick={() => { som('toque'); agir({ veto: a.id }); }}><img src={a.foto} alt={`Foto de ${jog(a.id).nome}`} /><span><Av id={a.id} t={30} /><b>{nm(a.id)}</b><strong>+{v.ganhos[a.id] ?? 0}</strong></span><small>{a.t} s{a.ia ? ', confirmado' : ''}{c.length ? `, ${contar(c.length, 'contestou', 'contestaram')}` : ''}</small></button>; })}</div>
    {!v.achou.length && <div class="centro"><h2 class="gr">Ninguém achou</h2></div>}
    {v.achou.length > 0 && <p class="nota">Não vale? Toque na foto para contestar.</p>}
    {v.ok[eu()] ? <Faltam feito={v.ok} /> : <Bt cl="larg" onClick={() => agir({ ok: 1 })}>{v.r < v.n - 1 ? 'Próxima caçada' : 'Ver resultado'}</Bt>}</Moldura>;
}

/* ---------- Batatinha Frita ---------- */
export function Batata({ v }: P) {
  const N = 'Batatinha Frita', anda = v.fase === 'verde', para = v.fase === 'vermelho', fase = useRef(v.fase), desde = useRef(0), passos = useRef(0), pico = useRef(0), forte = useRef(0), [sensor, ss] = useState(false), [pego, sp] = useState('');
  if (fase.current !== v.fase) { fase.current = v.fase; desde.current = Date.now(); forte.current = 0; }
  const pegar = () => { if (Date.now() - desde.current > 750) agir({ mexeu: 1 }); };
  useFx(d => { if (d.t === 'pego') { som(d.q === eu() ? 'errado' : 'vazio'); sp(d.q); setTimeout(() => sp(''), 1300); } });
  useEffect(() => {
    if (v.fase === 'verde') cantiga(v.dur); if (v.fase === 'vermelho') som('gongo'); if (v.fase === 'chegada') { som('vitoria'); if (v.venceu === eu()) vibrar(400); } if (v.fase === 'fim') festa();
  }, [v.fase]);
  useEffect(() => {
    let gx = 0, gy = 0, gz = 0, n = 0;
    const f = (e: DeviceMotionEvent) => {
      const a = e.acceleration, b = e.accelerationIncludingGravity; let m: number;
      if (a && a.x !== null) m = Math.hypot(a.x!, a.y!, a.z!);
      // celular sem giroscópio: tira a gravidade na mão
      else if (b && b.x !== null) { const k = n++ ? .9 : 0; gx = gx * k + b.x! * (1 - k); gy = gy * k + b.y! * (1 - k); gz = gz * k + b.z! * (1 - k); m = Math.hypot(b.x! - gx, b.y! - gy, b.z! - gz); }
      else return;
      ss(true);
      const t = Date.now();
      if (fase.current === 'verde' && m > 2.6 && t - pico.current > 260) { pico.current = t; passos.current++; }
      if (fase.current === 'vermelho' && t - desde.current > 900) { forte.current = m > 1.7 ? forte.current + 1 : Math.max(0, forte.current - .5); if (forte.current >= 3) { forte.current = -999; pegar(); } }
    };
    addEventListener('devicemotion', f);
    const t = setInterval(() => { if (passos.current) { agir({ p: passos.current }); passos.current = 0; } }, 220);
    return () => { removeEventListener('devicemotion', f); clearInterval(t); };
  }, []);
  const pista = <div class="pista">{ids().map(i => <div key={i} class={v.caiu[i] ? 'caido' : ''}><i style={{ width: v.pos[i] + '%' }} /><span style={{ left: `calc(${v.pos[i]}% - ${v.pos[i] * .44}px)` }}><Av id={i} t={44} /></span></div>)}</div>;
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><Vencedor tot={v.tot} un="ponto" uns="pontos" /><Resultado /></Moldura>;
  if (v.fase === 'pronto') return <Moldura nome={N} r={v.r} n={v.n}><div class="centro"><img class="media" src={arte('j_batata')} alt="" /><h2 class="gr">Todos na linha de largada</h2><p>Celular na mão, na altura do peito. Verde: ande, mesmo que no lugar. Vermelho: vire estátua.</p></div>
    {v.vai[eu()] ? <Faltam feito={v.vai} txt="Se ajeitando:" /> : <Bt cl="larg" onClick={async () => { try { await (window as any).DeviceMotionEvent?.requestPermission?.(); } catch { /* sem sensor: anda tocando na tela */ } agir({ vai: 1 }); }}>Estou na linha</Bt>}</Moldura>;
  if (v.fase === 'conta') return <Moldura nome={N} r={v.r} n={v.n}><div class="centro"><h2 class="gg">Preparar…</h2><Conta /></div></Moldura>;
  if (v.fase === 'chegada') return <Moldura nome={N} r={v.r} n={v.n}>{v.venceu && <Confete />}<div class="centro">{v.venceu ? <><Av id={v.venceu} t={150} cl="pula" /><h2 class="gg">{v.venceu === eu() ? 'Você chegou!' : `${jog(v.venceu).nome} chegou!`}</h2></> : <h2 class="gg">Acabou o tempo</h2>}</div>{pista}</Moldura>;
  return <Moldura nome={N} r={v.r} n={v.n} cl={'semrel ' + (para ? 'pare2' : 'ande')}>
    <div class="sinal"><img key={v.fase} src={arte(para ? 'j_batata' : 'j_batatacostas')} alt="" /><h2 class="gg">{pego === eu() ? 'Te peguei!' : para ? 'Parado!' : 'Ande!'}</h2><p>{pego && pego !== eu() ? `${jog(pego).nome} mexeu e voltou para trás.` : pego ? 'Voltou um bom pedaço.' : para ? 'Nem pisca.' : 'Batatinha frita, um, dois, três…'}</p></div>
    {pista}
    {!sensor && <button class="passo" onPointerDown={() => { if (anda) { const t = Date.now(); if (t - pico.current > 200) { pico.current = t; passos.current++; } } else pegar(); }}>Toque para dar passos</button>}
  </Moldura>;
}
const Conta = () => { const r = useResta(); return <b class="num" key={Math.ceil(r ?? 0)}>{r === null ? '' : Math.min(3, Math.ceil(r))}</b>; };
