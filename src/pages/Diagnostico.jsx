import { useState } from 'react'
import Dica from '../components/Dica.jsx'
import { cenarios, emBreve } from '../data/diagnostico.js'
function Cenario({ c }) {
  const [r, setR] = useState(null)
  return (<div className="card"><h2 style={{ marginTop: 0 }}>{c.titulo}</h2><p>{c.desc}</p>
    <b>Sintomas:</b><ul>{c.sintomas.map(s => <li key={s}>{s}</li>)}</ul><b>{c.pergunta}</b>
    {c.opcoes.map((o, j) => <button key={j} className={'opt' + (r === null ? '' : j === c.correta ? ' certo' : r === j ? ' errado' : '')} onClick={() => r === null && setR(j)}>{o}</button>)}
    {r !== null && <><p className="nota">{r === c.correta ? 'Correto! ' : 'Não é a melhor opção. '}{c.explicacao}</p>
      <b>Possíveis causas (sintomas parecidos podem ter causas diferentes):</b><ul>{c.causas.map(s => <li key={s}>{s}</li>)}</ul>
      <button className="btn alt" onClick={() => setR(null)}>Tentar novamente</button></>}</div>)
}
export default function Diagnostico({ cenario }) {
  const [n, setN] = useState(Math.max(0, cenarios.findIndex(c => c.id === cenario)))
  return (<><h1>Diagnóstico automotivo</h1><p className="sub">Aprenda a raciocinar sobre falhas. Diagnóstico real exige inspeção e procedimentos seguros.</p><Dica>Leia os sintomas, escolha a melhor primeira atitude e confira a explicação para entender o raciocínio.</Dica>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>{cenarios.map((c, i) => <button key={c.id} className={'btn' + (n === i ? '' : ' alt')} onClick={() => setN(i)}>{c.titulo}</button>)}</div>
    <Cenario key={n} c={cenarios[n]} />
    <p className="sub">Em desenvolvimento: {emBreve.join(' · ')}.</p></>)
}
