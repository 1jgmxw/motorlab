import { Fluxo, FluxoDefs } from './Fluxo.jsx'
import { fmt } from '../utils/formatar.js'
// Limites didáticos em relação ao valor estequiométrico (lambda = AFR / referência).
export const zonaDe = lambda => (lambda < 0.92 ? 'rica' : lambda > 1.05 ? 'pobre' : 'esteq')
export function RegulaMistura({ afr, referencia, min, max }) {
  const a = referencia * 0.92, b = referencia * 1.05, pct = v => ((v - min) / (max - min)) * 100, pos = Math.min(100, Math.max(0, pct(afr))), z = zonaDe(afr / referencia)
  return (<div className="regua-wrap" role="img" aria-label={`Escala de mistura: AFR ${fmt(afr)} para 1, mistura ${z === 'rica' ? 'rica' : z === 'pobre' ? 'pobre' : 'próxima da estequiométrica'}`}>
    <div className="regua-val" style={{ left: pos + '%' }}>{fmt(afr)}:1</div>
    <div className="regua"><i style={{ width: pct(a) + '%', background: '#d99a2b' }} /><i style={{ width: pct(b) - pct(a) + '%', background: '#4caf50' }} /><i style={{ flex: 1, background: '#4aa3df' }} /></div>
    <b className="regua-ref" style={{ left: pct(referencia) + '%' }} /><div className="regua-marc" style={{ left: pos + '%' }} />
    <div className="regua-rot">
      <span className={z === 'rica' ? 'on' : ''} style={{ left: pct(a) / 2 + '%' }}>Rica<br />mais combustível</span>
      <span className={z === 'esteq' ? 'on' : ''} style={{ left: (pct(a) + pct(b)) / 2 + '%' }}>Estequiométrica<br />ref. {fmt(referencia)}:1</span>
      <span className={z === 'pobre' ? 'on' : ''} style={{ left: (pct(b) + 100) / 2 + '%' }}>Pobre<br />mais ar</span></div>
  </div>)
}
const CH = { rica: { rx: 36, ry: 38, c1: '#E53935', c2: '#ff8a3d', c3: '#ffcf6b', fuligem: 7 }, esteq: { rx: 32, ry: 32, c1: '#ff8a3d', c2: '#ffcf6b', c3: '#6cc4ff', fuligem: 0 }, pobre: { rx: 24, ry: 22, c1: '#ffcf6b', c2: '#fff0b8', c3: '#ffffff', fuligem: 0 } }
const FULIGEM = [[272, 70], [282, 92], [268, 122], [210, 64], [205, 122], [246, 52], [282, 112]]
// Espessura do fluxo de combustível proporcional à quantidade relativa à referência (ar fixo).
export function EsquemaMistura({ afr, referencia, zona }) {
  const rel = referencia / afr, f = CH[zona], cy = 135 - f.ry
  return (<svg className="esq" viewBox="0 0 300 180" role="img" aria-label={`Esquema ilustrativo: combustível a ${Math.round(rel * 100)}% da quantidade de referência, mistura ${zona === 'rica' ? 'rica, com fuligem' : zona === 'pobre' ? 'pobre, com mais calor' : 'de referência'}`}>
    <defs><FluxoDefs /></defs>
    <rect x="190" y="40" width="100" height="110" rx="10" fill="#14171c" stroke="#6b727e" strokeWidth="2" />
    <Fluxo tipo="ar" d="M12 58 H150 Q180 58 192 78" n={6} dur={2.4} w={6} r={3.4} /><Fluxo tipo="comb" d="M12 122 H150 Q180 122 192 102" n={4} dur={2.4} w={3 + 5 * rel} r={2 + 1.6 * rel} />
    <text x="14" y="46" fontSize="11" fill="#6cc4ff">Ar</text><text x="14" y="146" fontSize="11" fill="#d99a2b">Combustível</text>
    <g className="chama"><ellipse cx="240" cy={cy} rx={f.rx} ry={f.ry} fill={f.c1} opacity=".85" /><ellipse cx="240" cy={cy + 4} rx={f.rx * 0.65} ry={f.ry * 0.65} fill={f.c2} opacity=".9" /><ellipse cx="240" cy={cy + 8} rx={f.rx * 0.3} ry={f.ry * 0.35} fill={f.c3} /></g>
    {FULIGEM.slice(0, f.fuligem).map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="2.8" fill="#0b0d10" stroke="#5a616d" />)}
    {zona === 'pobre' && <g className="pulso" fill="none" stroke="#E53935" strokeWidth="2" strokeLinecap="round">{[205, 225, 245, 265].map(x => <path key={x} d={`M${x} 32 q4 -6 8 0 t8 0`} />)}</g>}
    <text x="240" y="168" textAnchor="middle" fontSize="10" fill="#92969E">Câmara de combustão (ilustração)</text>
  </svg>)
}
