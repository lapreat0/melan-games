import { useEffect, useRef, useState } from 'preact/hooks';
import { agir, app, avisar, sairDaSala, useApp } from '../cliente';
import { FICHAS, ficha, type Ficha } from '../catalogo';
import { criarConvite } from '../rede';
import { caixa, mudo, som, trocarCaixa, trocarMudo } from '../som';
import { compartilhar, podeCompartilhar, SITE } from './instalar';
import { arte, Av, Bt, contar, eu, Folha, jog, souDono } from '../ui';
import { Leitor, QR } from './qr';
import { montarCasais } from '../jogos/casal';

function Convidar({ fechar }: { fechar: () => void }) {
  const a = useApp();
  const [modo, sm] = useState<'codigo' | 'qr'>('codigo'), [conv, sc] = useState<Awaited<ReturnType<typeof criarConvite>> | null>(null), [lendo, sl] = useState(false), [erro, se] = useState(''), usado = useRef(false);
  const link = SITE + '#' + a.codigo;
  const novo = async () => {
    se(''); sl(false); sc(null); usado.current = false;
    try {
      // liberar a câmera faz o navegador revelar o endereço local de verdade, e a conexão sem internet fica bem mais confiável
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } }).catch(() => null);
      const c = await criarConvite(e => { usado.current = true; app.dono?.ligar(e); som('certo'); avisar('Entrou! Pode chamar o próximo.'); novo(); });
      s?.getTracks().forEach(t => t.stop());
      sc(c);
    } catch { se('Não consegui gerar o QR. Ligue o Wi-Fi e tente de novo.'); }
  };
  const ref = useRef(conv); ref.current = conv;
  useEffect(() => { if (modo === 'qr') novo(); return () => { if (!usado.current) ref.current?.pc.close(); }; }, [modo]);
  return <Folha titulo="Chamar a turma" fechar={fechar}>
    <div class="abas" role="tablist"><button role="tab" aria-selected={modo === 'codigo'} onClick={() => sm('codigo')}>Com internet</button><button role="tab" aria-selected={modo === 'qr'} onClick={() => sm('qr')}>Sem internet</button></div>
    {modo === 'codigo' ? <div class="par"><QR txt={link} /><p class="grande">{a.codigo}</p><p>Aponte a câmera do outro celular para o QR ou digite as 4 letras em "Entrar numa sala".</p>{!a.online && <p class="erro">O código está sem internet agora. Use a aba "Sem internet".</p>}
      {podeCompartilhar() && <Bt cl="larg liso" onClick={() => compartilhar(link)}>Mandar o link</Bt>}</div>
      : <div class="par">{erro ? <><p class="erro">{erro}</p><Bt onClick={novo}>Tentar de novo</Bt></> : !conv ? <p class="indo">Preparando…</p> : lendo ? <><h3>2. Leia o QR que apareceu no celular dele</h3><Leitor achou={async t => { if (t.startsWith('MG|R|')) { try { await conv.resposta(t); som('certo'); sl(false); avisar('Conectando…'); setTimeout(() => { if (!usado.current && ref.current === conv) { se('Não conectou. Confira se os dois estão no mesmo Wi-Fi ou hotspot. Se continuar, troque quem é o anfitrião.'); conv.pc.close(); } }, 12000); } catch { se('Esse QR já venceu. Gere outro.'); } } }} /><Bt cl="liso" onClick={() => sl(false)}>Voltar ao meu QR</Bt></>
        : <><h3>1. O convidado lê este QR</h3><QR txt={conv.qr} /><p class="nota">Ele entra em "Entrar numa sala", "Com QR Code". Um convidado por vez.</p><Bt cl="larg" onClick={() => sl(true)}>Ele já leu, agora leio o dele</Bt></>}</div>}
  </Folha>;
}
function Placar({ fechar }: { fechar: () => void }) {
  const js = [...app.env!.sala.js].sort((x, y) => y.pts - x.pts);
  const cs = montarCasais(js.filter(j => j.par)).map(c => ({ c, p: c.reduce((n, i) => n + jog(i).pts, 0) })).sort((x, y) => y.p - x.p);
  return <Folha titulo="Placar da noite" fechar={fechar}>
    <ol class="rank">{js.map((j, i) => <li key={j.id}><b>{i + 1}</b><Av id={j.id} t={44} /><span>{j.nome}</span><strong>{j.pts}</strong></li>)}</ol>
    {cs.length > 1 && <><h3>Entre os casais</h3><ol class="rank">{cs.map((x, i) => <li key={x.c[0]}><b>{i + 1}</b><Av id={x.c[0]} t={40} /><Av id={x.c[1]} t={40} cl="junto" /><span>{jog(x.c[0]).nome} e {jog(x.c[1]).nome}</span><strong>{x.p}</strong></li>)}</ol></>}
    <p class="nota">Nos jogos de pontos, o 1º lugar leva 5, o 2º leva 3, o 3º leva 2 e o 4º leva 1.</p>
    {souDono() && js.some(j => j.pts) && <Bt cl="larg liso" onClick={() => { if (confirm('Zerar os pontos de todo mundo?')) agir({ $: 'zerar' }); }}>Zerar pontos</Bt>}
  </Folha>;
}
function Pessoa({ id, fechar }: { id: string; fechar: () => void }) {
  const s = app.env!.sala, j = jog(id), meu = id === eu();
  return <Folha titulo={meu ? 'Quem é o seu par?' : j.nome} fechar={fechar}>
    {meu ? <><div class="pares">{s.js.filter(x => x.id !== id).map(x => <button key={x.id} class={j.par === x.id ? 'on' : ''} onClick={() => { som('toque'); agir({ $: 'par', id: j.par === x.id ? null : x.id }); fechar(); }}><Av id={x.id} t={72} />{x.nome}</button>)}</div>
      {s.js.length < 2 && <p>Quando seu par entrar na sala, ele aparece aqui.</p>}<p class="nota">Vale para o placar dos casais, o Casal Alinhado e a Guerra em Casa.</p></>
      : <>{jog(eu()).par !== id && <Bt cl="larg" onClick={() => { agir({ $: 'par', id }); fechar(); }}>{j.nome} é meu par</Bt>}{souDono() && <Bt cl="larg liso" onClick={() => { agir({ $: 'tirar', id }); fechar(); }}>Tirar da sala</Bt>}</>}
  </Folha>;
}
function Capa({ f, abrir, n }: { f: Ficha; abrir: () => void; n: number }) {
  return <button class={'capa' + (f.id === 'rolha' ? ' larga' : '')} style={{ background: f.cor }} onClick={() => { som('toque'); abrir(); }}>
    <img src={arte(f.arte)} alt="" draggable={false} /><strong>{f.nome}</strong><small>{n < f.min ? `Precisa de ${f.min}` : f.tempo}</small>
  </button>;
}
function Vitrine({ f, voltar }: { f: Ficha; voltar: () => void }) {
  const n = app.env!.sala.js.filter(j => j.on).length, [op, so] = useState<Record<string, any>>(() => Object.fromEntries((f.op ?? []).map(o => [o.k, o.k === 'min' ? 3 : o.l[0][0]])));
  return <div class="tela vitrine" style={{ '--fundo': f.cor }}>
    <header class="topo"><button class="nome" onClick={voltar}><i>‹</i>Jogos</button><span class="rod">{f.tempo}</span></header>
    <img class="arte" src={arte(f.arte)} alt="" />
    <h2 class="gr">{f.nome}</h2><p class="chama">{f.chama}</p>
    <ul>{f.regras.map(r => <li key={r}>{r}</li>)}</ul>
    {souDono() ? <footer>{f.op?.map(o => <div key={o.k} class="abas">{o.l.map(([v, t]) => <button key={t} aria-pressed={op[o.k] === v} aria-selected={op[o.k] === v} onClick={() => { som('toque'); so({ ...op, [o.k]: v }); }}>{t}</button>)}</div>)}
      <Bt cl="larg" off={n < f.min} onClick={() => { ops[f.id] = op; agir({ $: 'comecar', id: f.id, op }); }}>{n < f.min ? `Precisa de ${f.min} pessoas` : 'Começar'}</Bt></footer>
      : <footer><p class="nota">{jog(app.env!.sala.anfitriao).nome} começa quando todo mundo estiver pronto.</p></footer>}
  </div>;
}
export function Sala() {
  const s = app.env!.sala, [ab, sa] = useState(''), [ler, sl] = useState<string | null>(null), dono = souDono();
  const v = s.vitrine ?? ler;
  if (v) return <Vitrine key={v} f={ficha(v)} voltar={() => { if (dono) agir({ $: 'vitrine', id: null }); else if (s.vitrine) avisar('O anfitrião está mostrando este jogo.'); sl(null); }} />;
  const on = s.js.filter(j => j.on).length;
  const vistos = new Set<string>(), grupos = s.js.flatMap(j => { if (vistos.has(j.id)) return []; vistos.add(j.id); if (j.par && s.js.some(x => x.id === j.par)) { vistos.add(j.par); return [[j.id, j.par]]; } return [[j.id]]; });
  return <div class="tela sala">
    <header class="topo"><button class="nome" onClick={() => sa('menu')}>Melan Games<i>≡</i></button><button class="pts" onClick={() => sa('placar')}>Placar</button></header>
    <section class="gente">
      {grupos.map(g => <div key={g[0]} class={g.length > 1 ? 'dupla' : ''}>{g.map(id => { const j = jog(id); return <button key={id} class={'pes' + (j.on ? '' : ' off')} onClick={() => sa('p:' + id)}><Av id={id} t={58} /><span>{id === eu() ? 'Você' : j.nome}</span></button>; })}</div>)}
      {dono && s.js.length < 12 && <button class="pes mais" onClick={() => sa('conv')}><b>+</b><span>Chamar</span></button>}
    </section>
    {dono && on < 2 ? <button class="chamada" onClick={() => sa('conv')}><span>Código da sala</span><b>{app.codigo}</b><small>Toque para mostrar o QR Code</small></button>
      : s.js.length > 1 && !jog(eu()).par && <button class="faixa" onClick={() => sa('p:' + eu())}>Diga quem é o seu par</button>}
    <h2 class="tit">{dono ? 'Escolha o jogo' : `${jog(s.anfitriao).nome} escolhe o jogo`}</h2>
    <section class="estante">{FICHAS.map(f => <Capa key={f.id} f={f} n={on} abrir={() => dono ? agir({ $: 'vitrine', id: f.id }) : sl(f.id)} />)}</section>
    {ab === 'conv' && <Convidar fechar={() => sa('')} />}
    {ab === 'placar' && <Placar fechar={() => sa('')} />}
    {ab.startsWith('p:') && <Pessoa id={ab.slice(2)} fechar={() => sa('')} />}
    {ab === 'menu' && <Folha titulo="Melan Games" fechar={() => sa('')}>{dono && <Bt cl="larg" onClick={() => sa('conv')}>Chamar a turma</Bt>}<Bt cl="larg claro" onClick={() => { trocarMudo(); sa(''); }}>{mudo ? 'Ligar o som' : 'Desligar o som'}</Bt>{!mudo && <><Bt cl="larg claro" onClick={() => { trocarCaixa(); sa(''); }}>{caixa() ? 'Tirar a música daqui' : 'Tocar a música neste celular'}</Bt><p class="nota">A música e o narrador saem só do celular de quem criou a sala, para não embolar. Deixe ele perto da turma, ou numa caixinha de som.</p></>}<Bt cl="larg liso" onClick={() => { if (!dono || confirm('Fechar a sala derruba todo mundo. Fechar mesmo assim?')) sairDaSala(); }}>{dono ? 'Fechar a sala' : 'Sair da sala'}</Bt></Folha>}
  </div>;
}
export function Resultado() {
  const e = app.env!, j = e.jogo!, f = ficha(j.id), pts: Record<string, number> = j.v.pts ?? {};
  const l = [...(j.v.ids as string[])].sort((a, b) => (pts[b] ?? 0) - (pts[a] ?? 0)), max = pts[l[0]] ?? 0;
  return <section class="resultado">
    <ol class="rank">{l.map(id => <li key={id} class={max > 0 && pts[id] === max ? 'top' : ''}><Av id={id} t={44} /><span>{id === eu() ? 'Você' : jog(id).nome}</span><strong>+{pts[id] ?? 0}</strong><small>{j.v.noJogo ? contar(j.v.noJogo[id] ?? 0, 'ponto', 'pontos') + ' no jogo' : contar(jog(id).pts, 'ponto', 'pontos') + ' na noite'}</small></li>)}</ol>
    {souDono() ? <div class="dupbt"><Bt onClick={() => agir({ $: 'comecar', id: j.id, op: ops[j.id] })}>Jogar de novo</Bt><Bt cl="liso" onClick={() => agir({ $: 'sair' })}>Outro jogo</Bt></div>
      : <p class="nota">{jog(e.sala.anfitriao).nome} escolhe o próximo. {f.nome} acabou.</p>}
  </section>;
}
/** opções da última partida, para o "Jogar de novo" */
const ops: Record<string, any> = {};
