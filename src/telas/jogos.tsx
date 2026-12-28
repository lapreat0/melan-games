import { useEffect, useRef, useState } from 'preact/hooks';
import { agir, app } from '../cliente';
import { som, vibrar } from '../som';
import { arte, Av, Bt, Confete, contar, Escrever, eu, Faltam, festa, jog, Moldura, useNoPrazo } from '../ui';
import { Desenho, Prancheta, type Traco } from './desenho';
import { Resultado } from './sala';
import { Relampago } from './relampago';
import { Rolha } from './rolha';
import { Bomba, Cidade, Lorota, Stop, Testa } from './novos';
import { Batata, Cacada } from './corre';

type P = { v: any };
const nm = (id: string) => id === eu() ? 'Você' : jog(id).nome;

/* ---------- Impostor ---------- */
function Impostor({ v }: P) {
  const [vira, sv] = useState(false), [viu, su] = useState(false);
  const N = 'Impostor', vez = v.ordem[v.vez % v.ordem.length], minhaVez = vez === eu();
  useEffect(() => { if (v.fase === 'dicas' && minhaVez) { som('certo'); vibrar(80); } }, [v.vez, v.fase]);
  useEffect(() => { if (v.fase === 'fim') festa(); }, [v.fase]);
  const lembrete = <button class="lembra" onPointerDown={() => sv(true)} onPointerUp={() => sv(false)} onPointerLeave={() => sv(false)} onContextMenu={e => e.preventDefault()}>{vira ? (v.souImp ? 'Você é o impostor' : v.palavra) : 'Segure para rever a carta'}</button>;
  if (v.fase === 'carta') return <Moldura nome={N}>
    <button class={'carta' + (vira ? ' virada' : '') + (v.souImp ? ' imp' : '')} onPointerDown={() => { sv(true); su(true); som('vira'); }} onPointerUp={() => sv(false)} onPointerLeave={() => sv(false)} onContextMenu={e => e.preventDefault()}>
      <span class="frente"><img src={arte('j_impostor')} alt="" />Segure para ver<small>Esconda a tela dos outros</small></span>
      <span class="verso">{v.souImp ? <><small>{v.cat}</small><b>Você é o impostor</b><small>Finja que sabe a palavra</small></> : <><small>{v.cat}</small><b>{v.palavra}</b><small>{v.cego ? 'Alguém tem outra palavra. Pode ser você' : 'Não entregue de bandeja'}</small></>}</span>
    </button>
    {v.visto[eu()] ? <Faltam feito={v.visto} txt="Falta ver a carta:" /> : <Bt cl="larg" off={!viu} onClick={() => agir({ visto: 1 })}>Já vi minha carta</Bt>}
  </Moldura>;
  if (v.fase === 'dicas') return <Moldura nome={N} r={Math.floor(v.vez / v.ordem.length)} n={2}>
    <div class="centro"><Av key={v.vez} id={vez} t={168} cl="pula" /><h2 class="gr">{minhaVez ? 'Sua vez' : `Vez de ${jog(vez).nome}`}</h2><p>{minhaVez ? 'Diga em voz alta uma palavra ligada à secreta.' : 'Escute a dica com desconfiança.'}</p>{minhaVez && <Bt cl="larg" onClick={() => agir({ falei: 1 })}>Já falei</Bt>}</div>
    <div class="fila ordem">{v.ordem.map((i: string) => <span key={i} class={i === vez ? 'ok' : ''}><Av id={i} t={40} /></span>)}</div>{lembrete}
  </Moldura>;
  if (v.fase === 'debate') return <Moldura nome={N}>
    <div class="centro"><h2 class="gg">Quem está fingindo?</h2><p>Discutam. Quem deu dica vaga demais? Quem copiou o colega?</p></div>
    {v.querem[eu()] ? <Faltam feito={v.querem} txt="Ainda debatendo:" /> : <Bt cl="larg" onClick={() => agir({ votar: 1 })}>Quero votar</Bt>}{lembrete}
  </Moldura>;
  if (v.fase === 'voto') return <Moldura nome={N}>
    <h2 class="gr">Quem é o impostor?</h2>
    <div class="grade">{v.ordem.filter((i: string) => i !== eu()).map((i: string) => <button key={i} class={'voto' + (v.meuVoto === i ? ' on' : '')} onClick={() => { som('toque'); agir({ voto: i }); }}><Av id={i} t={84} />{jog(i).nome}</button>)}</div>
    <Faltam feito={Object.fromEntries(v.votou.map((i: string) => [i, 1]))} txt="Falta votar:" />
  </Moldura>;
  if (v.fase === 'chute') return <Moldura nome={N}>
    {v.itens ? <><h2 class="gr">Pegaram você. Qual era a palavra?</h2><p>Acertando, você ainda vence.</p><div class="opcoes">{v.itens.map((i: string) => <Bt key={i} cl="claro" onClick={() => agir({ chute: i })}>{i}</Bt>)}</div></>
      : <div class="centro"><Av id={v.acusado} t={168} cl="treme" /><h2 class="gr">{jog(v.acusado).nome} era o impostor</h2><p>Última chance: está tentando adivinhar a palavra.</p></div>}
  </Moldura>;
  return <Moldura nome={N}>{v.venceu === 'grupo' ? <Confete /> : null}
    <div class="desfecho"><Av id={v.imp} t={120} cl="pula" /><div><h2 class="gr">{v.venceu === 'grupo' ? `${jog(v.imp).nome} foi pego` : v.acusado === v.imp ? `${jog(v.imp).nome} se salvou no chute` : `${jog(v.imp).nome} enganou todo mundo`}</h2><p>A palavra era <b>{v.certa}</b>{v.cego ? <>, e a do impostor era <b>{v.outra}</b></> : null}.{v.chute && v.chute !== v.certa ? ` Chutou "${v.chute}".` : ''}</p></div></div><Resultado />
  </Moldura>;
}

