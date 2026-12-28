import { useEffect, useRef, useState } from 'preact/hooks';
import { agir, app, useFx } from '../cliente';
import { falar, som, vibrar } from '../som';
import { arte, Av, Bt, Confete, contar, Escrever, eu, Faltam, festa, jog, Moldura, souDono, useResta } from '../ui';
import { Resultado } from './sala';

type P = { v: any };
const nm = (id: string) => id === eu() ? 'Você' : jog(id).nome;
const ids = (): string[] => app.env!.jogo!.v.ids;
const Quem = ({ l, on, toca, nota }: { l: string[]; on?: string; toca: (id: string) => void; nota?: (id: string) => any }) =>
  <div class={'grade' + (l.length > 6 ? ' tres' : '')}>{l.map(i => <button key={i} class={'voto' + (on === i ? ' on' : '')} aria-pressed={on === i} onClick={() => { som('toque'); toca(i); }}><Av id={i} t={72} />{nm(i)}{nota?.(i)}</button>)}</div>;
export const Vencedor = ({ tot, un, uns, txt }: { tot: Record<string, number>; un: string; uns: string; txt?: string }) => {
  const m = Math.max(...Object.values(tot)), g = Object.keys(tot).filter(i => tot[i] === m);
  return <div class="desfecho">{g.slice(0, 2).map(i => <Av key={i} id={i} t={92} cl="pula" />)}<div><h2 class="gr">{g.length > 1 ? 'Empate no topo' : g[0] === eu() ? 'Você venceu' : `${jog(g[0]).nome} venceu`}</h2><p>{txt ?? contar(m, un, uns)}</p></div></div>;
};

/* ---------- Bomba ---------- */
export function Bomba({ v }: P) {
  const N = 'Bomba', minha = v.com === eu(), passa = v.fase === 'passa';
  useEffect(() => { if (v.fase === 'boom') { som('explosao'); vibrar(minha ? 700 : 150); } if (v.fase === 'fim') festa(); }, [v.fase]);
  useEffect(() => { if (passa && minha) { som('certo'); vibrar(120); } }, [passa, minha]);
  // o tique vem só do celular que está com a bomba, como se ela estivesse ali
  useEffect(() => { if (!passa || !minha) return; const t = setInterval(() => som('pavio'), 460); return () => clearInterval(t); }, [passa, minha]);
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><Vencedor tot={Object.fromEntries(ids().map(i => [i, -v.boom[i]]))} un="" uns="" txt="Explodiu menos que todo mundo." /><Resultado /></Moldura>;
  const topo = <p class="pedido"><small>Fale um exemplo de</small>{v.cat}</p>;
  if (v.fase === 'boom') return <Moldura nome={N} r={v.r} n={v.n} cl="boom"><div class="centro"><Av id={v.com} t={150} cl="treme" /><h2 class="gg">Bum!</h2><p class="chama">{minha ? 'Explodiu na sua mão.' : `Explodiu na mão de ${jog(v.com).nome}.`}</p></div></Moldura>;
  if (v.fase === 'pronto') return <Moldura nome={N} r={v.r} n={v.n}>{topo}<div class="centro"><Av id={v.com} t={130} cl="pula" /><h2 class="gr">{minha ? 'Você começa' : `${jog(v.com).nome} começa`}</h2><p>Pense rápido.</p></div></Moldura>;
  const alvos = ids().filter(i => i !== eu() && jog(i).on), semVolta = alvos.length > 1 ? v.de : null;
  return <Moldura nome={N} r={v.r} n={v.n} cl={minha ? 'quente' : ''}>{topo}
    {minha ? <><img class="bombona" src={arte('j_bomba')} alt="A bomba está com você" /><p class="nota forte meio">Falou? Passe para alguém:</p><Quem l={alvos.filter(i => i !== semVolta)} toca={i => agir({ para: i, passo: v.passes })} /></>
      : <div class="centro"><div class="porta"><Av id={v.com} t={150} /><img src={arte('j_bomba')} alt="" /></div><h2 class="gr">{jog(v.com).nome} está com a bomba</h2><p>{v.de === eu() ? 'Ufa. Ela não pode voltar direto para você.' : 'Já vai pensando na sua resposta.'}</p></div>}
  </Moldura>;
}

