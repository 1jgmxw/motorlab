import { useState, useEffect } from 'react'
import { Check } from 'lucide-react'
import { todasAulas } from '../data/modules.js'
import { conteudo } from '../data/conteudo.js'
function Quiz({ id, quiz, onNota }) {
  const [resp, setResp] = useState({})
  const acertos = quiz.filter((q, i) => resp[i] === q.c).length
  const fim = Object.keys(resp).length === quiz.length
  const escolher = (i, j) => { if (resp[i] !== undefined) return; const n = { ...resp, [i]: j }; setResp(n); if (Object.keys(n).length === quiz.length) onNota(id, quiz.filter((q, k) => n[k] === q.c).length) }
  return (<><h2>Verifique o que aprendeu</h2>
    {quiz.map((q, i) => (<div className="card" key={i} style={{ marginBottom: 10 }}><b>{i + 1}. {q.q}</b>
      {q.o.map((op, j) => <button key={j} className={'opt' + (resp[i] === undefined ? '' : j === q.c ? ' certo' : resp[i] === j ? ' errado' : '')} onClick={() => escolher(i, j)}>{op}</button>)}
      {resp[i] !== undefined && <p className="nota">{resp[i] === q.c ? 'Correto! ' : 'Não foi dessa vez. '}{q.e}</p>}</div>))}
    {fim && <p><b>Pontuação: {acertos}/{quiz.length}</b> <button className="btn alt" onClick={() => setResp({})}>Tentar novamente</button></p>}</>)
}
export default function Aula({ id, progresso }) {
  const i = todasAulas.findIndex(a => a.id === id), aula = todasAulas[i]
  // Registra a última aula e o tempo com a aula aberta (só em aulas com conteúdo, aba visível).
  useEffect(() => { if (!conteudo[id]) return; progresso.visitar(id); const t = setInterval(() => { if (document.visibilityState === 'visible') progresso.tempo(5) }, 5000); return () => clearInterval(t) }, [id])
  if (!aula) return <p>Aula não encontrada. <a href="#/trilhas">Voltar às trilhas</a></p>
  const c = conteudo[id], feita = progresso.p.feitas[id]
  const ant = todasAulas[i - 1], prox = todasAulas[i + 1]
  return (<article key={id}>
    <a href="#/trilhas" className="sub">← Trilhas</a>
    <h1>{aula.titulo}</h1><span className="pill">{aula.nivel} · ~{aula.min} min</span>
    {!c ? <p className="nota">Conteúdo desta aula em desenvolvimento. Será publicado em uma etapa futura.</p> : <>
      <h2>Objetivo</h2><p>{c.objetivo}</p><p>{c.intro}</p>
      {c.secoes.map(s => <section key={s.t}><h2>{s.t}</h2><p>{s.p}</p></section>)}
      <h2>Na prática</h2><p className="nota">{c.pratica}</p>
      <h2>Resumo</h2><ul>{c.resumo.map(r => <li key={r}>{r}</li>)}</ul>
      <Quiz key={id} id={id} quiz={c.quiz} onNota={progresso.nota} />
      {c.f && <><h2>Fontes de referência</h2><p className="sub" style={{ fontSize: '.9rem' }}>Texto escrito em português a partir destas fontes públicas. Consulte-as para o conteúdo original.</p><ul>{c.f.map(x => <li key={x.u}><a href={x.u} target="_blank" rel="noreferrer" style={{ color: 'var(--red)' }}>{x.n}</a></li>)}</ul></>}
      <p><button className="btn" onClick={() => progresso.alternar(id)}>{feita ? <><Check size={16} /> Concluída (desmarcar)</> : 'Marcar como concluída'}</button></p></>}
    <p style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
      {ant ? <a className="btn alt" href={'#/aula/' + ant.id}>← Anterior</a> : <span />}
      {prox && <a className="btn alt" href={'#/aula/' + prox.id}>Próxima →</a>}</p>
  </article>)
}
