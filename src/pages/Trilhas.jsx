import { Check, Circle } from 'lucide-react'
import { modulos } from '../data/modules.js'
import { conteudo } from '../data/conteudo.js'
import { resumo } from '../utils/progresso.js'
import BarraProgresso from '../components/BarraProgresso.jsx'
export default function Trilhas({ progresso }) {
  const { stat } = resumo(progresso.p.feitas)
  return (<><h1>Trilhas de aprendizagem</h1><p className="sub">Oito módulos, do básico ao avançado. Aulas marcadas "em breve" serão escritas em etapas futuras.</p>
    <div className="grid" style={{ gridTemplateColumns: '1fr' }}>
      {modulos.map((m, i) => { const pct = Math.round(stat(m) / m.aulas.length * 100); return (
        <section className="card" key={m.id}>
          <h3 style={{ margin: 0 }}>Módulo {i + 1} — {m.titulo} <span className="pill">{m.nivel}</span></h3>
          <p className="sub" style={{ margin: '4px 0' }}>{m.desc}</p><BarraProgresso pct={pct} />
          {m.aulas.map(a => <a key={a.id} className="les" href={'#/aula/' + a.id}><span className="ok" aria-hidden>{progresso.p.feitas[a.id] ? <Check size={15} /> : <Circle size={15} />}</span>{a.titulo}<span className="pill" style={{ marginLeft: 'auto' }}>{conteudo[a.id] ? a.min + ' min' : 'em breve'}</span></a>)}
        </section>) })}
    </div></>)
}