/* ---------- Rabisco ---------- */
function Rabisco({ v }: P) {
  const N = 'Rabisco sem Fio', d = useRef<Traco[]>([]), [foi, sf] = useState(-1);
  const mandar = () => { if (foi === v.passo) return; sf(v.passo); agir({ des: d.current }); };
  useEffect(() => { d.current = []; }, [v.passo]);
  useNoPrazo(() => { if (v.fase === 'desenha') mandar(); }, 2600, v.passo + v.fase);
  useEffect(() => { if (v.fase === 'album') som('vira'); if (v.fase === 'fim') festa(); }, [v.fase, v.em]);
  if (v.fase === 'desenha' || v.fase === 'adivinha') {
    if (v.feito[eu()]) return <Moldura nome={N} r={v.passo} n={v.total}><div class="centro"><img class="media" src={arte('j_rabisco')} alt="" /><h2 class="gr">Enviado</h2><p>Que os deuses da arte tenham piedade.</p></div><Faltam feito={v.feito} /></Moldura>;
    if (v.fase === 'desenha') return <Moldura nome={N} r={v.passo} n={v.total}><p class="pedido"><small>Desenhe</small>{v.frase}</p><Prancheta key={v.passo} aoMudar={x => { d.current = x; }} /><Bt cl="larg" onClick={mandar}>Pronto</Bt></Moldura>;
    return <Moldura nome={N} r={v.passo} n={v.total}><Desenho d={v.des} /><p class="pedido"><small>O que é isso?</small></p><Escrever key={v.passo} dica="Escreva o que você vê" max={60} chave={v.passo} enviar={t => agir({ txt: t })} /></Moldura>;
  }
  if (v.fase === 'album') {
    const dono = v.dono === eu(), it = v.item, ult = v.i === v.qtd;
    return <Moldura nome={N} r={v.c} n={v.n}>
      <p class="pedido"><small>{dono ? 'Seu álbum' : `Álbum de ${jog(v.dono).nome}`}. A frase era</small>{v.frase}</p>
      {!it ? <div class="centro"><Av id={v.dono} t={150} cl="pula" /><p>Vamos ver no que deu.</p></div>
        : it.des ? <><Desenho key={v.em} d={it.des} anima /><div class="autor"><Av id={it.q} t={44} /><span>{nm(it.q)}</span><button class={'curtir' + (v.curtiu.includes(eu()) ? ' on' : '')} disabled={it.q === eu()} aria-label="Curtir" onClick={() => { som('certo'); agir({ curte: 1 }); }}><svg viewBox="0 0 24 22"><path d="M12 21C4 14.500 1 11 1 6.800A5.800 5.800 0 0 1 12 4.200 5.800 5.800 0 0 1 23 6.800C23 11 20 14.500 12 21Z" /></svg>{v.curtiu.length}</button></div></>
          : <div class="centro palpite" key={v.em}><Av id={it.q} t={110} cl="pula" /><p>{nm(it.q)} achou que era</p><h2 class="gg">{it.txt}</h2></div>}
      {dono ? <>{ult && <div class="abas"><button aria-selected={v.salvou === true} onClick={() => agir({ salvou: true })}>A frase sobreviveu</button><button aria-selected={v.salvou === false} onClick={() => agir({ salvou: false })}>Virou outra coisa</button></div>}<Bt cl="larg" onClick={() => agir({ vira: 1, em: v.em })}>{!ult ? 'Virar a página' : v.c < v.n - 1 ? 'Próximo álbum' : 'Ver resultado'}</Bt></> : <p class="nota">{jog(v.dono).nome} vira as páginas.</p>}
    </Moldura>;
  }
  return <Moldura nome={N}><Confete /><h2 class="gr">Exposição encerrada</h2><Resultado /></Moldura>;
}

