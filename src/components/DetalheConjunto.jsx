export default function DetalheConjunto({ c, onSel }) {
  if (!c) return null
  return (
    <div className="card">
      <div className="cab" style={{ marginBottom: 6 }}>
        <h2 style={{ margin: 0 }}>{c.nome}</h2>
        <span className="pill" style={{ borderColor: c.cor, color: c.cor }}>Sistema do cofre</span>
      </div>
      <p><b>O que faz:</b> {c.faz}</p>
      <p><b>Onde fica no cofre:</b> {c.onde}</p>
      <p><b>Como trabalha com o resto do carro:</b> {c.relacao}</p>
      <p className="nota"><b>Se falhar:</b> {c.falha}</p>
      <div className="acoes">
        {c.diag && <a className="btn" href={'#/diagnostico/' + c.diag}>Testar no diagnóstico</a>}
        {c.id === 'turbo' && <a className="btn alt" href="#/laboratorio/turbo">Simular turbo no laboratório</a>}
        {onSel && c.id === 'motor' && <button className="btn alt" onClick={() => onSel('admissao')}>Ver admissão →</button>}
      </div>
    </div>
  )
}
