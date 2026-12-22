import { useState } from 'react'
import { componentes } from '../data/componentes.js'
import { todasAulas } from '../data/modules.js'
import { conteudo } from '../data/conteudo.js'

const abas = [
  ['geral', 'O que faz'],
  ['eng', 'Materiais'],
  ['falhas', 'Se falhar'],
]

export default function DetalhePeca({ c, e, onSel }) {
  const [aba, setAba] = useState('geral')
  const aula = todasAulas.find(a => a.id === e.aula)

  return (
    <div className="card">
      <div className="cab" style={{ marginBottom: 6 }}>
        <h2 style={{ margin: 0 }}>{c.nome}</h2>
        <span className="pill red-pill">Selecionada</span>
      </div>
      <p style={{ margin: '0 0 12px', color: '#dfe5ee', fontSize: '1.02rem' }}>{c.funcao}</p>

      <div className="abas" role="tablist">
        {abas.map(([k, t]) => (
          <button key={k} role="tab" aria-selected={aba === k} className={aba === k ? 'on' : ''} onClick={() => setAba(k)}>
            {t}
          </button>
        ))}
      </div>

      {aba === 'geral' && (
        <>
          <p><b>Como trabalha:</b> {c.como}</p>
          <p><b>Onde fica:</b> {c.local}</p>
          <p style={{ marginBottom: 6 }}><b>Trabalha junto com:</b></p>
          <div className="chips">
            {c.rel.map(n => {
              const o = componentes.find(x => x.nome === n)
              return o ? (
                <button key={n} className="chip" title={`Ir para ${n}`} onClick={() => onSel(o.id)}>{n}</button>
              ) : (
                <span key={n} className="chip off" title="Fora do diagrama">{n}</span>
              )
            })}
          </div>
          <p className="sub peq" style={{ marginTop: 8, marginBottom: 0 }}>Peças ligadas também aparecem destacadas em azul no modelo.</p>
        </>
      )}

      {aba === 'eng' && (
        <>
          <p><b>Materiais típicos:</b> {e.mat}</p>
          <p><b>Condições que enfrenta:</b> {e.cond}</p>
          <p><b>Folgas e tolerâncias:</b> {e.folga}</p>
          <p className="sub peq">Valores exatos variam conforme o projeto do motor.</p>
        </>
      )}

      {aba === 'falhas' && (
        <>
          <p className="nota"><b>Se falhar:</b> {c.defeito}</p>
          <p><b>Sintomas comuns:</b> {e.sint}</p>
          <div className="acoes">
            {aula && (conteudo[aula.id] ? (
              <a className="btn" href={'#/aula/' + aula.id}>Ver aula relacionada</a>
            ) : (
              <span className="pill">Aula em breve: {aula.titulo}</span>
            ))}
            {e.diag && <a className="btn alt" href={'#/diagnostico/' + e.diag}>Testar no diagnóstico</a>}
          </div>
        </>
      )}
    </div>
  )
}
