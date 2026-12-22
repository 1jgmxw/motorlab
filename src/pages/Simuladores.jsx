import { useState, useEffect } from 'react'
import Slider from '../components/Slider.jsx'
import Dica from '../components/Dica.jsx'
import Atalhos from '../components/Atalhos.jsx'
import { Tacometro, GraficoPotencia, ZONAS_RPM } from '../components/VisuaisPotencia.jsx'
import { RegulaMistura, EsquemaMistura, zonaDe } from '../components/VisuaisMistura.jsx'
import CilindradaSim from '../components/CilindradaSim.jsx'
import { fmt } from '../utils/formatar.js'

const Presets = ({ lista, onPick, ativo }) => (
  <div className="acoes" role="group" aria-label="Cenários prontos" style={{ margin: '0 0 12px' }}>
    {lista.map(([t, v]) => (
      <button key={t} className={'chip' + (ativo(v) ? ' on' : '')} onClick={() => onPick(v)}>{t}</button>
    ))}
  </div>
)

const CENARIOS = [
  ['Marcha lenta', [50, 1000]],
  ['Cruzeiro', [150, 3000]],
  ['Subida com carga', [320, 2500]],
  ['Retomada / ultrapassagem', [260, 4500]],
  ['Potência máxima', [200, 6000]],
]

const CURVAS = {
  livre: null,
  aspirado: [[1000, 130], [1500, 155], [2000, 172], [2500, 185], [3000, 195], [3500, 202], [4000, 208], [4500, 210], [5000, 204], [5500, 196], [6000, 185], [6500, 168], [7000, 145], [7500, 120], [8000, 95]],
  turbo: [[1000, 135], [1500, 220], [2000, 255], [2500, 260], [3000, 260], [3500, 260], [4000, 255], [4500, 242], [5000, 225], [5500, 205], [6000, 182], [6500, 155], [7000, 125], [7500, 100], [8000, 80]],
  r34: [[1000, 170], [1500, 210], [2000, 260], [2500, 315], [3000, 360], [3500, 385], [4000, 392], [4500, 392], [5000, 385], [5500, 372], [6000, 355], [6500, 330], [7000, 300], [7500, 265], [8000, 230]],
  evo: [[1000, 150], [1500, 205], [2000, 275], [2500, 340], [3000, 355], [3500, 355], [4000, 348], [4500, 335], [5000, 318], [5500, 298], [6000, 278], [6500, 255], [7000, 220], [7500, 180], [8000, 140]],
  rx7: [[1000, 115], [1500, 150], [2000, 195], [2500, 235], [3000, 260], [3500, 275], [4000, 285], [4500, 292], [5000, 295], [5500, 290], [6000, 282], [6500, 272], [7000, 258], [7500, 240], [8000, 215]],
}

function interpCurva(pts, rpm) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [r0, t0] = pts[i], [r1, t1] = pts[i + 1]
    if (rpm >= r0 && rpm <= r1) return Math.round((t0 + ((rpm - r0) / (r1 - r0)) * (t1 - t0)) / 5) * 5
  }
  return pts[pts.length - 1][1]
}

