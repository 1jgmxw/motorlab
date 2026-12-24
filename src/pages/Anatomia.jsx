import { useState, useEffect, lazy, Suspense } from 'react'
import { componentes } from '../data/componentes.js'
import { eng } from '../data/engenharia.js'
import { cofre } from '../data/cofre.js'
import MotorSVG, { FASES } from '../components/MotorSVG.jsx'
import MotorCofreSVG from '../components/MotorCofreSVG.jsx'
import DetalhePeca from '../components/DetalhePeca.jsx'
import DetalheConjunto from '../components/DetalheConjunto.jsx'
import Desafio from '../components/Desafio.jsx'
import Dica from '../components/Dica.jsx'
import Slider from '../components/Slider.jsx'
import { useAnimacao } from '../utils/useAnimacao.js'

const Motor3D = lazy(() => import('../components/Motor3D.jsx'))
const Cofre3D = lazy(() => import('../components/Cofre3D.jsx'))

const vistas = [
  ['cofre3d', 'Cofre completo (3D)'],
  ['3d', 'Motor interno (3D)'],
  ['corte', 'Corte do cilindro (2D)'],
  ['cima', 'Esquema de cima (2D)'],
]

const dicas = {
  cofre3d: 'Explore o cofre inteiro do carro em 3D: passe o mouse sobre qualquer sistema, tire a capa plástica do motor para ver bobinas e injetores e acelere para ver tudo funcionando.',
  '3d': 'Modelo interno DOHC em corte (4 ou 6 cilindros em linha). Passe o mouse nas peças, abra a tampa de válvulas e acompanhe pistões, molas, cames e combustão.',
  corte: 'Corte de um cilindro (PMS ↔ PMI). Clique em qualquer peça para ver sua ficha ou ligue a animação.',
  cima: 'Esquema simplificado de cima mostrando onde cada conjunto fica e o caminho do ar, da água e dos gases.',
}

const modos = [['completo', 'Corte completo'], ['fluxos', 'Fluxos internos'], ['movel', 'Conjunto móvel']]
const legendas = {
  completo: [['#2f353d', 'Estrutura fixa'], ['#aab0b9', 'Peças móveis'], ['#E05A2B', 'Selecionada'], ['#4aa3df', 'Relacionada'], ['#d99a2b', 'Contato lubrificado']],
  fluxos: [['#3f7fb0', 'Arrefecimento'], ['#d99a2b', 'Lubrificação / Combustível'], ['#6cc4ff', 'Admissão'], ['#E05A2B', 'Combustão'], ['#b8bcc6', 'Escape']],
  movel: [['#E05A2B', 'Pistão, anéis, pino, biela e virabrequim']],
}
const explica = {
  completo: 'Estrutura fixa em cinza-escuro e peças móveis em cinza-claro. Ao selecionar uma peça, as relacionadas se destacam.',
  fluxos: 'As linhas animadas mostram por onde circulam líquido de arrefecimento, óleo, ar de admissão, combustível e gases de escape.',
  movel: 'Só as peças que se movimentam ficam em destaque; o resto fica translúcido.',
}
const legCima = [['#6cc4ff', 'Ar frio de admissão'], ['#3f7fb0', 'Água do radiador'], ['#E05A2B', 'Gases quentes'], ['#b8bcc6', 'Gases após o catalisador']]
const embaralhar = a => [...a].sort(() => Math.random() - 0.5)

