import { useState, useEffect } from 'react'
import Dica from '../components/Dica.jsx'
import MotorSVG from '../components/MotorSVG.jsx'
import Slider from '../components/Slider.jsx'
import TurboSim from '../components/TurboSim.jsx'
import RotativoSim from '../components/RotativoSim.jsx'
import { useAnimacao } from '../utils/useAnimacao.js'

const etapasOtto = [
  { n: 'Admissão', cor: 'var(--blue)', t: 'O pistão desce e a válvula de admissão abre: o cilindro aspira a mistura ar-combustível (ou só ar na injeção direta).' },
  { n: 'Compressão', cor: 'var(--amber)', t: 'Com as válvulas fechadas, o pistão sobe e comprime a mistura, elevando pressão e temperatura antes da faísca.' },
  { n: 'Combustão e expansão', cor: 'var(--red)', t: 'A vela gera a faísca perto do PMS, a mistura queima rapidamente e a pressão empurra o pistão para baixo. É o único tempo que gera trabalho.' },
  { n: 'Escape', cor: '#b8bcc6', t: 'A válvula de escape abre e o pistão sobe, empurrando os gases queimados para o coletor de escapamento.' },
]

const etapasDiesel = [
  { n: 'Admissão', cor: 'var(--blue)', t: 'No Diesel, entra apenas ar puro pela válvula de admissão enquanto o pistão desce (sem borboleta de aceleração na maioria dos projetos).' },
  { n: 'Compressão', cor: 'var(--amber)', t: 'Com taxa de compressão bem mais alta (16:1 a 22:1), o ar comprimido aquece acima de 550 °C — sem precisar de vela de ignição.' },
  { n: 'Injeção e combustão', cor: 'var(--red)', t: 'O bico injetor pulveriza o diesel sob altíssima pressão diretamente no ar superaquecido, que entra em autoignição e empurra o pistão.' },
  { n: 'Escape', cor: '#b8bcc6', t: 'A válvula de escape abre e o pistão expulsa os gases queimados, preparando o cilindro para novo ar puro.' },
]

function telemetriaCiclo(phi, diesel) {
  const rad = ((phi % 360) * Math.PI) / 180
  // Volume relativo aproximado (10% na câmara no PMS até 100% no PMI)
  const cursoFrac = (1 - Math.cos(rad)) / 2
  const volume = Math.round(10 + cursoFrac * 90)
  const fase = Math.floor((phi % 720) / 180) % 4
  const admAberta = phi >= 0 && phi <= 180
  const escAberta = phi >= 540 && phi <= 720

  let pressao = 12
  let temp = 22
  if (fase === 0) {
    pressao = 10
    temp = 20
  } else if (fase === 1) {
    const p = (phi - 180) / 180
    pressao = Math.round(12 + p * (diesel ? 68 : 42))
    temp = Math.round(25 + p * (diesel ? 72 : 45))
  } else if (fase === 2) {
    const p = (phi - 360) / 180
    pressao = Math.round((1 - p * 0.78) * (diesel ? 98 : 92))
    temp = Math.round((1 - p * 0.5) * 95)
  } else {
    const p = (phi - 540) / 180
    pressao = Math.round(24 - p * 12)
    temp = Math.round(52 - p * 18)
  }
  return { volume, pressao, temp, admAberta, escAberta, fase }
}

