import { useEffect, useState } from 'react'
// Marcador de progresso em forma de conta-giros: 0% a 100% ocupa 240 graus.
const pt = (a, r) => [100 + r * Math.cos(a * Math.PI / 180), 100 + r * Math.sin(a * Math.PI / 180)]
const arco = (a0, a1, r) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}` }
export default function Medidor({ pct }) {
  const [v, setV] = useState(0)
  useEffect(() => { const t = setTimeout(() => setV(pct), 200); return () => clearTimeout(t) }, [pct])
  return (<svg className="medidor" viewBox="0 0 200 165" role="img" aria-label={`Progresso geral: ${pct}%`}>
    <path className="trilho" d={arco(150, 390, 78)} />
    <path className="ativo" d={arco(150, 390, 78)} pathLength="100" strokeDasharray={`${v} 100`} />
    {Array.from({ length: 21 }, (_, i) => { const [x0, y0] = pt(150 + i * 12, 62), [x1, y1] = pt(150 + i * 12, i % 5 ? 67 : 71)
      return <line key={i} className={'tk' + (i % 5 ? '' : ' mj')} x1={x0} y1={y0} x2={x1} y2={y1} /> })}
    <g className="agulha" style={{ transformOrigin: '100px 100px', transform: `rotate(${150 + v * 2.4}deg)` }}><line className="agulha" x1="100" y1="100" x2="152" y2="100" style={{ transition: 'none' }} /></g>
    <circle cx="100" cy="100" r="7" fill="#E53935" /><circle cx="100" cy="100" r="3" fill="#101216" />
    <text className="valor" x="100" y="138" textAnchor="middle">{pct}%</text>
    <text className="leg" x="100" y="152" textAnchor="middle">do curso concluído</text>
  </svg>)
}