export default function Anatomia() {
  const [vista, setVista] = useState('cofre3d')
  const [sel, setSel] = useState('pistao')
  const [hov, setHov] = useState(null)
  const [rotulos, setRotulos] = useState(true)
  const [modo, setModo] = useState('completo')
  const [vel, setVel] = useState(0)
  const [phi, setPhi] = useState(270)
  const [des, setDes] = useState(null)
  const [selC, setSelC] = useState('motor')
  const [hovC, setHovC] = useState(null)
  const [fluxC, setFluxC] = useState(true)

  useAnimacao(vista === 'corte' && vel > 0, vel, d => setPhi(p => (p + d) % 720))

  useEffect(() => {
    if (!des) return
    const onKey = e => { if (e.key === 'Escape') setDes(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [des])

  const c = sel && componentes.find(x => x.id === sel)
  const relIds = !des && c ? c.rel.map(n => componentes.find(x => x.nome === n)?.id).filter(Boolean) : []
  const ehCofre = vista === 'cofre3d' || vista === 'cima'
  const mudar = v => { setVista(v); setDes(null); setHov(null); setHovC(null) }
  const iniciar = () => {
    const lista = ehCofre ? cofre.map(x => x.id) : componentes.map(x => x.id)
    if (ehCofre) setSelC(null); else setSel(null)
    setDes({ ordem: embaralhar(lista).slice(0, Math.min(8, lista.length)), i: 0, acertos: 0, resp: null })
  }
  const responder = id => setDes(d => (d.resp || d.i >= d.ordem.length ? d : { ...d, resp: { id, ok: id === d.ordem[d.i] }, acertos: d.acertos + (id === d.ordem[d.i] ? 1 : 0) }))

  const faseAtual = Math.floor((phi % 720) / 180) % 4

  const painel = des ? <Desafio des={des} tipo={ehCofre ? 'cofre' : 'peca'} onAvancar={() => setDes(d => ({ ...d, i: d.i + 1, resp: null }))} onReiniciar={iniciar} onSair={() => { setDes(null); if (ehCofre) setSelC('motor'); else setSel('pistao') }} />
    : ehCofre ? <DetalheConjunto key={selC} c={cofre.find(x => x.id === selC) || cofre[0]} onSel={setSelC} />
    : c ? <DetalhePeca key={c.id} c={c} e={eng[c.id]} onSel={setSel} /> : <div className="card"><p className="sub">Clique em uma peça para ver sua ficha.</p></div>

  return (
    <>
      <div className="cab">
        <div>
          <h1>Anatomia do motor</h1>
          <p className="sub" style={{ margin: 0 }}>Explore o cofre inteiro do carro em 3D, entre no motor interno ou veja o corte didático.</p>
        </div>
        <button className={'btn' + (des ? '' : ' alt')} onClick={() => (des ? setDes(null) : iniciar())}>
          {des ? 'Sair do desafio' : ehCofre ? 'Modo desafio (Cofre)' : 'Modo desafio'}
        </button>
      </div>

      <div className="seg grande" role="tablist" aria-label="Modo de exploração">
        {vistas.map(([k, t]) => (
          <button key={k} role="tab" aria-selected={vista === k} className={vista === k ? 'on' : ''} onClick={() => mudar(k)}>
            {t}
          </button>
        ))}
      </div>

      <Dica>{dicas[vista]}</Dica>

      {vista === 'corte' && (
        <div className="controles">
          <div className="seg" role="group" aria-label="Modo de visualização">
            {modos.map(([k, t]) => <button key={k} className={modo === k ? 'on' : ''} onClick={() => setModo(k)}>{t}</button>)}
          </div>
          <div className="seg-gr">
            <span className="sub peq">Animar movimento (<abbr title="Ponto morto superior">PMS</abbr> ↔ <abbr title="Ponto morto inferior">PMI</abbr>)</span>
            <div className="seg" role="group" aria-label="Velocidade da animação">
              {[[0, '0x'], [0.5, '0,5x'], [1, '1x']].map(([v, t]) => (
                <button key={v} className={'num' + (vel === v ? ' on' : '')} onClick={() => setVel(v)}>{t}</button>
              ))}
            </div>
          </div>
          {!des && <label className="peq"><input type="checkbox" checked={rotulos} onChange={e => setRotulos(e.target.checked)} /> Mostrar rótulos</label>}
        </div>
      )}

      {vista === 'cima' && (
        <div className="controles">
          <label className="peq"><input type="checkbox" checked={fluxC} onChange={e => setFluxC(e.target.checked)} /> Mostrar fluxos animados (ar, água e gases)</label>
        </div>
      )}

      <div className="anat-grid">
        <div className="card">
          {vista === 'cofre3d' && (
            <Suspense fallback={<p className="sub">Carregando o cofre 3D completo...</p>}>
              <Cofre3D sel={des ? des.resp?.id ?? null : selC} hov={des ? null : hovC} onSel={des ? responder : setSelC} onHov={setHovC} />
            </Suspense>
          )}

          {vista === '3d' && (
            <Suspense fallback={<p className="sub">Carregando o modelo interno 3D...</p>}>
              <Motor3D sel={des ? des.resp?.id ?? null : sel} hov={des ? null : hov} relIds={relIds} onSel={des ? responder : setSel} onHov={setHov} />
            </Suspense>
          )}

          {vista === 'corte' && (
            <>
              <MotorSVG
                phi={phi} modo={modo} hud={!des}
                sel={des ? des.resp?.id ?? null : sel}
                certa={des?.resp ? des.ordem[des.i] : null}
                hov={des ? null : hov} relIds={relIds}
                rotulos={rotulos && !des} onSel={des ? responder : setSel} onHov={setHov}
              />
              {!des && (
                <div style={{ marginTop: 10 }}>
                  <div className="etapas" role="group" aria-label="Saltar para fase do ciclo" style={{ marginBottom: 8 }}>
                    {FASES.map(([nm, cor], k) => (
                      <button
                        key={nm}
                        className={faseAtual === k ? 'on' : ''}
                        style={{ borderColor: cor }}
                        onClick={() => { setVel(0); setPhi(k * 180 + 90) }}
                      >
                        {k + 1}. {nm}
                      </button>
                    ))}
                  </div>
                  <Slider
                    rotulo="Ângulo manual do ciclo"
                    valor={Math.round(phi)} min={0} max={720} passo={5} unidade="°"
                    onChange={v => { setVel(0); setPhi(v) }}
                  />
                </div>
              )}
              <div className="leg">{legendas[modo].map(([cor, t]) => <span key={t}><i style={{ background: cor }} />{t}</span>)}</div>
              <p className="sub peq" style={{ margin: '6px 0 0' }}>{explica[modo]}</p>
            </>
          )}

          {vista === 'cima' && (
            <>
              <MotorCofreSVG sel={selC} hov={hovC} onSel={setSelC} onHov={setHovC} fluxos={fluxC} />
              {fluxC && <div className="leg">{legCima.map(([cor, t]) => <span key={t}><i style={{ background: cor }} />{t}</span>)}</div>}
              <p className="sub peq" style={{ margin: '6px 0 0' }}>Esquema simplificado de um motor 4 cilindros em linha. A posição dos conjuntos varia de carro para carro.</p>
            </>
          )}
        </div>
        {painel}
      </div>

      {!des && (
        <div style={{ marginTop: 12 }}>
          <p className="sub peq" style={{ margin: '0 0 8px' }}>Explorar diretamente:</p>
          {ehCofre ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {cofre.map((x, i) => (
                <button
                  key={x.id}
                  className={'chip' + (selC === x.id ? ' on' : '')}
                  onClick={() => setSelC(x.id)}
                  onMouseEnter={() => setHovC(x.id)} onMouseLeave={() => setHovC(null)}
                  onFocus={() => setHovC(x.id)} onBlur={() => setHovC(null)}
                >
                  {i + 1}. {x.nome}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {componentes.map(x => (
                <button
                  key={x.id}
                  className={'chip' + (sel === x.id ? ' on' : '')}
                  onClick={() => setSel(x.id)}
                  onMouseEnter={() => setHov(x.id)} onMouseLeave={() => setHov(null)}
                  onFocus={() => setHov(x.id)} onBlur={() => setHov(null)}
                >
                  {x.nome}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