/* ---------- Stop ---------- */
const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function Stop({ v }: P) {
  const N = 'Stop', [l, sl] = useState<string[]>(Array(6).fill('')), lr = useRef(l); lr.current = l;
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (v.fase === 'letra') { sl(Array(6).fill('')); som('suspense'); } if (v.fase === 'entrega') { som('gongo'); vibrar([90, 60, 90]); agir({ l: lr.current }); (document.activeElement as HTMLElement)?.blur?.(); } if (v.fase === 'fim') festa(); }, [v.fase, v.r]);
  // guarda o rascunho no anfitrião: se o celular cair, a resposta não se perde
  useEffect(() => { if (v.fase !== 'escreve' || !l.some(Boolean)) return; const t = setTimeout(() => agir({ l }), 900); return () => clearTimeout(t); }, [l]);
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><Vencedor tot={v.tot} un="ponto" uns="pontos" /><Resultado /></Moldura>;
  if (v.fase === 'letra') return <Moldura nome={N} r={v.r} n={v.n} cl="semrel"><div class="centro"><p class="chama">A letra é</p><b class="letrona">{v.letra}</b></div></Moldura>;
  if (v.fase === 'entrega') return <Moldura nome={N} r={v.r} n={v.n} cl="semrel"><div class="centro">{v.quem ? <><Av id={v.quem} t={140} cl="pula" /><h2 class="gg">Stop!</h2><p class="chama">{v.quem === eu() ? 'Você travou todo mundo.' : `${jog(v.quem).nome} travou todo mundo.`}</p></> : <h2 class="gg">Acabou o tempo</h2>}</div></Moldura>;
  const bom = (t: string) => { const x = semAcento(t).replace(/^(o|a|os|as|um|uma) (?=\S)/, ''); return x[0] === v.letra.toLowerCase() || semAcento(t)[0] === v.letra.toLowerCase(); };
  if (v.fase === 'escreve') {
    const ok = l.every(t => t.trim() && bom(t));
    return <Moldura nome={N} r={v.r} n={v.n}><form ref={form} class="stop" onSubmit={e => { e.preventDefault(); const c = [...form.current!.querySelectorAll('input')], i = c.indexOf(document.activeElement as any); (c.slice(i + 1).find(x => !x.value) ?? c.find(x => !x.value) ?? c[i])?.focus(); }}>
      <b class="letra">{v.letra}</b>
      {v.cats.map((c: string, i: number) => <label key={c}><span>{c}</span><input value={l[i]} maxLength={28} placeholder={v.letra + '…'} autocomplete="off" enterkeyhint="next" class={l[i].trim() && !bom(l[i]) ? 'ruim' : ''} onInput={e => { const x = (e.target as HTMLInputElement).value; sl(p => p.map((y, k) => k === i ? x : y)); }} /></label>)}
      <button type="submit" hidden /><Bt cl="larg pare" type="button" off={!ok} onClick={() => agir({ l, stop: 1 })}>Stop!</Bt></form></Moldura>;
  }
  return <Moldura nome={N} r={v.r} n={v.n}><p class="pedido"><small>Letra {v.letra}, {v.k + 1} de 6</small>{v.cats[v.k]}</p>
    <div class="grupos">{[...ids()].sort((a, b) => v.val[b] - v.val[a]).map(i => { const c = v.veto[i] ?? [], t = v.resp[i]; return <button key={i} disabled={!t || i === eu()} class={(v.val[i] ? '' : 'nulo ') + (c.includes(eu()) ? 'on' : '')} onClick={() => { som('toque'); agir({ veto: i, k: v.k }); }}><Av id={i} t={40} /><b>{t || 'nada'}<small>{nm(i)}{c.length ? `, ${contar(c.length, 'contestou', 'contestaram')}` : ''}</small></b><strong>{v.val[i]}</strong></button>; })}</div>
    <p class="nota">Não vale? Toque na resposta para contestar.</p>
    {v.ok[eu()] ? <Faltam feito={v.ok} /> : <Bt cl="larg" onClick={() => agir({ ok: 1, k: v.k })}>{v.k < 5 ? 'Próxima categoria' : 'Fechar rodada'}</Bt>}</Moldura>;
}