/* ---------- Sintonia ---------- */
const FAIXAS: [number, string][] = [[25, '#ff9a5c'], [17, '#ffd23d'], [10, '#c9ec4b'], [4, '#3fbf6a']];
const ang = (x: number) => Math.PI * (1 - x / 100), px = (x: number, r: number) => `${150 + r * Math.cos(ang(x))} ${150 - r * Math.sin(ang(x))}`;
const setor = (a: number, b: number, r: number) => `M150 150L${px(a, r)}A${r} ${r} 0 0 1 ${px(b, r)}Z`;
function Radio({ x, mudar, alvo, outros }: { x?: number; mudar?: (n: number) => void; alvo?: number; outros?: Record<string, number> }) {
  const s = useRef<SVGSVGElement>(null), ult = useRef(-1);
  const mv = (e: PointerEvent) => { if (!mudar || !e.buttons && e.pointerType === 'mouse') return; const r = s.current!.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * (150 / 172); let g = Math.atan2(Math.max(0, cy - e.clientY), e.clientX - cx); const n = Math.round(Math.max(0, Math.min(100, (1 - g / Math.PI) * 100))); if (n !== ult.current) { if (Math.floor(n / 5) !== Math.floor(ult.current / 5)) som('tique'); ult.current = n; mudar(n); } };
  return <svg ref={s} class="radio" viewBox="0 0 300 172" onPointerDown={e => { (e.currentTarget as any).setPointerCapture(e.pointerId); mv(e); }} onPointerMove={mv}>
    <path d={setor(0, 100, 146)} fill="#15211d" /><path d={setor(0, 100, 138)} fill="#fff3dc" />
    {alvo !== undefined && <g class="alvo">{FAIXAS.map(([d, c]) => <path key={d} d={setor(Math.max(0, alvo - d), Math.min(100, alvo + d), 138)} fill={c} />)}</g>}
    {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${px(i * 5, 138)}L${px(i * 5, i % 5 ? 131 : 125)}`} stroke="#15211d" stroke-width="2" />)}
    {outros && Object.entries(outros).map(([id, n]) => <g key={id}><path d={`M150 150L${px(n, 104)}`} stroke="#15211d" stroke-width="3" stroke-linecap="round" /><image href={arte('av_' + ['melancia', 'abacaxi', 'uva', 'morango', 'coco', 'limao', 'laranja', 'abacate'][jog(id).avatar % 8])} width="30" height="30" x={150 + 112 * Math.cos(ang(n)) - 15} y={150 - 112 * Math.sin(ang(n)) - 15} /></g>)}
    {x !== undefined && <path d={`M150 150L${px(x, 126)}`} stroke="#ff4b57" stroke-width="7" stroke-linecap="round" />}
    <circle cx="150" cy="150" r="19" fill="#15211d" /><circle cx="150" cy="150" r="10" fill="#ff4b57" />
  </svg>;
}
function Sintonia({ v }: P) {
  const N = 'Sintonia', [x, sx] = useState(50), sou = v.med === eu();
  useEffect(() => { sx(50); }, [v.r]);
  useEffect(() => { if (v.fase === 'mostra') som((v.ganhos[eu()] ?? 0) >= 2 ? 'certo' : 'vira'); if (v.fase === 'fim') festa(); }, [v.fase, v.r]);
  useNoPrazo(() => { if (v.fase === 'chute' && !sou && v.meu === undefined) agir({ chute: x }); }, 900, v.r + v.fase);
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><h2 class="gr">Fim da transmissão</h2><Resultado /></Moldura>;
  const ext = <div class="ext"><span>{v.esp[0]}</span><span>{v.esp[1]}</span></div>;
  return <Moldura nome={N} r={v.r} n={v.n}>
    {v.fase === 'dica' ? sou ? <><h2 class="gr">Só você vê o alvo</h2><Radio alvo={v.alvo} />{ext}<p>Escreva algo que fique bem no verde entre os dois lados.</p><Escrever key={v.r} dica="Sua dica" chave={v.r} enviar={t => agir({ dica: t })} /></>
      : <><div class="centro"><Av key={v.r} id={v.med} t={150} cl="pula" /><h2 class="gr">{jog(v.med).nome} está pensando na dica</h2></div><Radio />{ext}</>
      : <><p class="pedido"><small>A dica de {sou ? 'você' : jog(v.med).nome}</small>{v.dica}</p>
        <Radio x={v.fase === 'chute' && !sou ? v.meu ?? x : undefined} mudar={v.fase === 'chute' && !sou && v.meu === undefined ? sx : undefined} alvo={v.alvo} outros={v.chutes} />{ext}
        {v.fase === 'chute' ? sou || v.meu !== undefined ? <Faltam feito={v.feito} fora={[v.med]} txt="Girando o ponteiro:" /> : <><p>Arraste o ponteiro.</p><Bt cl="larg" onClick={() => agir({ chute: x })}>Travar aqui</Bt></>
          : <><div class="fila ganhos">{Object.entries(v.ganhos).map(([i, g]) => <span key={i} class="ok"><Av id={i} t={44} /><b>+{g as number}</b></span>)}</div>{v.ok[eu()] ? <Faltam feito={v.ok} /> : <Bt cl="larg" onClick={() => agir({ ok: 1 })}>Próxima</Bt>}</>}</>}
  </Moldura>;
}

/* ---------- De 1 a 100 ---------- */
function Cem({ v }: P) {
  const N = 'De 1 a 100', [peg, sp] = useState<{ id: string; dy: number; y0: number; i0: number } | null>(null), H = 66;
  useEffect(() => { if (v.fase === 'revela' && v.viu) { const l = v.lista, i = v.viu - 1, ruim = i > 0 && v.nums[l[i]] < v.nums[l[i - 1]]; som(ruim ? 'errado' : 'certo'); } if (v.fase === 'fim') festa(); }, [v.viu, v.fase]);
  const T = v.tema && <div class="tema"><b>{v.tema[0]}</b><div class="ext"><span>1: {v.tema[1]}</span><span>100: {v.tema[2]}</span></div></div>;
  if (v.fase === 'fim') { const t = v.hist.reduce((n: number, h: any) => n + h.g, 0); return <Moldura nome={N}>{t > 3 && <Confete />}<h2 class="gr">{t >= 6 ? 'Mesa telepata. Perfeito!' : t > 3 ? 'Boa, vocês se entendem' : t > 0 ? 'Deu para o gasto' : 'Cada um num planeta'}</h2><p>{v.hist.map((h: any, i: number) => `Rodada ${i + 1}: ${h.e === 0 ? 'ordem perfeita' : contar(h.e, 'erro', 'erros')}`).join('. ')}.</p><Resultado /></Moldura>; }
  if (v.fase === 'dica') return <Moldura nome={N} r={v.r} n={v.n}>{T}<div class="centro"><small>Seu número secreto</small><b class="num">{v.num}</b></div>{v.minha ? <><p>Sua dica: <b>{v.minha}</b></p><Faltam feito={v.feito} txt="Escrevendo:" /></> : <Escrever key={v.r} dica="Sua dica, sem falar o número" chave={v.r} enviar={t => agir({ dica: t })} />}</Moldura>;
  const rev = v.fase === 'revela', l: string[] = v.lista;
  const alvo = peg ? Math.max(0, Math.min(l.length - 1, peg.i0 + Math.round(peg.dy / H))) : -1;
  return <Moldura nome={N} r={v.r} n={v.n}>{T}
    <p class="nota forte">{rev ? 'Abrindo do menor para o maior…' : `Conversem e arrastem. O seu é ${v.num}.`}</p>
    <ol class="ordenar" style={{ height: l.length * H + 'px' }}>{l.map((id, i) => {
      let y = i * H; const seg = peg?.id === id;
      if (seg) y = peg!.i0 * H + peg!.dy; else if (peg) { const j = l.filter(z => z !== peg.id).indexOf(id); y = (j >= alvo ? j + 1 : j) * H; }
      const ab = v.nums[id] !== undefined, ruim = ab && i > 0 && v.nums[id] < v.nums[l[i - 1]];
      return <li key={id} class={(seg ? 'seg ' : '') + (ab ? ruim ? 'ruim' : 'bom' : '')} style={{ transform: `translateY(${y}px)` }}
        onPointerDown={e => { if (rev) return; (e.currentTarget as any).setPointerCapture(e.pointerId); sp({ id, dy: 0, y0: e.clientY, i0: i }); som('toque'); }}
        onPointerMove={e => { if (seg) sp({ ...peg!, dy: e.clientY - peg!.y0 }); }}
        onPointerUp={() => { if (seg) { if (alvo !== peg!.i0) agir({ mv: id, para: alvo }); sp(null); } }} onPointerCancel={() => sp(null)}>
        <Av id={id} t={42} /><span>{v.dicas[id]}<small>{nm(id)}</small></span><b>{ab ? v.nums[id] : rev ? '?' : '≡'}</b></li>;
    })}</ol>
    {!rev && (v.pronto[eu()] ? <><Faltam feito={v.pronto} txt="Ainda mexendo:" /><Bt cl="liso" onClick={() => agir({ pronto: false })}>Espera, quero mudar</Bt></> : <Bt cl="larg" onClick={() => agir({ pronto: true })}>Para mim está certo</Bt>)}
  </Moldura>;
}

/* ---------- Manada ---------- */
function Manada({ v }: P) {
  const N = 'Manada', [sel, ss] = useState(-1);
  useEffect(() => { ss(-1); if (v.fase === 'mostra') som(v.certos.includes(eu()) ? 'certo' : 'errado'); if (v.fase === 'fim') festa(); }, [v.fase, v.r]);
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><div class="desfecho">{v.ovelha && <Av id={v.ovelha} t={96} />}<div><h2 class="gr">{v.ovelha ? `${nm(v.ovelha)} ficou com a ovelha negra` : 'Ninguém ficou com a ovelha negra'}</h2>{v.ovelha && <p>Menos 2 pontos.</p>}</div></div><Resultado /></Moldura>;
  const topo = <p class="pedido">{v.perg}</p>;
  if (v.fase === 'escreve') return <Moldura nome={N} r={v.r} n={v.n}>{topo}<div class="centro"><img class="media" src={arte('j_manada')} alt="" />{v.ovelha === eu() && <p><b>A ovelha negra está com você.</b> Fuja dela.</p>}</div>{v.minha ? <><p>Você respondeu <b>{v.minha}</b></p><Faltam feito={v.feito} txt="Escrevendo:" /></> : <Escrever key={v.r} dica="O que a maioria diria?" chave={v.r} enviar={t => agir({ txt: t })} />}</Moldura>;
  return <Moldura nome={N} r={v.r} n={v.n}>{topo}
    <div class="grupos">{v.grupos.map((g: any, i: number) => <button key={g.t} class={(g.ids.some((x: string) => v.certos.includes(x)) ? 'top ' : '') + (sel === i ? 'on' : '')} onClick={() => { if (sel === -1) ss(i); else if (sel === i) ss(-1); else { agir({ de: sel, para: i, qtd: v.grupos.length }); ss(-1); } }}><b>{g.t}</b><span class="fila">{g.ids.map((x: string) => <Av key={x} id={x} t={38} />)}</span></button>)}{!v.grupos.length && <p>Ninguém respondeu a tempo.</p>}</div>
    <p class="nota forte">{sel >= 0 ? 'Toque na outra resposta que é igual a essa.' : v.isolado ? `${nm(v.isolado)} ${v.isolado === eu() ? 'ficou sozinho e pega' : 'ficou só e pega'} a ovelha negra.` : v.certos.length ? '1 ponto para o maior grupo.' : 'Empate no topo: ninguém pontua.'}</p>
    <p class="nota">Duas respostas querem dizer o mesmo? Toque em uma e depois na outra para juntar.</p>
    {v.ok[eu()] ? <Faltam feito={v.ok} /> : <Bt cl="larg" onClick={() => agir({ ok: 1 })}>{v.r < v.n - 1 ? 'Próxima pergunta' : 'Ver resultado'}</Bt>}
  </Moldura>;
}

/* ---------- Casal ---------- */
function Casal({ v }: P) {
  const N = 'Casal Alinhado', meu: string[] | undefined = v.casais?.find((c: string[]) => c.includes(eu())), k = meu ? v.casais.indexOf(meu) : -1, par = meu?.find(i => i !== eu());
  useEffect(() => { if (v.fase === 'mostra' && k >= 0) som(v.bateu[k] ? 'certo' : 'errado'); if (v.fase === 'fim') festa(); }, [v.fase, v.r]);
  if (v.fase === 'fim') { const m = Math.max(...v.tot); const g = v.casais.filter((_: any, i: number) => v.tot[i] === m); return <Moldura nome={N}><Confete /><div class="desfecho">{g[0].map((i: string) => <Av key={i} id={i} t={92} />)}<div><h2 class="gr">{g.length > 1 ? 'Empate entre os alinhados' : `${jog(g[0][0]).nome} e ${jog(g[0][1]).nome}`}</h2><p>{m} de {v.n} respostas iguais.</p></div></div><Resultado /></Moldura>; }
  const alvo = v.p.op && meu ? meu[v.p.lado] : null, txt = (c: string[] | undefined) => v.p.t.replace('{x}', c && v.p.op ? c[v.p.lado] === eu() ? 'você' : jog(c[v.p.lado]).nome : 'seu par');
  const rot = (r: any) => r === undefined ? 'não respondeu' : v.p.op ? v.p.op[r] : jog(r).nome;
  const T = txt(meu), perg = <p class="pedido">{alvo && <small>{alvo === eu() ? 'Responda a verdade' : `Adivinhe o que ${jog(alvo).nome} vai dizer`}</small>}{T[0].toUpperCase() + T.slice(1)}</p>;
  if (v.fase === 'responde') return <Moldura nome={N} r={v.r} n={v.n}>{perg}
    {!meu ? <div class="centro"><p>Você está sem par nesta partida. Fique de juiz.</p></div> : v.p.op ? <div class="opcoes">{v.p.op.map((o: string, i: number) => <Bt key={o} cl={'claro' + (v.minha === i ? ' on' : '')} onClick={() => agir({ r: i })}>{o}</Bt>)}</div>
      : <div class="dois">{[eu(), par!].map(i => <button key={i} class={v.minha === i ? 'on' : ''} onClick={() => { som('toque'); agir({ r: i }); }}><Av id={i} t={128} />{i === eu() ? 'Eu' : jog(i).nome}</button>)}</div>}
    <Faltam feito={v.feito} fora={app.env!.jogo!.v.ids.filter((i: string) => !v.casais.some((c: string[]) => c.includes(i)))} />
  </Moldura>;
  return <Moldura nome={N} r={v.r} n={v.n}>{perg}
    <div class="casais">{v.casais.map((c: string[], i: number) => <div key={i} class={v.bateu[i] ? 'bom' : 'ruim'}>{c.map(j => <span key={j}><Av id={j} t={54} /><b>{rot(v.resp[j])}</b></span>)}<strong>{v.tot[i]}</strong></div>)}</div>
    {v.ok[eu()] || !meu ? <Faltam feito={v.ok} fora={app.env!.jogo!.v.ids.filter((i: string) => !v.casais.some((c: string[]) => c.includes(i)))} /> : <Bt cl="larg" onClick={() => agir({ ok: 1 })}>{v.r < v.n - 1 ? 'Próxima' : 'Ver resultado'}</Bt>}
  </Moldura>;
}
export const VISTAS: Record<string, (p: P) => any> = { impostor: Impostor, rabisco: Rabisco, sintonia: Sintonia, cem: Cem, manada: Manada, casal: Casal, relampago: Relampago, rolha: Rolha, bomba: Bomba, stop: Stop, lorota: Lorota, testa: Testa, cidade: Cidade, cacada: Cacada, batata: Batata };
