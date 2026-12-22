import { useState } from 'react'
export default function Config({ progresso }) {
  const [c, setC] = useState(false)
  return (<><h1>Configurações</h1><div className="card"><h2 style={{ marginTop: 0 }}>Progresso</h2>
    <p className="sub">Seu progresso fica salvo apenas neste navegador.</p>
    {!c ? <button className="btn alt" onClick={() => setC(true)}>Apagar progresso</button> :
      <><p>Tem certeza? Isso apaga aulas concluídas e pontuações.</p><button className="btn" onClick={() => { progresso.limpar(); setC(false) }}>Sim, apagar</button>{' '}<button className="btn alt" onClick={() => setC(false)}>Cancelar</button></>}</div>
    <p className="sub">MotorLab v0.2 — conteúdo educacional simplificado.</p></>)
}
