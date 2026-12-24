import { useState } from 'react'
import { LayoutDashboard, Route, Cog, FlaskConical, Gauge, Flame, Stethoscope, ListChecks, BookA, TrendingUp, Settings, Menu, X } from 'lucide-react'
import { resumo } from '../utils/progresso.js'
export const itens = [
 ['/', 'Dashboard', LayoutDashboard, true], ['/trilhas', 'Trilhas de aprendizagem', Route, true],
 ['/anatomia', 'Anatomia do motor', Cog, true], ['/laboratorio', 'Laboratório virtual', FlaskConical, true],
 ['/simuladores', 'Simuladores', Gauge, true], ['/jdm', 'Garagem JDM', Flame, true],
 ['/diagnostico', 'Diagnóstico automotivo', Stethoscope, true],
 ['/questionarios', 'Questionários', ListChecks, true], ['/glossario', 'Glossário', BookA, true],
 ['/progresso', 'Meu progresso', TrendingUp, true], ['/config', 'Configurações', Settings, true],
]
const grupos = [
  { titulo: 'Estudo', rotas: ['/', '/trilhas', '/questionarios', '/glossario'] },
  { titulo: 'Oficina 3D & Labs', rotas: ['/anatomia', '/laboratorio', '/simuladores', '/jdm'] },
  { titulo: 'Prática & Conta', rotas: ['/diagnostico', '/progresso', '/config'] },
]

export default function Sidebar({ rota, progresso }) {
  const [aberto, setAberto] = useState(false)
  const r = progresso ? resumo(progresso.p.feitas) : null
  return (<>
    <button className="menu" aria-label="Abrir ou fechar menu" onClick={() => setAberto(!aberto)}>{aberto ? <X size={18} /> : <Menu size={18} />} Menu</button>
    {aberto && <div className="side-backdrop" onClick={() => setAberto(false)} aria-hidden />}
    <nav className={'side' + (aberto ? ' open' : '')} aria-label="Navegação principal" onClick={() => setAberto(false)}>
      <div className="logo"><i /><div><span>MotorLab</span><small>Engenharia Automotiva</small></div></div>
      <div className="side-links">
        {grupos.map(g => (
          <div key={g.titulo}>
            <div className="side-group">{g.titulo}</div>
            {g.rotas.map(path => {
              const item = itens.find(([to]) => to === path)
              if (!item) return null
              const [to, nome, Icone] = item
              return <a key={to} href={'#' + to} className={rota === to ? 'on' : ''}><Icone size={18} aria-hidden /><span>{nome}</span></a>
            })}
          </div>
        ))}
      </div>
      {r && <a className="side-prog" href="#/progresso">
        <div className="side-prog-top"><span>Progresso geral</span><b className="num">{r.pct}%</b></div>
        <div className="bar"><i style={{ width: r.pct + '%' }} /></div>
        <small>{r.ok} de {r.total} aulas</small>
      </a>}
    </nav></>)
}
