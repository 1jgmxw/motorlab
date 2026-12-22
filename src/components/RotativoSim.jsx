import { useState, useMemo } from 'react'
import Slider from './Slider.jsx'
import Atalhos from './Atalhos.jsx'
import { useAnimacao } from '../utils/useAnimacao.js'

const CX = 190
const CY = 165
const R = 84
const E = 14

// Gera o contorno da câmara epitrocoide do motor Wankel
function gerarEpitrocoide() {
  const pts = []
  for (let i = 0; i <= 180; i++) {
    const t = (i / 180) * Math.PI * 2
    const x = CX + R * Math.cos(t) + E * Math.cos(3 * t)
    const y = CY + R * Math.sin(t) + E * Math.sin(3 * t)
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return pts.join(' ') + ' Z'
}

export default function RotativoSim() {
  const [theta, setTheta] = useState(120) // 0° a 1080° (3 voltas do eixo = 1 volta do rotor)
  const [rodando, setRodando] = useState(true)
  const [vel, setVel] = useState(0.5)

  useAnimacao(rodando, vel * 1.4, d => setTheta(p => (p + d) % 1080))

  const housingPath = useMemo(() => gerarEpitrocoide(), [])

  const rad = (theta * Math.PI) / 180
  const rx = CX + E * Math.cos(rad)
  const ry = CY + E * Math.sin(rad)

  // 3 vértices do rotor (Apex Seals) garantidos sobre a epitrocoide
  const apexes = [0, 1, 2].map(k => {
    const a = rad / 3 + (k * Math.PI * 2) / 3
    return [rx + R * Math.cos(a), ry + R * Math.sin(a)]
  })

  // Contorno curvo (tipo Reuleaux) entre os 3 vértices
  const rotorPath = [0, 1, 2]
    .map(k => {
      const [x1, y1] = apexes[k]
      const [x2, y2] = apexes[(k + 1) % 3]
      const mx = (x1 + x2) / 2
      const my = (y1 + y2) / 2
      const dx = mx - rx
      const dy = my - ry
      const len = Math.hypot(dx, dy) || 1
      const cx = mx + (dx / len) * 20
      const cy = my + (dy / len) * 20
      return `${k === 0 ? `M${x1.toFixed(1)} ${y1.toFixed(1)}` : ''} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
    })
    .join(' ') + ' Z'

  // Brilho de ignição quando uma face passa pelas 2 velas no lado direito (+X)
  const sparkPhase = (theta % 360)
  const faisca = sparkPhase > 250 && sparkPhase < 310 ? Math.sin(((sparkPhase - 250) / 60) * Math.PI) : 0

  return (
    <section className="card sim" style={{ marginTop: 14 }}>
      <div className="cab">
        <div>
          <h2 style={{ marginTop: 0, marginBottom: 4 }}>Simulação C: Motor Rotativo Wankel (Mazda RX-7 · 13B)</h2>
          <p className="sub peq" style={{ margin: 0 }}>
            Sem pistões nem válvulas: o rotor triangular gira sempre no mesmo sentido enquanto o eixo excêntrico gira 3× mais rápido.
          </p>
        </div>
        <span className="pill red-pill">JDM · Mazda RX-7</span>
      </div>

      <div className="simgrid" style={{ marginTop: 12 }}>
        <div>
          <svg className="esq" viewBox="0 0 380 330" role="img" aria-label="Animação do motor rotativo Wankel com rotor triangular e câmara epitrocoide">
            {/* Bloco externo da câmara */}
            <path d={housingPath} fill="#161b24" stroke="#6b727e" strokeWidth="14" strokeLinejoin="round" />
            <path d={housingPath} fill="#12161d" stroke="#2c3442" strokeWidth="2" />

            {/* Zonas das 4 etapas ao redor da câmara */}
            <text x="54" y="64" fontSize="11" fill="#6cc4ff" fontWeight="600">1. Admissão</text>
            <path d="M56 105 H108" stroke="#4aa3df" strokeWidth="8" strokeOpacity=".45" strokeLinecap="round" />

            <text x="190" y="34" fontSize="11" fill="#d99a2b" textAnchor="middle" fontWeight="600">2. Compressão</text>

            <text x="310" y="122" fontSize="11" fill="#ff8a86" fontWeight="600">3. Combustão</text>
            {/* Duas velas de ignição (Trailing e Leading) como no 13B do RX-7 */}
            <rect x="292" y="142" width="24" height="7" rx="2" fill="#cfd5de" />
            <rect x="292" y="182" width="24" height="7" rx="2" fill="#cfd5de" />
            {faisca > 0 && (
              <g pointerEvents="none" opacity={faisca}>
                <circle cx="284" cy="146" r="12" fill="#8be4ff" opacity=".55" />
                <circle cx="284" cy="185" r="15" fill="#E53935" opacity=".75" />
                <ellipse cx="268" cy="166" rx="18" ry="32" fill="#ff8a3d" opacity=".42" />
              </g>
            )}

            <text x="48" y="274" fontSize="11" fill="#b8bcc6" fontWeight="600">4. Escape</text>
            <path d="M56 226 H108" stroke="#9aa3b2" strokeWidth="8" strokeOpacity=".45" strokeLinecap="round" />

            {/* Rotor triangular */}
            <path d={rotorPath} fill="#363e4b" stroke="#cfd5de" strokeWidth="2.5" />
            <circle cx={rx} cy={ry} r="22" fill="#181d26" stroke="#d99a2b" strokeWidth="2.5" />

            {/* Apex Seals nas 3 pontas do rotor */}
            {apexes.map(([ax, ay], idx) => (
              <circle key={idx} cx={ax} cy={ay} r="4.8" fill="#E53935" stroke="#fff" strokeWidth="1.2" />
            ))}

            {/* Eixo excêntrico central (gira 3x mais rápido que o rotor) */}
            <circle cx={CX} cy={CY} r="13" fill="#aeb6c2" stroke="#0d1015" strokeWidth="2" />
            <line
              x1={CX} y1={CY}
              x2={CX + 12 * Math.cos(rad)} y2={CY + 12 * Math.sin(rad)}
              stroke="#E53935" strokeWidth="3" strokeLinecap="round"
            />
          </svg>

          <div className="leg" style={{ justifyContent: 'center' }}>
            <span><i style={{ background: '#E53935' }} />Apex Seals (vedações das pontas)</span>
            <span><i style={{ background: '#d99a2b' }} />Engrenagem do rotor</span>
          </div>
        </div>

        <div>
          <Slider
            rotulo="Ângulo do eixo excêntrico (3 voltas = 1 volta do rotor)"
            valor={Math.round(theta)} min={0} max={1080} passo={10} unidade="°"
            onChange={v => { setRodando(false); setTheta(v) }}
          />

          <div className="acoes">
            <button className="btn" onClick={() => setRodando(!rodando)}>{rodando ? 'Pausar' : 'Iniciar'}</button>
            <button className="btn alt" onClick={() => { setRodando(false); setTheta(0) }}>Reiniciar</button>
          </div>

          <p className="sub peq" style={{ margin: '12px 0 6px' }}>Velocidade</p>
          <div className="seg" role="group" aria-label="Velocidade do motor rotativo">
            {[[0.25, '0,25x'], [0.5, '0,5x'], [1, '1x'], [2, '2x']].map(([v, t]) => (
              <button key={v} className={vel === v ? 'on' : ''} onClick={() => { setVel(v); setRodando(true) }}>{t}</button>
            ))}
          </div>

          <div className="leitura" style={{ marginTop: 14, borderLeftColor: '#ff7043' }}>
            <b>Por que o RX-7 sobe de giro tão rápido?</b>
            <p style={{ margin: '6px 0 0' }}>
              Em um motor comum, o pistão precisa parar completamente no PMS e no PMI a cada meia volta. No <b>13B rotativo</b>, o rotor gira sempre na mesma direção e cada uma de suas 3 faces faz uma etapa diferente ao mesmo tempo — por isso ele entrega <b>3 combustões por volta do rotor</b> (1 por volta do eixo)!
            </p>
          </div>

          <div className="tele-grid">
            <div className="tele-box">
              <small>Voltas do eixo</small>
              <b className="num">{(theta / 360).toFixed(1)}</b>
            </div>
            <div className="tele-box">
              <small>Volta do rotor</small>
              <b className="num">{Math.round((theta / 1080) * 100)}%</b>
            </div>
            <div className="tele-box">
              <small>Válvulas móveis</small>
              <b className="num" style={{ color: '#8be28f' }}>0 (janelas)</b>
            </div>
          </div>
        </div>
      </div>

      <Atalhos itens={[
        { to: '#/jdm', rot: 'Garagem JDM: ficha do Mazda RX-7 (13B-REW)' },
        { to: '#/simuladores/potencia', rot: 'Simulador: curva de alto giro do RX-7' },
        { to: '#/glossario', rot: 'Glossário: Apex Seals e Motor Rotativo' },
      ]} />
    </section>
  )
}