/* ---------- Lorota ---------- */
export function Lorota({ v }: P) {
  const N = 'Lorota', [erro, se] = useState(0);
  useFx(d => { if (d.t === 'verdade') { som('errado'); se(x => x + 1); } });
  useEffect(() => { if (v.fase === 'mente') se(0); if (v.fase === 'escolhe') som('carta'); if (v.fase === 'mostra') som(v.ops[v.meu]?.v ? 'certo' : 'errado'); if (v.fase === 'fim') festa(); }, [v.fase, v.r]);
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><Vencedor tot={v.ganhosTotais ?? app.env!.jogo!.v.noJogo} un="ponto" uns="pontos" /><Resultado /></Moldura>;
  const [a, b] = v.frase.split('___'), topo = <p class="pedido">{a}<u>{v.fase === 'mostra' ? v.certa : '\u2003\u2003\u2003'}</u>{b}</p>;
  if (v.fase === 'mente') return <Moldura nome={N} r={v.r} n={v.n}>{topo}<div class="centro"><img class="media" src={arte('j_lorota')} alt="" />{erro > 0 && !v.minha && <p class="erro">Opa, essa é a verdade! Guarde segredo e invente outra coisa.</p>}</div>
    {v.minha ? <><p class="meio">Sua mentira: <b>{v.minha}</b></p><Faltam feito={v.feito} txt="Mentindo:" /></> : <Escrever key={v.r + '-' + erro} dica="Invente uma mentira que cole" chave={v.r} enviar={t => agir({ txt: t })} />}</Moldura>;
  if (v.fase === 'escolhe') return <Moldura nome={N} r={v.r} n={v.n}>{topo}<p class="nota forte">Qual é a verdade?</p>
    <div class="grupos">{v.ops.map((o: any, k: number) => <button key={k} disabled={o.meu} class={v.meu === k ? 'top' : ''} onClick={() => { som('toque'); agir({ k }); }}><b>{o.t}{o.meu && <small>sua mentira</small>}</b></button>)}</div>
    <Faltam feito={v.feito} txt="Escolhendo:" /></Moldura>;
  const l = v.ops.map((o: any, k: number) => ({ ...o, quem: ids().filter(i => v.voto[i] === k) })).sort((x: any, y: any) => (x.v ? 1 : 0) - (y.v ? 1 : 0) || x.quem.length - y.quem.length);
  return <Moldura nome={N} r={v.r} n={v.n}>{topo}
    <div class="grupos revela">{l.map((o: any, k: number) => <div key={o.t} class={o.v ? 'verd' : ''} style={{ animationDelay: k * .35 + 's' }}><b>{o.t}<small>{o.v ? 'a verdade' : 'lorota de ' + o.de.map(nm).join(' e ')}</small></b><span class="fila">{o.quem.map((i: string) => <Av key={i} id={i} t={36} />)}</span></div>)}</div>
    <p class="nota">{v.porque}</p><p class="nota forte">{v.ganhos[eu()] ? `Você ganhou ${contar(v.ganhos[eu()], 'ponto', 'pontos')}.` : 'Você não pontuou nesta.'}</p>
    {v.ok[eu()] ? <Faltam feito={v.ok} /> : <Bt cl="larg" onClick={() => agir({ ok: 1 })}>{v.r < v.n - 1 ? 'Próximo fato' : 'Ver resultado'}</Bt>}</Moldura>;
}

