import { useState } from 'react'
import { Flame, ArrowRight, Wrench, Gauge, AlertTriangle, BookOpen } from 'lucide-react'
import { jdm, fontesJdm } from '../data/jdm.js'
import Dica from '../components/Dica.jsx'

export default function GaragemJDM() {
  const [selId, setSelId] = useState('r34')
  const item = jdm.find(x => x.id === selId) || jdm[0]

  return (
    <>
      <div className="cab">
        <div>
          <h1>Garagem JDM · Motores Lendários</h1>
          <p className="sub" style={{ margin: 0 }}>
            Entenda a engenharia por trás dos ícones japoneses — explicado de forma simples, conectado aos simuladores do MotorLab.
          </p>
        </div>
        <span className="pill red-pill"><Flame size={13} /> Cultura JDM</span>
      </div>

      <Dica>
        Escolha um carro abaixo para descobrir o segredo do motor dele e pular direto para o simulador correspondente (Rotativo do RX-7, Turbo do Evo/Eclipse ou Biturbo do Skyline R34).
      </Dica>

      {/* Cards de seleção rápida dos carros JDM */}
      <div className="jdm-grid">
        {jdm.map(c => (
          <button
            key={c.id}
            className={'jdm-card' + (c.id === item.id ? ' on' : '')}
            style={{ '--jdm-cor': c.cor }}
            onClick={() => setSelId(c.id)}
          >
            <div className="jdm-card-top">
              <span className="pill" style={{ borderColor: c.cor, color: c.cor }}>{c.motor}</span>
              <small className="num sub">{c.anos}</small>
            </div>
            <h3>{c.carro}</h3>
            <p>{c.resumo}</p>
          </button>
        ))}
      </div>

      {/* Ficha detalhada do carro selecionado */}
      <section className="card" style={{ borderTop: `3px solid ${item.cor}`, marginTop: 16 }}>
        <div className="cab" style={{ marginBottom: 10 }}>
          <div>
            <span className="pill" style={{ borderColor: item.cor, color: item.cor }}>{item.motor}</span>
            <h2 style={{ margin: '8px 0 2px', fontSize: '1.5rem' }}>{item.carro}</h2>
            <p className="sub peq" style={{ margin: 0 }}>{item.anos} · {item.resumo}</p>
          </div>
          <div className="acoes" style={{ marginTop: 0 }}>
            <a className="btn" href={item.lab}>
              {item.labRotulo} <ArrowRight size={15} />
            </a>
            <a className="btn alt" href={item.sim}>{item.simRotulo}</a>
          </div>
        </div>

        <div className="simgrid" style={{ marginTop: 14 }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Gauge size={17} style={{ color: item.cor }} /> Ficha técnica didática
            </h3>
            <div className="specs-list">
              {item.specs.map(([k, v]) => (
                <div key={k} className="spec-row">
                  <span>{k}</span>
                  <b className="num">{v}</b>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="leitura" style={{ marginTop: 0, borderLeftColor: item.cor }}>
              <b style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wrench size={15} style={{ color: item.cor }} /> Por que esse motor virou lenda?
              </b>
              <p style={{ margin: '6px 0 0' }}>{item.porque}</p>
            </div>

            <div className="leitura" style={{ marginTop: 0, borderLeftColor: 'var(--blue)' }}>
              <b style={{ color: '#8bd0ff' }}>O segredo da engenharia (em linguagem simples)</b>
              <p style={{ margin: '6px 0 0' }}>{item.conceito}</p>
            </div>

            <div className="nota" style={{ borderLeftColor: 'var(--amber)' }}>
              <b style={{ color: '#f5c366', display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertTriangle size={15} /> Ponto de atenção mecânica
              </b>
              <p style={{ margin: '4px 0 0' }}>{item.atencao}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 0 }}>
          <BookOpen size={17} style={{ color: 'var(--blue)' }} /> Base técnica e fontes reais
        </h3>
        <p className="sub peq" style={{ marginTop: 4 }}>
          Os dados dimensionais (diâmetro, curso, cilindrada e taxa de compressão) e os princípios de funcionamento seguem literatura técnica de engenharia e catálogos originais de fábrica:
        </p>
        <ul style={{ margin: '6px 0 0', paddingLeft: 18, color: 'var(--mut)', fontSize: '.9rem' }}>
          {fontesJdm.map(f => <li key={f} style={{ marginBottom: 4 }}>{f}</li>)}
        </ul>
      </section>
    </>
  )
}
