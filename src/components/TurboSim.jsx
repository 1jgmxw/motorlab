import { useState } from 'react'
import Slider from './Slider.jsx'
import { Fluxo, FluxoDefs } from './Fluxo.jsx'
import Atalhos from './Atalhos.jsx'
import { fmt } from '../utils/formatar.js'

const PRESETS = [
  ['Marcha lenta', 1000, 15, 1.0],
  ['Turbo enchendo (Lag → Spool)', 2400, 85, 1.0],
  ['Plena carga (Boost alvo)', 4500, 100, 1.0],
  ['JDM · Evo / R34 (1,2 bar)', 5500, 100, 1.2],
  ['Alta rotação (Wastegate ativa)', 6500, 100, 1.0],
]

export default function TurboSim() {
  const [rpm, setRpm] = useState(4200)
  const [carga, setCarga] = useState(90)
  const [alvo, setAlvo] = useState(1.0)
  const [intercooler, setIntercooler] = useState(true)

  // Modelo didático simplificado do turbocompressor
  const fluxoEscape = (rpm / 7000) * (0.18 + 0.82 * (carga / 100))
  const boostBruto = Math.max(0, (fluxoEscape - 0.16) * 2.65)
  const boost = Math.min(alvo, boostBruto)
  const psi = boost * 14.504
  const wastegate = boostBruto > alvo ? Math.min(100, Math.round(((boostBruto - alvo) / 1.05) * 100)) : 0
  const turboRpm = Math.round(15 + boost * 72 + (rpm / 7000) * 32)
  const tempPre = Math.round(28 + boost * 76)
  const tempPos = intercooler ? Math.round(28 + (tempPre - 28) * 0.27) : tempPre
  const ganhoAr = Math.round(((1 + boost) * (301 / (273 + tempPos)) - 1) * 100)

  const estado =
    boost < 0.08
      ? ['Sem pressão positiva (fase aspirada / vácuo)', '#92969E', 'Com pouca carga ou giro baixo, há pouco fluxo de escape para embalar a turbina. Se você pisar fundo agora, sentirá o chamado turbo lag até os gases acelerarem o conjunto.']
      : wastegate > 5
      ? ['Pressão controlada pela Wastegate', '#E53935', `O compressor já atingiu a pressão-alvo de ${fmt(alvo, 1)} bar. A válvula wastegate abriu ${wastegate}% para desviar parte dos gases de escape, evitando excesso de pressão no motor.`]
      : ['Turbina embalando (Spool)', '#4aa3df', `Os gases quentes do escape giram a turbina a ~${turboRpm} mil RPM, empurrando ${fmt(boost, 2)} bar de ar extra para o motor.`]

  const durFluxo = Math.max(0.7, 3.2 - fluxoEscape * 2.2)
  const spinDur = Math.max(0.22, 2.2 - (turboRpm / 140) * 1.95)
  const corPosIC = intercooler ? '#6cc4ff' : boost > 0.4 ? '#ff8a3d' : '#6cc4ff'

  return (
    <section className="card sim" style={{ marginTop: 14 }}>
      <div className="cab">
        <div>
          <h2 style={{ marginTop: 0, marginBottom: 4 }}>Simulação B: Turbocompressor, Intercooler e Wastegate</h2>
          <p className="sub peq" style={{ margin: 0 }}>Veja como os gases de escape acionam o compressor e como o intercooler resfria o ar comprimido.</p>
        </div>
        <span className="pill blue-pill">Interativo em tempo real</span>
      </div>

      <div className="acoes" role="group" aria-label="Cenários de turbo" style={{ margin: '12px 0' }}>
        {PRESETS.map(([t, r, c, b]) => (
          <button
            key={t}
            className={'chip' + (rpm === r && carga === c && alvo === b ? ' on' : '')}
            onClick={() => { setRpm(r); setCarga(c); setAlvo(b) }}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="simgrid">
        <div>
          <svg className="esq" viewBox="0 0 540 310" role="img" aria-label="Esquema animado de turbocompressor com intercooler e wastegate">
            <defs>
              <FluxoDefs />
            </defs>

            {/* Rótulos das zonas */}
            <text x="16" y="22" fontSize="11" fill="#6cc4ff" fontWeight="600">Lado frio (Admissão)</text>
            <text x="524" y="22" fontSize="11" fill="#E53935" fontWeight="600" textAnchor="end">Lado quente (Escape)</text>

            {/* Filtro de ar -> Compressor */}
            <rect x="16" y="114" width="44" height="52" rx="6" fill="#1a2029" stroke="#6b727e" strokeWidth="1.8" />
            <text x="38" y="144" fontSize="10" fill="#cbd1dc" textAnchor="middle">Filtro</text>
            <Fluxo tipo="ar" d="M60 140 H126" n={3} dur={durFluxo} w={5} />

            {/* Carcaça do Compressor (esq) + Eixo + Carcaça da Turbina (dir) */}
            <rect x="172" y="133" width="196" height="14" rx="4" fill="#2b323f" stroke="#7c8594" />
            <line x1="176" y1="140" x2="364" y2="140" stroke="#e7eaee" strokeWidth="3" strokeDasharray="8 6" />
            <text x="270" y="126" fontSize="10" fill="#cbd1dc" textAnchor="middle">Eixo comum (~{turboRpm} mil RPM)</text>

            {/* Caracol Compressor */}
            <circle cx="152" cy="140" r="32" fill="#141a24" stroke="#4aa3df" strokeWidth="2.5" />
            <g style={{ transformOrigin: '152px 140px', animation: `gira ${spinDur.toFixed(2)}s linear infinite` }}>
              {[0, 60, 120, 180, 240, 300].map(a => (
                <line key={a} x1="152" y1="140" x2={152 + 22 * Math.cos((a * Math.PI) / 180)} y2={140 + 22 * Math.sin((a * Math.PI) / 180)} stroke="#8bd0ff" strokeWidth="2.4" strokeLinecap="round" />
              ))}
            </g>
            <circle cx="152" cy="140" r="6" fill="#e7eaee" />
            <text x="152" y="188" fontSize="10.5" fill="#8bd0ff" textAnchor="middle" fontWeight="600">Compressor</text>

            {/* Caracol Turbina */}
            <circle cx="388" cy="140" r="32" fill="#211416" stroke="#E53935" strokeWidth="2.5" />
            <g style={{ transformOrigin: '388px 140px', animation: `gira ${spinDur.toFixed(2)}s linear infinite` }}>
              {[0, 60, 120, 180, 240, 300].map(a => (
                <line key={a} x1="388" y1="140" x2={388 + 22 * Math.cos((a * Math.PI) / 180)} y2={140 + 22 * Math.sin((a * Math.PI) / 180)} stroke="#ff8a65" strokeWidth="2.4" strokeLinecap="round" />
              ))}
            </g>
            <circle cx="388" cy="140" r="6" fill="#e7eaee" />
            <text x="388" y="188" fontSize="10.5" fill="#ff8a86" textAnchor="middle" fontWeight="600">Turbina</text>

            {/* Compressor -> Intercooler (ar comprimido aquece) */}
            <path d="M152 108 V56 H218" fill="none" stroke={boost > 0.3 ? '#ff8a3d' : '#4aa3df'} strokeWidth="6" strokeOpacity=".28" strokeLinecap="round" />
            <Fluxo tipo={boost > 0.35 ? 'oleo' : 'ar'} d="M152 108 V56 H216" n={3} dur={durFluxo} w={4} />
            <text x="148" y="46" fontSize="9.5" fill={boost > 0.35 ? '#ffb74d' : '#8bd0ff'} textAnchor="middle">{tempPre} °C</text>

            {/* Intercooler */}
            <rect x="220" y="34" width="100" height="44" rx="6" fill={intercooler ? '#132231' : '#261b17'} stroke={intercooler ? '#4aa3df' : '#6b727e'} strokeWidth="2" opacity={intercooler ? 1 : 0.45} />
            {[232, 246, 260, 274, 288, 302].map(x => (
              <line key={x} x1={x} y1="40" x2={x} y2="72" stroke={intercooler ? '#3f7fb0' : '#4a505b'} strokeWidth="2" />
            ))}
            <text x="270" y="26" fontSize="10.5" fill={intercooler ? '#8bd0ff' : '#92969E'} textAnchor="middle" fontWeight="600">
              {intercooler ? 'Intercooler (ativo)' : 'Intercooler (desativado)'}
            </text>

            {/* Intercooler -> Motor */}
            <path d="M320 56 H430 V206 H338" fill="none" stroke={corPosIC} strokeWidth="6" strokeOpacity=".28" strokeLinecap="round" strokeLinejoin="round" />
            <Fluxo tipo={intercooler || boost <= 0.35 ? 'ar' : 'oleo'} d="M320 56 H430 V206 H342" n={5} dur={durFluxo} w={4} />
            <text x="436" y="136" fontSize="10" fill={corPosIC}>{tempPos} °C</text>

            {/* Bloco Motor esquemático */}
            <rect x="206" y="206" width="128" height="62" rx="8" fill="#1a1f28" stroke="#6b727e" strokeWidth="2" />
            {[226, 250, 274, 298].map((x, k) => (
              <g key={x}>
                <circle cx={x + 8} cy="233" r="9" fill="#0d1015" stroke="#92969E" />
                <text x={x + 8} y="236" fontSize="8" fill="#fff" textAnchor="middle">C{k + 1}</text>
              </g>
            ))}
            <text x="270" y="260" fontSize="9.5" fill="#92969E" textAnchor="middle">Motor (câmara de combustão)</text>

            {/* Motor -> Turbina (Gases quentes) */}
            <Fluxo tipo="fogo" d="M334 238 H466 V140 H424" n={5} dur={durFluxo} w={5} />

            {/* Saída de escape após a turbina */}
            <Fluxo tipo="gas" d="M388 108 V68 H522" n={4} dur={durFluxo * 1.1} w={4} />
            <text x="494" y="56" fontSize="10" fill="#b8bcc6" textAnchor="middle">Escapamento</text>

            {/* Wastegate (By-pass dos gases quando atinge pressão alvo) */}
            <path d="M466 140 V86 H420" fill="none" stroke={wastegate > 5 ? '#E53935' : '#3a414d'} strokeWidth="4" strokeDasharray={wastegate > 5 ? 'none' : '4 4'} />
            <circle cx="466" cy="108" r="10" fill={wastegate > 5 ? '#E53935' : '#1a1f28'} stroke="#e7eaee" strokeWidth="1.8" />
            <text x="480" y="106" fontSize="9.5" fill={wastegate > 5 ? '#ff8a86' : '#92969E'}>WG {wastegate}%</text>
            {wastegate > 5 && <Fluxo tipo="fogo" d="M466 138 V86 H422" n={2} dur={1.1} w={3.5} r={2.6} />}
          </svg>

          <div className="tele-grid">
            <div className="tele-box">
              <small>Pressão de Boost</small>
              <b className="num" style={{ color: boost > 0.08 ? 'var(--blue)' : 'var(--mut)' }}>
                {boost < 0.05 ? 'Vácuo' : `${fmt(boost, 2)} bar`}
              </b>
              <small className="num">{boost < 0.05 ? '—' : `${fmt(psi, 1)} PSI`}</small>
            </div>
            <div className="tele-box">
              <small>Temp. admissão</small>
              <b className="num" style={{ color: tempPos > 75 ? 'var(--amber)' : '#8bd0ff' }}>{tempPos} °C</b>
              <small className="num">Pré-IC: {tempPre} °C</small>
            </div>
            <div className="tele-box">
              <small>Ganho de massa de ar</small>
              <b className="num" style={{ color: ganhoAr > 10 ? 'var(--green)' : '#fff' }}>
                {ganhoAr >= 0 ? `+${ganhoAr}%` : `${ganhoAr}%`}
              </b>
              <small>vs motor aspirado</small>
            </div>
            <div className="tele-box">
              <small>Válvula Wastegate</small>
              <b className="num" style={{ color: wastegate > 5 ? 'var(--red)' : 'var(--mut)' }}>
                {wastegate > 5 ? `${wastegate}% aberta` : 'Fechada'}
              </b>
              <small>{wastegate > 5 ? 'Desviando gases' : '100% na turbina'}</small>
            </div>
          </div>
        </div>

        <div>
          <Slider rotulo="Rotação do motor" valor={rpm} min={1000} max={7000} passo={100} unidade=" RPM" onChange={setRpm} />
          <Slider rotulo="Acelerador (carga)" valor={carga} min={10} max={100} passo={5} unidade="%" onChange={setCarga} />
          <Slider rotulo="Pressão alvo da Wastegate" valor={alvo} min={0.4} max={1.8} passo={0.1} unidade=" bar" formatar={v => fmt(v, 1)} onChange={setAlvo} />

          <div style={{ margin: '10px 0 14px' }}>
            <label className="peq" style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={intercooler} onChange={e => setIntercooler(e.target.checked)} />
              <b>Intercooler ativo</b> (resfria o ar comprimido antes de entrar no motor)
            </label>
          </div>

          <div className="leitura" style={{ borderLeftColor: estado[1] }} aria-live="polite">
            <b style={{ color: estado[1], fontSize: '1.05rem' }}>{estado[0]}</b>
            <p style={{ margin: '6px 0 0' }}>{estado[2]}</p>
            {!intercooler && boost > 0.45 && (
              <p className="sub peq" style={{ color: '#ffb74d', margin: '8px 0 0' }}>
                Atenção: sem intercooler, o ar comprimido entra a {tempPre} °C — menos denso (oxigênio menor) e com maior risco de detonação (batida de pino).
              </p>
            )}
          </div>

          <p className="nota peq" style={{ marginTop: 12 }}>
            <b>Por que o intercooler importa?</b> Comprimir o ar aumenta sua temperatura (lei dos gases). O intercooler devolve calor para o ambiente, deixando o ar mais frio e denso — cabe mais oxigênio no mesmo volume do cilindro.
          </p>
        </div>
      </div>

      <Atalhos itens={[
        { aula: 'm4-a3' },
        { aula: 'm4-a4' },
        { to: '#/simuladores', rot: 'Simulador: Torque, potência e RPM' },
        { to: '#/anatomia', rot: 'Anatomia: vista de cima e escape' },
      ]} />
    </section>
  )
}