export default function Laboratorio({ inicial }) {
  const [aba, setAba] = useState(inicial === 'turbo' ? 'turbo' : inicial === 'rotativo' ? 'rotativo' : 'ciclo')
  const [phi, setPhi] = useState(90)
  const [rodando, setRodando] = useState(() => typeof window !== 'undefined' ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches : true)
  const [vel, setVel] = useState(0.5)
  const [diesel, setDiesel] = useState(false)

  useEffect(() => {
    const onKey = e => {
      if (e.code === 'Space' && aba === 'ciclo' && !['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(e.target?.tagName)) {
        e.preventDefault()
        setRodando(r => !r)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [aba])

  useEffect(() => {
    if (inicial === 'turbo' || inicial === 'rotativo') setAba(inicial)
  }, [inicial])

  useAnimacao(aba === 'ciclo' && rodando, vel, d => setPhi(p => (p + d) % 720))

  const lista = diesel ? etapasDiesel : etapasOtto
  const tel = telemetriaCiclo(phi, diesel)
  const e = lista[tel.fase]

  return (
    <>
      <h1>Laboratório virtual</h1>
      <p className="sub" style={{ marginTop: 0 }}>Simulações interativas para visualizar o funcionamento interno do motor.</p>

      <div className="seg grande" role="tablist" aria-label="Simulações do laboratório">
        <button role="tab" aria-selected={aba === 'ciclo'} className={aba === 'ciclo' ? 'on' : ''} onClick={() => setAba('ciclo')}>
          A · Ciclo 4 tempos (Otto / Diesel)
        </button>
        <button role="tab" aria-selected={aba === 'turbo'} className={aba === 'turbo' ? 'on' : ''} onClick={() => setAba('turbo')}>
          B · Turbocompressor
        </button>
        <button role="tab" aria-selected={aba === 'rotativo'} className={aba === 'rotativo' ? 'on' : ''} onClick={() => setAba('rotativo')}>
          C · Motor Rotativo (RX-7)
        </button>
      </div>

      {aba === 'ciclo' ? (
        <>
          <Dica>Alterne entre ciclo Otto (com vela) e Diesel (autoignição), clique em qualquer etapa ou arraste o ângulo de 0° a 720° para observar válvulas, pressão e temperatura.</Dica>

          <div className="controles" style={{ marginTop: 6 }}>
            <div className="seg" role="group" aria-label="Tipo de ciclo">
              <button className={!diesel ? 'on' : ''} onClick={() => setDiesel(false)}>Ciclo Otto (Gasolina / Etanol)</button>
              <button className={diesel ? 'on' : ''} onClick={() => setDiesel(true)}>Ciclo Diesel (Sem vela)</button>
            </div>
          </div>

          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(330px,1fr))', alignItems: 'start' }}>
            <div className="card">
              <MotorSVG phi={phi} interativo={false} hud vb="0 0 326 424" diesel={diesel} />
            </div>

            <div className="card">
              <div className="etapas" role="group" aria-label="Etapas do ciclo">
                {lista.map((x, k) => (
                  <button
                    key={x.n}
                    className={k === tel.fase ? 'on' : ''}
                    style={{ borderColor: x.cor }}
                    onClick={() => { setRodando(false); setPhi(k * 180 + 90) }}
                  >
                    {k + 1}. {x.n}
                  </button>
                ))}
              </div>

              <h3 style={{ color: e.cor, margin: '14px 0 4px', fontSize: '1.25rem' }}>{e.n}</h3>
              <p style={{ marginTop: 4 }}>{e.t}</p>

              {/* Telemetria em tempo real */}
              <div className="tele-grid">
                <div className="tele-box">
                  <small>Pressão interna</small>
                  <b className="num">{tel.pressao}%</b>
                  <div className="mini-bar"><i style={{ width: tel.pressao + '%', background: tel.pressao > 70 ? 'var(--red)' : 'var(--amber)' }} /></div>
                </div>
                <div className="tele-box">
                  <small>Temperatura relativa</small>
                  <b className="num">{tel.temp}%</b>
                  <div className="mini-bar"><i style={{ width: tel.temp + '%', background: tel.temp > 65 ? '#ff7043' : 'var(--blue)' }} /></div>
                </div>
                <div className="tele-box">
                  <small>Volume da câmara</small>
                  <b className="num">{tel.volume}%</b>
                  <div className="mini-bar"><i style={{ width: tel.volume + '%', background: '#8b95a5' }} /></div>
                </div>
                <div className="tele-box">
                  <small>Válvulas</small>
                  <b style={{ fontSize: '.9rem', marginTop: 5 }}>
                    <span style={{ color: tel.admAberta ? '#6cc4ff' : 'var(--mut)' }}>Adm {tel.admAberta ? 'ABERTA' : 'fechada'}</span>
                    {' · '}
                    <span style={{ color: tel.escAberta ? '#e7eaee' : 'var(--mut)' }}>Esc {tel.escAberta ? 'ABERTA' : 'fechada'}</span>
                  </b>
                </div>
              </div>

              <Slider
                rotulo="Ângulo do virabrequim (ciclo completo = 720°)"
                valor={Math.round(phi)} min={0} max={720} passo={5} unidade="°"
                onChange={v => { setRodando(false); setPhi(v) }}
              />

              <div className="acoes">
                <button className="btn" onClick={() => setRodando(!rodando)}>{rodando ? 'Pausar' : 'Iniciar'}</button>
                <button className="btn alt" onClick={() => { setRodando(false); setPhi(((tel.fase + 1) * 180 + 90) % 720) }}>Próxima etapa</button>
                <button className="btn alt" onClick={() => { setRodando(false); setPhi(90) }}>Reiniciar</button>
              </div>

              <p className="sub peq" style={{ margin: '14px 0 6px' }}>Velocidade da simulação</p>
              <div className="seg" role="group" aria-label="Velocidade">
                {[[0.25, 'Câmera lenta'], [0.5, '0,5x'], [1, '1x'], [2, '2x']].map(([v, t]) => (
                  <button key={v} className={vel === v ? 'on' : ''} onClick={() => { setVel(v); setRodando(true) }}>{t}</button>
                ))}
              </div>
            </div>
          </div>

          <p className="sub peq">
            Simplificação didática: motores reais possuem avanço/atraso de abertura das válvulas (sobreposição) e avanço de ignição/injeção que variam conforme RPM e carga.
          </p>
        </>
      ) : aba === 'turbo' ? (
        <>
          <Dica>Ajuste RPM, pedal do acelerador e pressão da wastegate. Teste desligar o intercooler para entender por que resfriar o ar comprimido aumenta potência e segurança.</Dica>
          <TurboSim />
        </>
      ) : (
        <>
          <Dica>Observe como o rotor triangular do Mazda RX-7 executa admissão, compressão, combustão e escape ao mesmo tempo dentro da câmara.</Dica>
          <RotativoSim />
        </>
      )}
    </>
  )
}
