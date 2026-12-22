const pt = (a, r) => [100 + r * Math.cos((a * Math.PI) / 180), 100 + r * Math.sin((a * Math.PI) / 180)]
const arco = (a0, a1, r) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}` }
// Faixas ilustrativas de rotação (variam de motor para motor).
export const ZONAS_RPM = [[0, 1500, '#4aa3df', 'Marcha lenta e giro baixo'], [1500, 4500, '#8b919c', 'Uso do dia a dia'], [4500, 8000, '#E53935', 'Faixa alta']]
const ang = v => 150 + (v / 8000) * 240
export function Tacometro({ rpm }) {
  return (<svg className="medidor tacometro" viewBox="0 0 200 150" role="img" aria-label={`Tacômetro ilustrativo marcando ${rpm} RPM`}>
    {ZONAS_RPM.map(([a, b, c]) => <path key={a} d={arco(ang(a), ang(b), 78)} fill="none" stroke={c} strokeWidth="9" opacity=".9" />)}
    {Array.from({ length: 9 }, (_, i) => { const [x0, y0] = pt(ang(i * 1000), 66), [x1, y1] = pt(ang(i * 1000), 72), [tx, ty] = pt(ang(i * 1000), 56)
      return <g key={i}><line className="tk mj" x1={x0} y1={y0} x2={x1} y2={y1} /><text x={tx} y={ty + 3} textAnchor="middle" fontSize="8" fill="#92969E">{i}</text></g> })}
    <g style={{ transformOrigin: '100px 100px', transform: `rotate(${ang(rpm)}deg)`, transition: 'transform .25s' }}><line x1="100" y1="100" x2="158" y2="100" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></g>
    <circle cx="100" cy="100" r="6" fill="#E53935" /><circle cx="100" cy="100" r="2.5" fill="#101216" />
    <text className="valor" x="100" y="134" textAnchor="middle">{rpm}</text><text className="leg" x="100" y="146" textAnchor="middle">RPM (escala em milhares)</text>
  </svg>)
}
const X0 = 48, X1 = 304, Y0 = 172, Y1 = 14
const px = v => X0 + (v / 8000) * (X1 - X0), py = v => Y0 - (v / 500) * (Y0 - Y1)
// Retângulo torque x giro: sua área representa a potência. A curva azul mostra outras combinações com a mesma potência.
export function GraficoPotencia({ t, r, onPick, curvaTorque = null }) {
  const kw = (t * r) / 9550, curva = []
  for (let rp = 1000; rp <= 8000; rp += 100) { const tq = (kw * 9550) / rp; if (tq <= 500) curva.push(`${curva.length ? 'L' : 'M'}${px(rp)} ${py(tq)}`) }
  const pick = e => { const b = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 320, y = ((e.clientY - b.top) / b.height) * 210
    onPick(Math.min(500, Math.max(50, Math.round((((Y0 - y) / (Y0 - Y1)) * 500) / 5) * 5)), Math.min(8000, Math.max(1000, Math.round((((x - X0) / (X1 - X0)) * 8000) / 100) * 100))) }
  const w = px(r) - X0, h = Y0 - py(t)
  const pathTorque = curvaTorque ? curvaTorque.map(([rp, tq], idx) => `${idx ? 'L' : 'M'}${px(rp)} ${py(tq)}`).join(' ') : null
  return (<svg className="graf" viewBox="0 0 320 210" role="img" aria-label={`Gráfico de torque por giro: ${t} newton-metro a ${r} RPM. A área do retângulo representa a potência`}
    onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); pick(e) }} onPointerMove={e => e.buttons === 1 && pick(e)}>
    {[0, 2000, 4000, 6000, 8000].map(v => <g key={v}><line x1={px(v)} x2={px(v)} y1={Y1} y2={Y0} stroke="#2d323b" /><text x={px(v)} y={Y0 + 12} textAnchor="middle">{v}</text></g>)}
    {[0, 100, 200, 300, 400, 500].map(v => <g key={v}><line x1={X0} x2={X1} y1={py(v)} y2={py(v)} stroke="#2d323b" /><text x={X0 - 5} y={py(v) + 3} textAnchor="end">{v}</text></g>)}
    <text x={X0} y="9">Torque (N·m)</text><text x={X1} y="205" textAnchor="end">Giro (RPM)</text>
    <path d={curva.join(' ')} fill="none" stroke="#4aa3df" strokeWidth="1.8" strokeDasharray="5 4" />
    {pathTorque && <path d={pathTorque} fill="none" stroke="#d99a2b" strokeWidth="2.4" />}
    <rect x={X0} y={py(t)} width={w} height={h} fill="#E53935" fillOpacity=".24" stroke="#E53935" strokeWidth="1.5" />
    {w > 110 && h > 38 && <text x={X0 + w / 2} y={py(t) + h / 2 + 3} textAnchor="middle" style={{ fill: '#F5F5F5', fontSize: 11 }}>área = potência</text>}
    <circle cx={px(r)} cy={py(t)} r="5.5" fill="#fff" stroke="#E53935" strokeWidth="2.5" />
  </svg>)
}
