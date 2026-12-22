import { componentes } from '../data/componentes.js'
import { eng } from '../data/engenharia.js'
const nome = id => componentes.find(c => c.id === id).nome
export default function Desafio({ des, onAvancar, onReiniciar, onSair }) {
  const n = des.ordem.length
  if (des.i >= n) return (<div className="card"><h2 style={{ marginTop: 0 }}>Resultado</h2><p className="big num">{des.acertos}/{n}</p>
    <p>{des.acertos === n ? 'Perfeito! Você identificou todas as peças.' : des.acertos >= n / 2 ? 'Bom resultado. Revise as peças que errou e tente de novo.' : 'Vale rever o diagrama e as descrições. Tente novamente.'}</p>
    <div className="acoes"><button className="btn" onClick={onReiniciar}>Jogar de novo</button><button className="btn alt" onClick={onSair}>Sair do desafio</button></div></div>)
  const id = des.ordem[des.i], r = des.resp
  return (<div className="card"><span className="pill num">Pergunta {des.i + 1} de {n}</span><h3>Qual é esta peça?</h3><p>{eng[id].dica}</p>
    {!r && <p className="sub">Clique na peça no diagrama.</p>}
    {r && <p className="nota">{r.ok ? `Correto: ${nome(id)}.` : `Você escolheu ${nome(r.id)}. A resposta era ${nome(id)}.`}</p>}
    <div className="acoes">{r && <button className="btn" onClick={onAvancar}>{des.i + 1 >= n ? 'Ver resultado' : 'Próxima'}</button>}<button className="btn alt" onClick={onSair}>Sair do desafio</button></div></div>)
}
