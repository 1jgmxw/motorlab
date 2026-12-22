import { useState } from 'react'
import { glossario } from '../data/glossario.js'
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export default function Glossario() {
  const [q, setQ] = useState('')
  const lista = glossario.filter(g => norm(g.termo + ' ' + g.def).includes(norm(q)))
  return (<><h1>Glossário</h1><label className="sub" htmlFor="busca">Pesquisar termo</label>
    <input id="busca" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Ex.: torque" />
    <div className="grid" style={{ gridTemplateColumns: '1fr' }}>
      {lista.map(g => <div className="card" key={g.termo}><b>{g.termo}</b> <span className="pill">{g.modulo}</span><p style={{ margin: '4px 0' }}>{g.def}</p><p className="sub" style={{ margin: 0 }}>{g.mais}</p><small className="sub">Relacionados: {g.rel.join(', ')}</small></div>)}
      {!lista.length && <p className="sub">Nenhum termo encontrado.</p>}
    </div></>)
}
