import { useState } from 'react'
export default function Config({ progresso }) {
  const [c, setC] = useState(false)
  return (
    <>
      <h1>Configurações</h1>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Progresso e dados locais</h2>
        <p className="sub">Seu progresso, tempo de estudo e notas nos questionários ficam salvos apenas neste navegador.</p>
        {!c ? (
          <button className="btn alt" onClick={() => setC(true)}>Apagar progresso</button>
        ) : (
          <>
            <p>Tem certeza? Isso apaga aulas concluídas e pontuações.</p>
            <button className="btn" onClick={() => { progresso.limpar(); setC(false) }}>Sim, apagar</button>{' '}
            <button className="btn alt" onClick={() => setC(false)}>Cancelar</button>
          </>
        )}
      </div>
      <p className="sub peq">MotorLab v1.0 — Cofre 3D completo, Motor 3D DOHC, Laboratório Otto/Diesel/Turbo e Simuladores interativos.</p>
    </>
  )
}
