import { useState, useEffect } from 'react'
import Sidebar, { itens } from './components/Sidebar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Trilhas from './pages/Trilhas.jsx'
import Aula from './pages/Aula.jsx'
import Glossario from './pages/Glossario.jsx'
import Progresso from './pages/Progresso.jsx'
import Anatomia from './pages/Anatomia.jsx'
import Laboratorio from './pages/Laboratorio.jsx'
import Simuladores from './pages/Simuladores.jsx'
import Diagnostico from './pages/Diagnostico.jsx'
import Questionarios from './pages/Questionarios.jsx'
import Config from './pages/Config.jsx'
import GaragemJDM from './pages/GaragemJDM.jsx'
import ErroPagina from './components/ErroPagina.jsx'
import EmBreve from './pages/EmBreve.jsx'
import { useProgresso } from './utils/progresso.js'
// Roteamento simples por hash (#/rota): não exige biblioteca extra.
export default function App() {
  const [rota, setRota] = useState(location.hash.slice(1) || '/')
  const progresso = useProgresso()
  useEffect(() => { const f = () => { setRota(location.hash.slice(1) || '/'); window.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  let pg
  if (rota === '/') pg = <Dashboard progresso={progresso} />
  else if (rota === '/trilhas') pg = <Trilhas progresso={progresso} />
  else if (rota.startsWith('/aula/')) pg = <Aula id={rota.slice(6)} progresso={progresso} />
  else if (rota === '/glossario') pg = <Glossario />
  else if (rota === '/progresso') pg = <Progresso progresso={progresso} />
  else if (rota === '/anatomia') pg = <Anatomia />
  else if (rota.startsWith('/laboratorio')) pg = <Laboratorio inicial={rota.split('/')[2]} />
  else if (rota.startsWith('/simuladores')) pg = <Simuladores inicial={rota.split('/')[2]} />
  else if (rota === '/jdm') pg = <GaragemJDM />
  else if (rota.startsWith('/diagnostico')) pg = <Diagnostico key={rota} cenario={rota.split('/')[2]} />
  else if (rota === '/questionarios') pg = <Questionarios progresso={progresso} />
  else if (rota === '/config') pg = <Config progresso={progresso} />
  else pg = <EmBreve nome={(itens.find(i => i[0] === rota) || [0, 'Página não encontrada'])[1]} />
  const navRota = rota.startsWith('/aula/') ? '/trilhas' : rota.startsWith('/diagnostico') ? '/diagnostico' : rota.startsWith('/laboratorio') ? '/laboratorio' : rota.startsWith('/simuladores') ? '/simuladores' : rota
  return <div className="app"><Sidebar rota={navRota} progresso={progresso} /><main><div key={rota} className="pg-anim"><ErroPagina key={rota}>{pg}</ErroPagina></div></main></div>
}
