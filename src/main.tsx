import { render } from 'preact';
import { useEffect } from 'preact/hooks';
import { musica } from './som';
import { useApp } from './cliente';
import { ficha } from './catalogo';
import { Inicio, Entrar } from './telas/inicio';
import { Sala } from './telas/sala';
import { VISTAS } from './telas/jogos';
import { Bt, Moldura, souDono } from './ui';
import { sairDaSala, agir, app, mudou, perfil } from './cliente';
import './estilo.css';

/** trilha de cada jogo; os outros usam a calma */
const TRILHA: Record<string, string> = { rolha: 'acao', relampago: 'acao', bomba: 'acao', cacada: 'acao', cidade: 'noite' };
function App() {
  const a = useApp(), jg = a.env?.jogo;
  const faixa = a.tela !== 'sala' || !a.env ? null : !jg || jg.v.fase === 'fim' ? 'sala' : jg.id === 'batata' ? null : TRILHA[jg.id] ?? 'jogo';
  useEffect(() => musica(faixa, !!a.dono), [faixa, !!a.dono]);
  let c;
  if (a.tela === 'entrar') c = <Entrar />;
  else if (a.tela !== 'sala') c = <Inicio />;
  else if (!a.env) c = <div class="tela inicio"><p class="indo">Entrando na sala…</p></div>;
  else if (!a.env.jogo) c = <Sala />;
  else {
    const j = a.env.jogo, f = ficha(j.id), V = VISTAS[j.id];
    c = <div class="mundo" style={{ '--fundo': f.cor }}>{j.v.fase === 'fora'
      ? <Moldura nome={f.nome}><div class="centro"><h2 class="gr">Partida em andamento</h2><p>Você entra na próxima. Enquanto isso, aproveite para pegar uma bebida.</p>{souDono() && <Bt onClick={() => agir({ $: 'sair' })}>Encerrar o jogo</Bt>}</div></Moldura>
      : <V key={j.n} v={j.v} />}</div>;
  }
  return <>{c}
    {a.aviso && <div class="aviso" role="status">{a.aviso}</div>}
    {a.tela === 'sala' && a.caiu && <div class="caiu" role="alert"><p><b>Conexão perdida</b>{a.viaQR ? 'Peça para o anfitrião gerar um QR novo e entre de novo. Seus pontos continuam lá.' : 'Voltando sozinho… deixe o app aberto.'}</p><Bt cl="liso" onClick={sairDaSala}>{a.viaQR ? 'Entrar de novo' : 'Sair'}</Bt></div>}
  </>;
}
// convite aberto com o app já rodando
addEventListener('hashchange', () => { if (app.tela === 'inicio' && /^#[A-Z]{4}$/i.test(location.hash) ) { if (perfil.nome) app.tela = 'entrar'; mudou(); } });
// botão voltar do Android (o APK pergunta antes de sair)
(window as any).melanVoltar = () => {
  const x = document.querySelector<HTMLElement>('.folha .x, .camera > header .x, .entrar .topo .nome, .vitrine .topo .nome');
  x?.click(); return !!x;
};
render(<App />, document.getElementById('app')!);
