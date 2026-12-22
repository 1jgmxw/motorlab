import { useState } from 'react'
import { Clock, Flame, Target, CircleCheck, RotateCw, Wind, Gauge, Droplets, Lightbulb } from 'lucide-react'
import { resumo, sequencia, aproveitamento, formatarTempo } from '../utils/progresso.js'
import { modulos, todasAulas } from '../data/modules.js'
import { conteudo } from '../data/conteudo.js'
import { componentes } from '../data/componentes.js'
import Medidor from '../components/Medidor.jsx'
import MotorSVG from '../components/MotorSVG.jsx'
import { useAnimacao } from '../utils/useAnimacao.js'
import BarraProgresso from '../components/BarraProgresso.jsx'
const curiosidades = [
 { t: 'Só um tempo gera trabalho', x: 'No ciclo de quatro tempos, apenas a expansão após a combustão empurra o pistão com força. Nos outros três tempos o motor usa energia acumulada, em parte guardada pelo volante.' },
 { t: 'Turbo: energia que seria desperdiçada', x: 'O turbocompressor usa os gases de escape para girar uma turbina, que aciona um compressor e empurra mais ar para o motor. Mais ar permite queimar mais combustível.' },
 { t: 'cv não é kW', x: 'Um cavalo-vapor (cv) equivale a cerca de 0,7355 kW. Por isso um motor de 100 kW tem aproximadamente 136 cv.' },
 { t: 'Etanol pede mais combustível', x: 'A proporção ar-combustível estequiométrica da gasolina pura é de cerca de 14,7:1; a do etanol fica em torno de 9:1. Por isso a ECU de um carro flex ajusta a injeção ao combustível usado.' },
 { t: 'Frear também gera energia', x: 'Em um híbrido, a frenagem regenerativa usa o motor elétrico como gerador e guarda na bateria energia que seria perdida em calor nos freios.' },
 { t: 'Metade do atrito está no pistão', x: 'Segundo uma revisão técnica de 2016, o conjunto do pistão (anéis, saia e pino) responde por cerca de metade de todo o atrito do motor.' },
 { t: 'Diesel sem faísca', x: 'No diesel, só ar é comprimido. O combustível injetado se inflama pelo calor da compressão, por isso não há vela de ignição para provocar a queima.' },
 { t: 'Temperatura de trabalho', x: 'Um motor refrigerado a líquido costuma trabalhar com o líquido entre 80 e 90 °C, controlado pela válvula termostática.' },
]
const experiencias = [
 ['/laboratorio', RotateCw, 'Ciclo de quatro tempos', 'Otto e Diesel, passo a passo com pressão, temperatura e válvulas.'],
 ['/laboratorio/turbo', Wind, 'Turbocompressor e Intercooler', 'Veja os gases girarem a turbina, a wastegate atuar e o ar esfriar.'],
 ['/simuladores/potencia', Gauge, 'Torque, potência e RPM', 'Compare cálculo livre com curvas reais de motor aspirado e turbo.'],
 ['/simuladores/cilindrada', Droplets, 'Cilindrada, AFR e Compressão', 'Explore diâmetro × curso, taxa de compressão e mistura ar-combustível.'],
]
export default function Dashboard({ progresso }) {
  const { feitas, notas, ultima, dias, tempo } = progresso.p
  const r = resumo(feitas), ap = aproveitamento(notas), seq = sequencia(dias)
  const acessou = todasAulas.find(a => a.id === ultima)
  const aula = acessou || todasAulas[0]
  const mod = modulos.find(m => m.id === aula.moduloId), nMod = r.stat(mod), feita = feitas[aula.id]
  const prox = todasAulas.slice(todasAulas.indexOf(aula) + 1).find(a => conteudo[a.id])
  const [c, setC] = useState(new Date().getDate() % curiosidades.length)
  const [phi, setPhi] = useState(270)
  useAnimacao(!window.matchMedia('(prefers-reduced-motion: reduce)').matches, 0.5, d => setPhi(p => (p + d) % 720))
  const inds = [
    [Clock, 'Tempo de estudo', formatarTempo(tempo), 'com aulas abertas'],
    [Flame, 'Sequência', `${seq} ${seq === 1 ? 'dia' : 'dias'}`, 'dias seguidos estudando'],
    [Target, 'Aproveitamento', ap ? ap.pct + '%' : '—', ap ? `${ap.ac} de ${ap.tot} questões certas` : 'responda um questionário'],
    [CircleCheck, 'Aulas concluídas', `${r.ok}/${r.total}`, `${r.concluidos} módulos concluídos`],
  ]
  return (<>
    <section className="hero">
      <Medidor pct={r.pct} />
      <div><h1>Bem-vindo ao MotorLab</h1><p className="sub" style={{ margin: 0 }}>Aprenda mecânica e tecnologia automotiva, passo a passo.</p>
        <div className="retomar">
          <b>{acessou ? 'Continue de onde parou' : 'Comece por aqui'}</b>
          <span>{aula.titulo}</span>
          <span className="sub peq">{mod.titulo}. {feita ? 'Aula concluída.' : acessou ? 'Aula em andamento.' : 'Primeira aula do curso.'}</span>
          <BarraProgresso pct={Math.round(nMod / mod.aulas.length * 100)} />
          <span className="sub peq">{nMod} de {mod.aulas.length} aulas deste módulo concluídas</span>
          <div className="acoes">
            <a className="btn" href={'#/aula/' + aula.id}>{feita ? 'Revisar aula' : acessou ? 'Retomar aula' : 'Começar'}</a>
            {feita && prox && <a className="btn alt" href={'#/aula/' + prox.id}>Próxima: {prox.titulo}</a>}
          </div></div></div>
    </section>
    <div className="inds">{inds.map(([Icone, rot, v, sub]) => <div className="ind" key={rot}><Icone size={26} /><div><b>{v}</b><span>{rot}</span><small>{sub}</small></div></div>)}</div>
    <div className="cab"><h2>Progresso por módulo</h2><a className="lk" href="#/trilhas">Ver trilhas</a></div>
    <div className="mods">{modulos.map((m, i) => { const n = r.stat(m), alvo = m.aulas.find(a => !feitas[a.id] && conteudo[a.id])
      return <a key={m.id} href={alvo ? '#/aula/' + alvo.id : '#/trilhas'}><span>{i + 1}. {m.titulo}</span><span className="sub">{n}/{m.aulas.length}</span><BarraProgresso pct={Math.round(n / m.aulas.length * 100)} /></a> })}</div>
    <div className="duas">
      <section><div className="cab"><h2>Laboratório</h2><a className="lk" href="#/laboratorio">Abrir laboratório</a></div>
        <div className="etapas" style={{ marginBottom: 12 }}>{[['Admissão','var(--blue)'],['Compressão','var(--amber)'],['Combustão','var(--red)'],['Escape','#b8bcc6']].map(([n, cor]) => <span key={n} style={{ borderColor: cor }}>{n}</span>)}</div>
        <div className="labgrid">{experiencias.map(([to, Icone, t, d]) => to
          ? <a key={t} className="tile" href={'#' + to}><Icone size={22} /><b>{t}</b><p>{d}</p></a>
          : <div key={t} className="tile off"><Icone size={22} /><b>{t}</b><p>{d}</p><span className="pill">Em desenvolvimento</span></div>)}</div></section>
      <section><h2>Anatomia do motor</h2>
        <a className="anat" href="#/anatomia"><div><MotorSVG phi={phi} interativo={false} vb="50 0 260 395" /></div><div><p style={{ marginTop: 0 }}>Explore {componentes.length} componentes em 3D interativo ou em corte animado. Abra a tampa, veja de cima e descubra o que cada peça faz.</p><span className="btn">Explorar anatomia 3D</span></div></a></section>
    </div>
    <h2>Curiosidades automotivas</h2>
    <div className="curio"><Lightbulb size={24} /><div><h3>{curiosidades[c].t}</h3><p>{curiosidades[c].x}</p>
      <button className="btn alt" onClick={() => setC((c + 1) % curiosidades.length)}>Outra curiosidade ({c + 1}/{curiosidades.length})</button></div></div>
    <p className="sub peq" style={{ marginTop: 22 }}>Também: <a className="lk" href="#/glossario">Glossário</a> e <a className="lk" href="#/progresso">Meu progresso</a>.</p>
  </>)
}
