import { modulos } from '../data/modules.js'
import { resumo } from '../utils/progresso.js'
import BarraProgresso from '../components/BarraProgresso.jsx'
export default function Progresso({ progresso }) {
  const r = resumo(progresso.p.feitas)
  return (<><h1>Meu progresso</h1><p className="sub">Salvo apenas neste navegador.</p>
    <div className="card"><div className="big">{r.pct}%</div><BarraProgresso pct={r.pct} />{r.ok} de {r.total} aulas concluídas</div>
    <h2>Por módulo</h2>{modulos.map(m => { const n = r.stat(m); return <div key={m.id} style={{ margin: '10px 0' }}>{m.titulo} <span className="sub">({n}/{m.aulas.length})</span><BarraProgresso pct={Math.round(n / m.aulas.length * 100)} /></div> })}</>)
}