/* ---------- Na Testa ---------- */
export function Testa({ v }: P) {
  const N = 'Na Testa', minha = v.vez === eu(), joga = v.fase === 'joga', [pisca, sp] = useState(''), r = useResta(), kR = useRef(v.k); kR.current = v.k;
  const marcar = (ok: boolean) => { agir({ ok, k: kR.current }); };
  const antes = useRef(0);
  useEffect(() => {
    const f = v.feitas ?? [];
    if (f.length > antes.current) { const ok = f.at(-1)[1]; som(ok ? 'certo' : 'errado'); vibrar(ok ? 80 : 30); sp(ok ? 'sim' : 'nao'); const t = setTimeout(() => sp(''), 420); antes.current = f.length; return () => clearTimeout(t); }
    antes.current = f.length;
  }, [v.feitas?.length]);
  useEffect(() => { if (v.fase === 'placar') { som('gongo'); vibrar(300); } if (v.fase === 'fim') festa(); if (v.fase === 'conta' && minha) som('suspense'); }, [v.fase]);
  // cos(beta)·cos(gamma) é o quanto a tela olha para o teto (+1) ou para o chão (-1), igual no Android e no iPhone
  useEffect(() => {
    if (!joga || !minha) return;
    let armado = false;
    const f = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      const z = Math.cos(e.beta * Math.PI / 180) * Math.cos(e.gamma * Math.PI / 180);
      if (Math.abs(z) < .38) armado = true;
      else if (armado && Math.abs(z) > .68) { armado = false; marcar(z < 0); }
    };
    addEventListener('deviceorientation', f);
    return () => removeEventListener('deviceorientation', f);
  }, [joga, minha]);
  const pronto = async () => { try { await (window as any).DeviceOrientationEvent?.requestPermission?.(); } catch { /* sem sensor: os amigos marcam */ } agir({ vai: 1 }); };
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><Vencedor tot={v.tot} un="palavra" uns="palavras" /><Resultado /></Moldura>;
  if (v.fase === 'prepara') return <Moldura nome={N} r={v.r} n={v.n}><div class="centro"><Av id={v.vez} t={150} cl="pula" /><h2 class="gr">{minha ? 'Sua vez' : `Vez de ${jog(v.vez).nome}`}</h2>
    <p>{minha ? 'Deite o celular na testa, com a tela virada para a turma. Acertou, incline para o chão. Pular, incline para o teto.' : v.mimica ? 'Vocês fazem mímica, sem falar nada.' : 'Vocês dão dicas, sem falar a palavra nem parte dela.'}</p></div>{minha ? <Bt cl="larg" onClick={pronto}>Estou pronto</Bt> : souDono() && <Bt cl="larg liso" onClick={() => agir({ $: 'pular' })}>Pular a vez</Bt>}</Moldura>;
  if (v.fase === 'placar') { const ac = v.feitas.filter((f: any) => f[1]).length; return <Moldura nome={N} r={v.r} n={v.n}><h2 class="gg">{contar(ac, 'acerto', 'acertos')}</h2><p class="chama">de {minha ? 'você' : jog(v.vez).nome}</p><ul class="palavras">{v.feitas.map(([t, ok]: any) => <li key={t} class={ok ? 'sim' : ''}>{t}</li>)}{!v.feitas.length && <li>Nenhuma palavra</li>}</ul>{minha || souDono() ? <Bt cl="larg" onClick={() => minha ? agir({ prox: 1 }) : agir({ $: 'pular' })}>Continuar</Bt> : null}</Moldura>; }
  const s = r === null ? 0 : Math.ceil(r);
  if (minha) return <div class={'testao ' + pisca}><div>{joga ? <><small>{s}</small><b style={{ fontSize: Math.min(20, 118 / Math.max(5, Math.max(...v.palavra.split(' ').map((x: string) => x.length)) * .62)) + 'vh' }}>{pisca ? (pisca === 'sim' ? 'Certo!' : 'Passou') : v.palavra}</b></> : <><small>Celular na testa</small><b style={{ fontSize: '24vh' }}>{Math.min(3, s)}</b></>}</div></div>;
  return <Moldura nome={N} r={v.r} n={v.n}><div class={'centro ' + pisca}>{joga ? <><p class="chama">{v.mimica ? 'Façam a mímica de' : 'Deem dicas de'}</p><h2 class="gg">{v.palavra}</h2><p>{jog(v.vez).nome} já fez {v.feitas.filter((f: any) => f[1]).length}</p></> : <><Av id={v.vez} t={140} /><h2 class="gr">{jog(v.vez).nome} está colocando na testa</h2></>}</div>{joga && <div class="dupbt"><Bt cl="liso" onClick={() => marcar(false)}>Pular</Bt><Bt onClick={() => marcar(true)}>Acertou</Bt></div>}</Moldura>;
}

