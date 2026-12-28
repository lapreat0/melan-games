import { render } from 'preact';
import { useApp } from './cliente';
import { ficha } from './catalogo';
import { Inicio, Entrar } from './telas/inicio';
import { Sala } from './telas/sala';
import { VISTAS } from './telas/jogos';
import { Bt, Moldura, souDono } from './ui';
import { sairDaSala, agir } from './cliente';
import './estilo.css';

function App() {
  const a = useApp();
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
render(<App />, document.getElementById('app')!);
