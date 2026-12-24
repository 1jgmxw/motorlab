import { componentes } from '../data/componentes.js'
import { eng } from '../data/engenharia.js'
import { cofre } from '../data/cofre.js'

const nomeDe = (id, tipo) =>
  tipo === 'cofre'
    ? cofre.find(c => c.id === id)?.nome || id
    : componentes.find(c => c.id === id)?.nome || id

const dicaDe = (id, tipo) =>
  tipo === 'cofre'
    ? cofre.find(c => c.id === id)?.faz || ''
    : eng[id]?.dica || ''

export default function Desafio({ des, tipo = 'peca', onAvancar, onReiniciar, onSair }) {
  const n = des.ordem.length
  if (des.i >= n) {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Resultado do desafio</h2>
        <p className="big num">{des.acertos}/{n}</p>
        <p>
          {des.acertos === n
            ? 'Perfeito! Você identificou todos os itens corretamente.'
            : des.acertos >= n / 2
            ? 'Bom resultado. Revise os itens que errou e tente de novo.'
            : 'Vale explorar mais o modelo e as descrições antes de tentar novamente.'}
        </p>
        <div className="acoes">
          <button className="btn" onClick={onReiniciar}>Jogar de novo</button>
          <button className="btn alt" onClick={onSair}>Sair do desafio</button>
        </div>
      </div>
    )
  }

  const id = des.ordem[des.i]
  const r = des.resp
  return (
    <div className="card">
      <div className="cab" style={{ marginBottom: 6 }}>
        <h3 style={{ margin: 0 }}>{tipo === 'cofre' ? 'Qual sistema do cofre faz isso?' : 'Qual é esta peça?'}</h3>
        <span className="pill blue-pill num">Pergunta {des.i + 1} de {n}</span>
      </div>
      <p>{dicaDe(id, tipo)}</p>
      {!r && <p className="sub">Clique diretamente no modelo para responder.</p>}
      {r && (
        <p className="nota">
          {r.ok
            ? `Correto! ${nomeDe(id, tipo)}.`
            : `Você escolheu ${nomeDe(r.id, tipo)}. A resposta era ${nomeDe(id, tipo)}.`}
        </p>
      )}
      <div className="acoes">
        {r && (
          <button className="btn" onClick={onAvancar}>
            {des.i + 1 >= n ? 'Ver resultado' : 'Próxima'}
          </button>
        )}
        <button className="btn alt" onClick={onSair}>Sair do desafio</button>
      </div>
    </div>
  )
}