/* ---------- Cidade Dorme ---------- */
const PAPEIS: Record<string, [string, string, string]> = {
  assassino: ['Assassino', 'Toda noite você escolhe quem não acorda.', 'Quem não vai acordar?'],
  anjo: ['Anjo', 'Toda noite você protege alguém. Pode ser você.', 'Quem você protege hoje?'],
  detetive: ['Detetive', 'Toda noite você descobre se alguém é o assassino.', 'Quem você investiga?'],
  cidadao: ['Cidadão', 'Observe, desconfie e convença os outros na votação.', 'De quem você desconfia?'],
};
export function Cidade({ v }: P) {
  const N = 'Cidade Dorme', [vira, sv] = useState(false), [viu, su] = useState(false), [sel, ss] = useState(''), [fri, sf] = useState(false);
  const p = PAPEIS[v.papel], vivos = ids().filter(i => !v.mortos[i]), mortos = ids().filter(i => v.mortos[i]);
  useFx(d => { if (d.t === 'frio') { som('frio'); vibrar(400); sf(true); setTimeout(() => sf(false), 4200); } });
  useEffect(() => { if (v.narra) falar(v.narra.t); }, [v.narra?.k]);
  useEffect(() => { ss(''); if (v.fase === 'noite') som('sino'); if (v.fase === 'manha') som('galo'); if (v.fase === 'voto') som('suspense'); if (v.fase === 'julga') { som('gongo'); if (v.preso === eu()) vibrar(500); } if (v.fase === 'fim') festa(); }, [v.fase, v.dia]);
  const lembrar = <button class="lembra" onPointerDown={() => sv(true)} onPointerUp={() => sv(false)} onPointerLeave={() => sv(false)} onPointerCancel={() => sv(false)} onContextMenu={e => e.preventDefault()}>{vira ? `Você é ${p[0].toLowerCase()}` : 'Segure para rever seu papel'}</button>;
  const voz = v.narra && <blockquote class="narra">{v.narra.t}</blockquote>;
  const frio = fri && <p class="erro meio">Um arrepio passou por você. Tem fantasma por perto.</p>;
  const selo = (i: string) => v.papeis[i] ? <small>{PAPEIS[v.papeis[i]][0]}</small> : null;
  if (v.fase === 'papel') return <Moldura nome={N}>
    <button class={'carta' + (vira ? ' virada' : '')} onPointerDown={() => { sv(true); su(true); som('carta'); }} onPointerUp={() => sv(false)} onPointerLeave={() => sv(false)} onPointerCancel={() => sv(false)} onContextMenu={e => e.preventDefault()}>
      <span class="frente"><img src={arte('j_cidade')} alt="" />Segure para ver seu papel<small>Esconda a tela dos outros</small></span><span class="verso"><small>Você é</small><b>{p[0]}</b><small>{p[1]}</small></span></button>
    {v.visto[eu()] ? <Faltam feito={v.visto} txt="Ainda olhando:" /> : <Bt cl="larg" off={!viu} onClick={() => agir({ visto: 1 })}>Já sei quem eu sou</Bt>}</Moldura>;
  if (v.fase === 'noite') {
    const l = vivos.filter(i => v.morto || (i !== eu() || v.papel === 'anjo') && i !== v.anjoAntes && !(v.papel === 'assassino' && v.papeis[i] === 'assassino'));
    return <Moldura nome={N} cl="escura">{voz}{frio}
      {v.escolhi !== undefined ? <div class="centro"><p class="chama">{v.morto ? `Você assombrou ${jog(v.escolhi).nome}.` : v.papel === 'detetive' ? `${jog(v.escolhi).nome} ${v.achados[v.escolhi] ? 'é o assassino' : 'não é o assassino'}.` : 'Escolha guardada. Faça cara de paisagem.'}</p></div>
        : <><p class="nota forte meio">{v.morto ? 'Você já saiu. Assombre alguém: o celular da pessoa vai tremer.' : p[2]}</p><Quem l={l} on={sel} toca={ss} nota={i => v.achados?.[i] !== undefined ? <small>{v.achados[i] ? 'assassino' : 'inocente'}</small> : null} />
          <Bt cl="larg claro" off={!sel} onClick={() => agir({ alvo: sel })}>{sel ? 'Confirmar' : 'Escolha alguém'}</Bt></>}
      <Faltam feito={v.feito} fora={mortos} txt="Acordados:" /></Moldura>;
  }
  if (v.fase === 'fim') return <Moldura nome={N}><Confete /><div class="desfecho"><div><h2 class="gr">{v.venceu === 'cidade' ? 'A cidade venceu' : 'O assassino venceu'}</h2></div></div><div class="papeis">{ids().map(i => <span key={i} class={v.papeis[i] === 'assassino' ? 'mau' : ''}><Av id={i} t={56} />{nm(i)}<small>{PAPEIS[v.papeis[i]][0]}</small></span>)}</div><Resultado /></Moldura>;
  if (v.fase === 'manha' || v.fase === 'julga') { const q = v.fase === 'manha' ? v.vitima : v.preso; return <Moldura nome={N}>
    <div class="centro">{q ? <Av id={q} t={150} cl="partiu" /> : <img class="media" src={arte('j_cidade')} alt="" />}{voz}{v.votos && <div class="papeis mini">{Object.entries(v.votos as Record<string, string>).map(([a, b]) => <span key={a}><Av id={a} t={30} /><small>{b === 'ninguem' ? 'ninguém' : jog(b).nome}</small></span>)}</div>}</div>
    {v.ok[eu()] ? <Faltam feito={v.ok} /> : <Bt cl="larg" onClick={() => agir({ ok: 1 })}>{v.fase === 'manha' ? 'Abrir o debate' : 'Continuar'}</Bt>}</Moldura>; }
  const placa = mortos.length > 0 && <div class="papeis mini">{mortos.map(i => <span key={i} class="morreu"><Av id={i} t={36} />{nm(i)}{selo(i)}</span>)}</div>;
  if (v.fase === 'debate') return <Moldura nome={N}><h2 class="gg">Quem foi?</h2><p class="chama">Conversem, acusem, blefem. Quando estiverem prontos, votem.</p><div class="papeis">{vivos.map(i => <span key={i}><Av id={i} t={64} />{nm(i)}{v.achados?.[i] !== undefined && <small>{v.achados[i] ? 'assassino' : 'inocente'}</small>}</span>)}</div>{placa}<div class="resto" />{lembrar}
    {v.morto ? <p class="nota forte meio">Você saiu do jogo. Nada de dar pista.</p> : v.querem[eu()] ? <Faltam feito={v.querem} fora={mortos} txt="Ainda conversando:" /> : <Bt cl="larg" onClick={() => agir({ votar: 1 })}>Quero votar</Bt>}</Moldura>;
  return <Moldura nome={N}><h2 class="gr">Quem sai da cidade?</h2>
    {v.morto ? <div class="centro"><p class="chama">Os vivos estão votando.</p></div> : <><Quem l={vivos.filter(i => i !== eu())} on={v.meuVoto} toca={i => agir({ voto: i })} /><Bt cl={'larg claro' + (v.meuVoto === 'ninguem' ? ' on' : '')} onClick={() => agir({ voto: 'ninguem' })}>Ninguém sai hoje</Bt></>}
    <Faltam feito={v.votou} fora={mortos} txt="Votando:" /></Moldura>;
}
