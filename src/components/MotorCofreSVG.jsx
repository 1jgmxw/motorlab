import { cofre } from '../data/cofre.js'
import { Fluxo, FluxoDefs } from './Fluxo.jsx'
const XS = [190, 230, 270, 310]
const tubo = (d, w = 12, cor = '#6b727e') => <><path d={d} fill="none" stroke="#0b0d10" strokeWidth={w + 4} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={cor} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></>
export default function MotorCofreSVG({ sel, hov, onSel, onHov, fluxos }) {
  const alvo = hov || sel, n = id => cofre.findIndex(c => c.id === id) + 1
  const p = id => ({ className: 'peca' + (sel === id ? ' sel' : '') + (hov === id && sel !== id ? ' hov' : ''), role: 'button', tabIndex: 0, 'aria-label': cofre.find(c => c.id === id).nome,
    style: { opacity: sel && sel !== id ? 0.5 : 1 }, onClick: () => onSel(id), onKeyDown: e => (e.key === 'Enter' || e.key === ' ') && onSel(id),
    onMouseEnter: () => onHov(id), onMouseLeave: () => onHov(null), onFocus: () => onHov(id), onBlur: () => onHov(null) })
  const badge = (id, x, y) => <g pointerEvents="none"><circle cx={x} cy={y} r="9" fill="#E53935" stroke="#0b0d10" /><text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{n(id)}</text></g>
  const parafuso = (x, y) => <circle key={x + '-' + y} cx={x} cy={y} r="2.8" fill="#0b0d10" stroke="#6b727e" />
  return (<svg viewBox="0 0 520 390" style={{ width: '100%', display: 'block' }} role="group" aria-label="Vista de cima do cofre do motor">
    <defs><linearGradient id="gf" x1="0" x2="1"><stop offset="0" stopColor="#353b44" /><stop offset=".5" stopColor="#252a31" /><stop offset="1" stopColor="#30363e" /></linearGradient><FluxoDefs /></defs>
    <rect x="6" y="6" width="508" height="364" rx="24" fill="#14171c" stroke="#333842" strokeDasharray="6 6" />
    <g {...p('arrefecimento')}>
      {tubo('M58 118 H150', 10, '#3f4752')}{tubo('M58 262 H150', 10, '#3f4752')}
      {[[142, 111], [142, 255], [60, 111], [60, 255]].map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width="5" height="14" fill="#6b727e" />)}
      <rect className="fx" x="22" y="84" width="38" height="16" rx="4" /><rect className="fx" x="22" y="280" width="38" height="16" rx="4" /><rect x="28" y="78" width="14" height="7" rx="2" fill="#4a515c" />
      <rect className="fx" x="24" y="100" width="34" height="180" />{Array.from({ length: 22 }, (_, i) => <line key={i} x1="26" x2="56" y1={104 + i * 8} y2={104 + i * 8} stroke="#4a515c" />)}
      <rect x="54" y="148" width="76" height="84" rx="14" fill="#14171c" stroke="#4a515c" strokeWidth="2" /><circle cx="92" cy="190" r="36" fill="#0b0d10" stroke="#3a424d" />
      <g className={fluxos ? 'gira' : ''} style={{ transformOrigin: '92px 190px' }}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="92" cy="170" rx="8" ry="17" fill="#6b727e" stroke="#0b0d10" transform={`rotate(${a} 92 190)`} />)}</g>
      <circle cx="92" cy="190" r="8" fill="#101216" stroke="#92969E" strokeWidth="2" />{badge('arrefecimento', 41, 70)}
    </g>
    <g {...p('escape')}>
      {tubo('M260 292 V345 H505', 14)}{XS.map(x => <g key={x}>{tubo(`M${x} 262 V292`, 9)}</g>)}{tubo('M190 292 H310', 12)}
      <rect className="fx" x="165" y="262" width="170" height="8" />{[172, 200, 228, 256, 284, 312, 328].map(x => parafuso(x, 266))}
      <rect className="fx" x="330" y="329" width="62" height="32" rx="14" />{[342, 352, 362, 372, 382].map(x => <line key={x} x1={x} x2={x} y1="334" y2="356" stroke="#4a515c" strokeWidth="2" />)}
      <rect x="256" y="318" width="8" height="12" fill="#d99a2b" stroke="#0b0d10" /><path d="M260 318 Q230 308 222 296" fill="none" stroke="#92969E" strokeWidth="1.5" />{badge('escape', 172, 304)}
    </g>
    <g {...p('motor')}>
      <rect className="fx" x="150" y="110" width="210" height="160" rx="8" /><rect x="165" y="125" width="170" height="130" rx="6" fill="#1b1f25" stroke="#4a515c" strokeWidth="1.5" />
      {[[171, 131], [329, 131], [171, 249], [329, 249]].map(([x, y]) => parafuso(x, y))}
      {XS.map((x, i) => <g key={x}><rect x={x - 9} y="146" width="18" height="14" rx="3" fill="#101216" stroke="#6b727e" /><circle cx={x} cy="196" r="17" fill="#101216" stroke="#92969E" strokeWidth="1.5" /><text x={x} y="201" textAnchor="middle" fontSize="12" fontWeight="700" fill="#F5F5F5">C{i + 1}</text></g>)}
      <circle cx="322" cy="138" r="7" fill="#d99a2b" stroke="#0b0d10" strokeWidth="1.5" /><path d="M318 138 H326 M322 134 V142" stroke="#0b0d10" /><text x="322" y="156" textAnchor="middle" fontSize="9" fill="#d99a2b">óleo</text>{badge('motor', 156, 118)}
    </g>
    <g {...p('admissao')}>
      {tubo('M214 36 H250', 14)}<rect className="fx" x="250" y="16" width="110" height="40" rx="8" />{[262, 270, 278, 286, 294, 302, 310, 318, 326, 334, 342].map(x => <line key={x} x1={x} x2={x} y1="22" y2="50" stroke="#4a515c" />)}
      <rect x="248" y="30" width="4" height="12" fill="#6b727e" /><rect x="358" y="30" width="4" height="12" fill="#6b727e" />
      <rect className="fx" x="294" y="56" width="36" height="16" rx="3" /><path d="M299 59 L325 69" stroke="#e7eaee" strokeWidth="2.5" /><circle cx="312" cy="64" r="3" fill="#0b0d10" stroke="#e7eaee" />
      <rect className="fx" x="165" y="70" width="170" height="34" rx="10" />{XS.map(x => <g key={x}><rect className="fx" x={x - 6} y="100" width="12" height="16" /><rect className="fx" x={x - 10} y="112" width="20" height="4" /></g>)}{badge('admissao', 262, 28)}
    </g>
    <g {...p('distribuicao')}>
      <rect className="fx" x="360" y="125" width="36" height="130" rx="8" />{[[366, 131], [390, 131], [366, 249], [390, 249]].map(([x, y]) => parafuso(x, y))}
      <path d="M367 152 V228 M389 152 V228" stroke="#0b0d10" strokeWidth="4" strokeDasharray="3 2" />
      <circle cx="378" cy="152" r="11" fill="#1b1f25" stroke="#d99a2b" strokeWidth="2" /><circle cx="378" cy="152" r="4" fill="#6b727e" /><path d="M378 140 V146" stroke="#E53935" strokeWidth="2" />
      <circle cx="378" cy="228" r="15" fill="#1b1f25" stroke="#d99a2b" strokeWidth="2" /><circle cx="378" cy="228" r="5" fill="#6b727e" /><path d="M378 211 V218" stroke="#E53935" strokeWidth="2" />
      <circle cx="378" cy="190" r="6" fill="#6b727e" stroke="#0b0d10" />{badge('distribuicao', 394, 118)}
    </g>
    <g {...p('eletrica')}>
      <path d="M453 16 Q404 6 404 60 V240 L420 258" fill="none" stroke="#E53935" strokeWidth="3" strokeLinecap="round" /><path d="M420 256 L390 238" stroke="#0b0d10" strokeWidth="3" />
      <circle className="fx" cx="440" cy="262" r="22" />{[0, 60, 120, 180, 240, 300].map(a => <line key={a} x1={440 + 15 * Math.cos(a * Math.PI / 180)} y1={262 + 15 * Math.sin(a * Math.PI / 180)} x2={440 + 20 * Math.cos(a * Math.PI / 180)} y2={262 + 20 * Math.sin(a * Math.PI / 180)} stroke="#4a515c" strokeWidth="2" />)}
      <circle cx="440" cy="262" r="11" fill="#1b1f25" stroke="#92969E" strokeWidth="2" /><circle cx="440" cy="262" r="4" fill="#6b727e" />
      <rect className="fx" x="440" y="24" width="62" height="40" rx="4" /><rect x="446" y="16" width="14" height="8" rx="2" fill="#E53935" /><rect x="486" y="16" width="14" height="8" rx="2" fill="#92969E" />
      <text x="453" y="50" textAnchor="middle" fontSize="18" fontWeight="700" fill="#F5F5F5">+</text><text x="493" y="50" textAnchor="middle" fontSize="18" fontWeight="700" fill="#F5F5F5">−</text>{badge('eletrica', 436, 26)}
    </g>
    <g {...p('reservatorios')}>
      <rect x="420" y="100" width="44" height="54" rx="6" fill="#14171c" stroke="#6b727e" strokeWidth="2" /><rect x="423" y="122" width="38" height="29" rx="3" fill="#3f7fb0" fillOpacity=".55" /><path d="M420 112 H430 M420 138 H430" stroke="#F5F5F5" strokeWidth="1.5" /><rect x="432" y="93" width="20" height="8" rx="2" fill="#4a515c" stroke="#0b0d10" />
      <rect x="420" y="170" width="44" height="48" rx="6" fill="#14171c" stroke="#6b727e" strokeWidth="2" /><rect x="423" y="190" width="38" height="25" rx="3" fill="#4aa3df" fillOpacity=".35" /><rect x="432" y="164" width="20" height="8" rx="2" fill="#4a515c" stroke="#0b0d10" />
      <path d="M348 108 V126" stroke="#d99a2b" strokeWidth="3" /><circle cx="348" cy="100" r="6" fill="none" stroke="#d99a2b" strokeWidth="3" />{badge('reservatorios', 442, 86)}
    </g>
    {fluxos && <g>
      <Fluxo tipo="ar" d="M12 36 H312 V87 H172" n={9} dur={5} /><Fluxo tipo="ar" d="M190 90 V126" n={2} dur={1.6} /><Fluxo tipo="ar" d="M230 90 V126" n={2} dur={1.6} /><Fluxo tipo="ar" d="M270 90 V126" n={2} dur={1.6} /><Fluxo tipo="ar" d="M310 90 V126" n={2} dur={1.6} />
      <Fluxo tipo="agua" d="M150 118 H41 V262 H150" n={9} dur={5} />
      {XS.map(x => <Fluxo key={x} tipo="gas" d={`M${x} 268 V292 H260 V345 H330`} n={3} dur={3} w={4} />)}<Fluxo tipo="gas" d="M392 345 H505" n={3} dur={2} w={4} /></g>}
    <text x="14" y="382" fontSize="12" fill="#F5F5F5">{alvo ? n(alvo) + '. ' + cofre.find(c => c.id === alvo).nome : 'Passe o mouse ou clique em um conjunto'}</text>
    <text x="506" y="382" fontSize="11" fill="#92969E" textAnchor="end">frente do carro à esquerda</text>
  </svg>)
}
