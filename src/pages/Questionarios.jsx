import { todasAulas } from '../data/modules.js'
import { conteudo } from '../data/conteudo.js'
export default function Questionarios({ progresso }) {
  const lista = todasAulas.filter(a => conteudo[a.id])
  return (<><h1>Questionários</h1><p className="sub">Questionários das aulas já publicadas. Os de cada módulo virão em etapas futuras.</p>
    <div className="grid" style={{ gridTemplateColumns: '1fr' }}>{lista.map(a => { const n = progresso.p.notas[a.id], t = conteudo[a.id].quiz.length
      return <a key={a.id} className="card" href={'#/aula/' + a.id}><b>{a.titulo}</b><div className="sub">{n === undefined ? 'Ainda não respondido' : `Última pontuação: ${n}/${t}`}</div></a> })}</div></>)
}