function Potencia() {
  const [modo, setModo] = useState('livre')
  const [t, setT] = useState(200)
  const [r, setR] = useState(4000)

  const curvaAtual = CURVAS[modo]
  const torqueEfetivo = curvaAtual ? interpCurva(curvaAtual, r) : t
  const kw = (torqueEfetivo * r) / 9550
  const cv = kw / 0.7355

  const escolherModo = m => {
    setModo(m)
    if (CURVAS[m]) setT(interpCurva(CURVAS[m], r))
  }
  const mudarRpm = nr => {
    setR(nr)
    if (curvaAtual) setT(interpCurva(curvaAtual, nr))
  }
  const pickGraf = (nt, nr) => {
    setR(nr)
    if (curvaAtual) setT(interpCurva(curvaAtual, nr))
    else setT(nt)
  }

  const giro = r < 1500 ? 'um giro baixo, perto da marcha lenta' : r < 4500 ? 'um giro de uso do dia a dia' : 'um giro alto, perto do limite do motor'
  const forca = torqueEfetivo < 120 ? 'pouca força de giro' : torqueEfetivo < 240 ? 'uma força de giro moderada' : 'muita força de giro, típica de subidas e retomadas'
  const nivel = torqueEfetivo < 120 ? 'Leve' : torqueEfetivo < 240 ? 'Moderado' : 'Alto'
  const extra =
    modo === 'r34'
      ? 'No Skyline R34 (RB26DETT), o torque cresce forte com os dois turbos paralelos e sustenta potência lá em cima perto de 7.000 RPM.'
      : modo === 'evo'
      ? 'No Lancer Evo (4G63T), o turbo Twin-Scroll entrega um pico de torque explosivo no meio de giro (3.000–4.000 RPM), ideal para retomadas e curvas.'
      : modo === 'rx7'
      ? 'No Mazda RX-7 (13B Rotativo), o torque é suave e o biturbo sequencial mantém fôlego constante até 7.500–8.000 RPM.'
      : modo === 'turbo'
      ? 'No motor turbo, o torque máximo aparece cedo (entre 2.000 e 4.000 RPM) formando um "platô", o que garante retomadas fortes sem esticar tanto as marchas.'
      : modo === 'aspirado'
      ? 'No aspirado, o torque sobe gradualmente até cerca de 4.500 RPM, enquanto o pico de potência aparece mais perto de 6.000 RPM.'
      : torqueEfetivo >= 280 && r < 3500
      ? 'Com bastante torque em giro baixo, o carro "puxa" bem sem precisar girar o motor muito.'
      : r >= 4500
      ? 'Em giro alto, a mesma força de giro rende mais potência. É assim que o carro ganha velocidade final.'
      : 'Mexa no torque ou no giro e veja o tacômetro e o gráfico reagirem.'

  return (
    <section className="card sim">
      <h2 style={{ marginTop: 0 }}>Torque, potência e RPM</h2>
      <p className="sub peq">Compare o cálculo livre com curvas ilustrativas de motores aspirado e turbo reais.</p>

      <div className="seg-gr" style={{ marginBottom: 12 }}>
        <span className="sub peq">Modo de simulação</span>
        <div className="seg" role="group" aria-label="Modo do gráfico">
          <button className={modo === 'livre' ? 'on' : ''} onClick={() => escolherModo('livre')}>Livre (didático)</button>
          <button className={modo === 'aspirado' ? 'on' : ''} onClick={() => escolherModo('aspirado')}>2.0 Aspirado</button>
          <button className={modo === 'turbo' ? 'on' : ''} onClick={() => escolherModo('turbo')}>1.4 Turbo</button>
          <button className={modo === 'r34' ? 'on' : ''} onClick={() => escolherModo('r34')}>JDM · Skyline R34</button>
          <button className={modo === 'evo' ? 'on' : ''} onClick={() => escolherModo('evo')}>JDM · Lancer Evo</button>
          <button className={modo === 'rx7' ? 'on' : ''} onClick={() => escolherModo('rx7')}>JDM · RX-7 13B</button>
        </div>
      </div>

      {modo === 'livre' && (
        <Presets lista={CENARIOS} ativo={([a, b]) => a === t && b === r} onPick={([a, b]) => { setT(a); setR(b) }} />
      )}

      <div className="simgrid">
        <div>
          {modo === 'livre' ? (
            <Slider rotulo="Torque (força de giro)" valor={t} min={50} max={500} passo={5} unidade=" N·m" onChange={setT} />
          ) : (
            <div className="tele-box" style={{ marginBottom: 14 }}>
              <small>Torque entregue pela curva neste RPM</small>
              <b className="num" style={{ color: 'var(--amber)' }}>{torqueEfetivo} N·m</b>
            </div>
          )}
          <Slider rotulo="Rotação (giro do motor)" valor={r} min={1000} max={8000} passo={100} unidade=" RPM" onChange={mudarRpm} />

          <div className="leitura" aria-live="polite">
            <p className="big num" style={{ margin: 0 }}>{fmt(kw)} kW <span className="sub" style={{ fontSize: '1rem' }}>≈ {fmt(cv)} cv</span></p>
            <p className="peq sub" style={{ margin: '2px 0 8px' }}>Potência = Torque (N·m) × RPM ÷ 9550</p>
            <p style={{ margin: 0 }}>
              <b>O que está acontecendo agora:</b> o motor está em {giro} (<span className="num">{r}</span> RPM) e entrega {forca} (<span className="num">{torqueEfetivo}</span> N·m). Multiplicando os dois, a potência fica em torno de <span className="num">{fmt(kw)}</span> kW. {extra}
            </p>
          </div>
        </div>

        <div>
          <Tacometro rpm={r} />
          <div className="leg" style={{ justifyContent: 'center' }}>{ZONAS_RPM.map(([, , c, n]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</div>
          <div className="esf">
            <div className="sl-top"><span className="peq">Esforço mecânico (torque)</span><b className="num peq">{nivel}</b></div>
            <div className="trilho" role="img" aria-label={`Esforço ${nivel}`}><i style={{ width: (torqueEfetivo / 500) * 100 + '%' }} /></div>
          </div>
          <GraficoPotencia t={torqueEfetivo} r={r} onPick={pickGraf} curvaTorque={curvaAtual} />
          <p className="sub peq" style={{ margin: '6px 0 0' }}>
            Toque ou arraste no gráfico para ajustar. O retângulo vermelho representa a potência; a linha azul tracejada mostra a mesma potência em outros giros{curvaAtual ? '; a linha âmbar mostra a curva de torque do motor.' : '.'}
          </p>
        </div>
      </div>

      <p className="nota peq">Simplificação: em motores reais o torque varia conforme o giro e a carga. kW e cv são unidades de potência (1 cv ≈ 0,7355 kW).</p>
      <Atalhos itens={[{ aula: 'm1-a5' }, { aula: 'm4-a2' }, { to: '#/glossario', rot: 'Glossário: torque, potência e RPM' }, { to: '#/diagnostico/potencia', rot: 'Diagnóstico: perda de potência' }]} />
    </section>
  )
}

const COMB = { gasolina: { nome: 'Gasolina', ref: 14.7, min: 9, max: 20 }, etanol: { nome: 'Etanol', ref: 9.0, min: 5.5, max: 12.5 } }
const TXT = {
  rica: ['Mistura rica', 'Há mais combustível do que o ar consegue queimar por completo. Consumo e emissões aumentam e pode surgir fuligem. Em compensação, o excesso ajuda a resfriar a câmara em plena carga e partida a frio.'],
  esteq: ['Mistura próxima da estequiométrica', 'É a referência teórica ideal: praticamente todo o combustível encontra ar suficiente para queimar por completo, otimizando o trabalho do catalisador em cruzeiro.'],
  pobre: ['Mistura pobre', 'Há ar de sobra para pouco combustível. O consumo pode cair em baixa carga, mas sob carga alta a queima fica mais quente, com risco de detonação e falha de ignição.'],
}

function Mistura() {
  const [k, setK] = useState('gasolina')
  const [afr, setAfr] = useState(14.7)
  const c = COMB[k], lambda = afr / c.ref, zona = zonaDe(lambda)
  const limitar = (v, o) => Math.min(o.max, Math.max(o.min, Math.round(v * 10) / 10))
  const trocar = nk => { setAfr(limitar(lambda * COMB[nk].ref, COMB[nk])); setK(nk) }
  const rel = (c.ref / afr - 1) * 100, [titulo, texto] = TXT[zona]

  return (
    <section className="card sim">
      <h2 style={{ marginTop: 0 }}>Mistura ar-combustível (AFR e Lambda)</h2>
      <p className="sub peq">AFR é a proporção em massa entre ar e combustível: 14,7:1 significa 14,7 kg de ar para 1 kg de gasolina.</p>
      <div className="seg-gr" style={{ marginBottom: 12 }}>
        <span className="sub peq">Combustível de referência</span>
        <div className="seg" role="group" aria-label="Combustível de referência">
          {[['gasolina', 'Gasolina (ref. ~14,7:1)'], ['etanol', 'Etanol (ref. ~9,0:1)']].map(([x, t]) => (
            <button key={x} className={k === x ? 'on' : ''} onClick={() => trocar(x)}>{t}</button>
          ))}
        </div>
      </div>
      <Presets lista={[['Rica (potência)', 0.85], ['Estequiométrica', 1], ['Pobre (economia)', 1.12]]} ativo={l => limitar(l * c.ref, c) === afr} onPick={l => setAfr(limitar(l * c.ref, c))} />

      <div className="simgrid">
        <div>
          <Slider rotulo="Proporção ar-combustível (AFR)" valor={afr} min={c.min} max={c.max} passo={0.1} unidade=":1" formatar={v => fmt(v)} onChange={setAfr} />
          <RegulaMistura afr={afr} referencia={c.ref} min={c.min} max={c.max} />
          <div className="leitura" aria-live="polite">
            <p className="big" style={{ margin: 0 }}>{titulo}</p>
            <p className="peq sub num" style={{ margin: '2px 0 8px' }}>
              AFR {fmt(afr)}:1 · lambda (λ) {fmt(lambda, 2)} · combustível {rel >= 0 ? '+' : '−'}{Math.abs(Math.round(rel))}% em relação à referência
            </p>
            <p style={{ margin: 0 }}><b>O que está acontecendo agora:</b> {texto}</p>
          </div>
        </div>
        <div>
          <EsquemaMistura afr={afr} referencia={c.ref} zona={zona} />
          <p className="sub peq" style={{ margin: '6px 0 0' }}>
            Ilustração: a espessura do fluxo âmbar é proporcional ao combustível injetado (o ar fica fixo). Fuligem escura indica mistura rica; ondas vermelhas indicam atenção térmica em mistura pobre.
          </p>
        </div>
      </div>

      <p className="nota peq">Lambda (λ) = AFR ÷ valor estequiométrico: λ menor que 1 é rica e maior que 1 é pobre para qualquer combustível. No Brasil a gasolina possui etanol anidro, então o valor estequiométrico real fica ligeiramente abaixo de 14,7:1.</p>
      <Atalhos itens={[{ aula: 'm4-a5' }, { to: '#/glossario', rot: 'Glossário: AFR e injeção eletrônica' }, { to: '#/anatomia', rot: 'Anatomia: injetor e vela' }, { to: '#/diagnostico/potencia', rot: 'Diagnóstico: perda de potência' }]} />
    </section>
  )
}

const ABAS = [
  ['potencia', '1. Torque e Potência'],
  ['mistura', '2. Mistura Ar-Combustível'],
  ['cilindrada', '3. Cilindrada e Compressão'],
]

export default function Simuladores({ inicial }) {
  const [aba, setAba] = useState(ABAS.some(([k]) => k === inicial) ? inicial : 'potencia')
  useEffect(() => {
    if (ABAS.some(([k]) => k === inicial)) setAba(inicial)
  }, [inicial])

  return (
    <>
      <h1>Simuladores</h1>
      <p className="sub" style={{ marginTop: 0 }}>Experimente variáveis reais de engenharia e observe como cada sistema reage na hora.</p>

      <div className="seg grande" role="tablist" aria-label="Escolha o simulador">
        {ABAS.map(([k, t]) => (
          <button key={k} role="tab" aria-selected={aba === k} className={aba === k ? 'on' : ''} onClick={() => setAba(k)}>{t}</button>
        ))}
      </div>

      <Dica>Escolha um cenário pronto, arraste os controles ou interaja direto nos gráficos para ver os efeitos em tempo real.</Dica>

      {aba === 'potencia' && <Potencia />}
      {aba === 'mistura' && <Mistura />}
      {aba === 'cilindrada' && <CilindradaSim />}
    </>
  )
}
