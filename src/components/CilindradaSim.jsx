import { useState } from 'react'
import Slider from './Slider.jsx'
import Atalhos from './Atalhos.jsx'
import { fmt } from '../utils/formatar.js'

const PRESETS = [
  ['1.0 (3 cil.)', 71, 84, 3, 40],
  ['1.6 (4 cil.)', 79, 81, 4, 40],
  ['2.0 Quadrado (4 cil.)', 86, 86, 4, 48],
  ['JDM · Lancer Evo / Eclipse (4G63T)', 85, 88, 4, 56],
  ['JDM · Skyline R33/R34 (RB26)', 86, 74, 6, 49],
  ['V8 Superquadrado', 93, 73, 8, 52],
]

export default function CilindradaSim() {
  const [bore, setBore] = useState(82)
  const [stroke, setStroke] = useState(85)
  const [cil, setCil] = useState(4)
  const [vc, setVc] = useState(42)

  // Cilindrada unitária: pi * (D/2)^2 * Curso (em cm³, dividindo mm³ por 1000)
  const vdUnit = (Math.PI * Math.pow(bore / 2, 2) * stroke) / 1000
  const vdTotal = vdUnit * cil
  const litros = vdTotal / 1000
  const taxa = (vdUnit + vc) / vc
  const relBS = bore / stroke

  const tipoGeo =
    relBS > 1.04
      ? ['Superquadrado (Diâmetro > Curso)', 'var(--blue)', 'Permite válvulas maiores e velocidade média do pistão menor para o mesmo RPM, favorecendo potência em giros altos.']
      : relBS < 0.96
      ? ['Subquadrado / Curso longo (Curso > Diâmetro)', 'var(--amber)', 'O virabrequim tem braço de manivela maior, favorecendo torque em médias e baixas rotações e câmara mais compacta.']
      : ['Motor Quadrado (Diâmetro ≈ Curso)', '#4caf50', 'Diâmetro e curso são praticamente iguais, oferecendo ótimo equilíbrio entre torque em baixa e capacidade de giro.']

  const notaTaxa =
    taxa > 15
      ? ['Taxa típica de ciclo Diesel (ou ciclo Atkinson especial)', 'var(--amber)', 'Acima de 15:1, gasolina entraria em pré-ignição facilmente. Motores Diesel comprimem só ar nessa faixa para gerar autoignição.']
      : taxa >= 11.8
      ? ['Taxa elevada (ideal para Etanol / Injeção direta)', '#4caf50', 'Extrai mais eficiência térmica da expansão. Exige combustível de boa octanagem (como etanol) e controle preciso da ECU contra detonação.']
      : taxa >= 9.5
      ? ['Faixa clássica de aspirados Flex / Gasolina', 'var(--blue)', 'Bom compromisso entre eficiência energética, suavidade e resistência à detonação com gasolina comum.']
      : ['Taxa moderada / baixa (comum em motores Turbo)', 'var(--mut)', 'Motores turbo costumam usar taxa estática um pouco menor para acomodar o ar extra pressurizado sem causar batida de pino.']

  // Proporção visual no SVG
  const wPx = Math.round(bore * 1.45)
  const hPx = Math.round(stroke * 1.45)
  const cx = 150
  const x0 = cx - wPx / 2
  const camH = Math.max(10, Math.min(36, Math.round((vc / vdUnit) * hPx)))
  const topY = 28
  const pmsY = topY + camH
  const pmiY = pmsY + hPx

  return (
    <section className="card sim">
      <h2 style={{ marginTop: 0 }}>Cilindrada, Diâmetro × Curso e Taxa de Compressão</h2>
      <p className="sub peq">Explore como as dimensões internas de um cilindro determinam a cilindrada total do motor, seu comportamento em giros baixos/altos e a taxa de compressão.</p>

      <div className="acoes" role="group" aria-label="Exemplos de arquitetura" style={{ margin: '0 0 14px' }}>
        {PRESETS.map(([t, b, s, c, v]) => (
          <button
            key={t}
            className={'chip' + (bore === b && stroke === s && cil === c && vc === v ? ' on' : '')}
            onClick={() => { setBore(b); setStroke(s); setCil(c); setVc(v) }}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="simgrid">
        <div>
          <Slider rotulo="Diâmetro do cilindro (Bore)" valor={bore} min={65} max={105} passo={1} unidade=" mm" onChange={setBore} />
          <Slider rotulo="Curso do pistão (Stroke)" valor={stroke} min={60} max={105} passo={1} unidade=" mm" onChange={setStroke} />

          <div className="seg-gr" style={{ marginBottom: 14 }}>
            <span className="sub peq">Número de cilindros</span>
            <div className="seg" role="group" aria-label="Número de cilindros">
              {[3, 4, 6, 8].map(n => (
                <button key={n} className={'num' + (cil === n ? ' on' : '')} onClick={() => setCil(n)}>
                  {n} cilindros
                </button>
              ))}
            </div>
          </div>

          <Slider rotulo="Volume da câmara no PMS (Vc)" valor={vc} min={25} max={85} passo={1} unidade=" cm³" onChange={setVc} />

          <div className="leitura" style={{ borderLeftColor: tipoGeo[1] }} aria-live="polite">
            <p className="big num" style={{ margin: 0 }}>
              {Math.round(vdTotal)} cm³ <span className="sub" style={{ fontSize: '1rem' }}>({fmt(litros, 1)} L · {cil} cil.)</span>
            </p>
            <p className="peq sub num" style={{ margin: '2px 0 8px' }}>
              Unitária: {Math.round(vdUnit)} cm³ · Taxa de compressão: <b style={{ color: '#fff' }}>{fmt(taxa, 1)}:1</b> · Razão B/S: {fmt(relBS, 2)}
            </p>
            <p style={{ margin: '0 0 6px' }}><b style={{ color: tipoGeo[1] }}>{tipoGeo[0]}:</b> {tipoGeo[2]}</p>
            <p style={{ margin: 0 }}><b style={{ color: notaTaxa[1] }}>{notaTaxa[0]}:</b> {notaTaxa[2]}</p>
          </div>
        </div>

        <div>
          <svg className="esq" viewBox="0 0 300 250" role="img" aria-label={`Esquema proporcional do cilindro: diâmetro ${bore} mm, curso ${stroke} mm, taxa ${fmt(taxa, 1)} para 1`}>
            {/* Câmara de combustão (Vc) */}
            <rect x={x0} y={topY} width={wPx} height={camH} fill="#d99a2b" fillOpacity=".35" stroke="#d99a2b" strokeWidth="1.5" />
            {/* Volume deslocado (Vd) */}
            <rect x={x0} y={pmsY} width={wPx} height={hPx} fill="#4aa3df" fillOpacity=".22" stroke="#6b727e" strokeWidth="2" />
            {/* Pistão no PMI */}
            <rect x={x0 + 2} y={pmiY} width={wPx - 4} height="22" rx="3" fill="#aeb6c2" stroke="#e7eaee" />
            <circle cx={cx} cy={pmiY + 11} r="5" fill="#14171c" stroke="#4a505b" />
            {/* Linha tracejada PMS */}
            <line x1={x0 - 16} y1={pmsY} x2={x0 + wPx + 14} y2={pmsY} stroke="#E53935" strokeDasharray="4 3" />
            <text x={x0 - 18} y={pmsY + 3} fontSize="9.5" fill="#ff8a86" textAnchor="end">PMS</text>
            <text x={x0 - 18} y={pmiY + 3} fontSize="9.5" fill="#8bd0ff" textAnchor="end">PMI</text>

            {/* Cotas Diâmetro e Curso */}
            <line x1={x0} y1={topY - 10} x2={x0 + wPx} y2={topY - 10} stroke="#cbd1dc" strokeWidth="1.2" />
            <text x={cx} y={topY - 14} fontSize="10" fill="#fff" textAnchor="middle">Diâmetro: {bore} mm</text>

            <line x1={x0 + wPx + 14} y1={pmsY} x2={x0 + wPx + 14} y2={pmiY} stroke="#cbd1dc" strokeWidth="1.2" />
            <text x={x0 + wPx + 20} y={(pmsY + pmiY) / 2 + 3} fontSize="10" fill="#fff">Curso: {stroke} mm</text>

            <text x={cx} y={topY + camH / 2 + 3} fontSize="9" fill="#ffd68a" textAnchor="middle">Vc = {vc} cm³</text>
            <text x={cx} y={pmsY + hPx / 2 + 3} fontSize="10" fill="#bde4ff" textAnchor="middle" fontWeight="600">Vd = {Math.round(vdUnit)} cm³</text>
          </svg>

          <div className="tele-grid">
            <div className="tele-box">
              <small>Cilindrada unitária</small>
              <b className="num">{Math.round(vdUnit)} cm³</b>
            </div>
            <div className="tele-box">
              <small>Cilindrada total</small>
              <b className="num">{Math.round(vdTotal)} cm³</b>
            </div>
            <div className="tele-box">
              <small>Taxa de compressão</small>
              <b className="num">{fmt(taxa, 1)} : 1</b>
            </div>
          </div>

          <p className="nota peq" style={{ marginTop: 6 }}>
            <b>Fórmula:</b> Taxa = (Volume deslocado + Volume da câmara) ÷ Volume da câmara. Quanto menor o Vc para o mesmo cilindro, mais a mistura é comprimida antes da combustão.
          </p>
        </div>
      </div>

      <Atalhos itens={[
        { aula: 'm1-a4' },
        { aula: 'm1-a6' },
        { aula: 'm6-a4' },
        { to: '#/laboratorio', rot: 'Laboratório: ver Otto vs Diesel na prática' },
      ]} />
    </section>
  )
}
