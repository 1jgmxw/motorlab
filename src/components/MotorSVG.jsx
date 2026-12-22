import { componentes } from '../data/componentes.js'
import { Fluxo, FluxoDefs } from './Fluxo.jsx'
export const R = 28, L = 152, CY = 350
// Cinemática simplificada biela-manivela. phi = ângulo do ciclo de 4 tempos (0 a 720 graus), PMS em 0.
export function geom(phi) {
  const th = ((phi % 360) * Math.PI) / 180
  const px = 180 + R * Math.sin(th), py = CY - R * Math.cos(th)
  const yp = py - Math.sqrt(L * L - (px - 180) ** 2)
  return { th: phi % 360, py, yp, beta: (-Math.atan2(px - 180, py - yp) * 180) / Math.PI }
}
const lift = (phi, ini) => { const a = (((phi - ini) % 720) + 720) % 720; return a <= 180 ? Math.sin((Math.PI * a) / 180) * 8 : 0 }
const MOVEIS = ['pistao', 'aneis', 'biela', 'virabrequim']
const LUB = ['pistao', 'aneis', 'biela', 'virabrequim', 'comando', 'valvulas']
const nome = id => componentes.find(c => c.id === id).nome
export const FASES = [['Admissão', '#4aa3df'], ['Compressão', '#d99a2b'], ['Combustão e expansão', '#E53935'], ['Exaustão', '#b8bcc6']]
const PORTA_ADM = 'M14 64 L70 70 Q125 76 160 112 V122', PORTA_ESC = 'M200 122 V112 Q235 76 290 72 L318 66', JATO = 'M119 83 Q140 98 158 112', JATO_DIESEL = 'M180 116 L160 144 M180 116 L180 148 M180 116 L200 144'

export default function MotorSVG({
  phi = 270, modo = 'completo', sel = null, hov = null, relIds = [], certa = null,
  rotulos = false, interativo = true, onSel = () => {}, onHov = () => {}, vb = '0 0 460 424', hud = false, diesel = false
}) {
  const g = geom(phi), yp = g.yp, adm = lift(phi, 0), esc = lift(phi, 540), flx = modo === 'fluxos', ciclo = hud && !flx
  const ch = phi >= 360 && phi < 490 ? 1 - (phi - 360) / 130 : 0
  const compGlow = phi >= 180 && phi < 360 ? ((phi - 180) / 180) * 0.42 : 0
  const admGlow = phi >= 0 && phi < 180 ? Math.sin((phi / 180) * Math.PI) * 0.24 : 0
  const escGlow = phi >= 540 && phi < 720 ? Math.sin(((phi - 540) / 180) * Math.PI) * 0.2 : 0
  const sparkDist = Math.min(Math.abs(phi - 360), Math.abs(phi - 360 + 720))
  const faisca = !diesel && sparkDist < 15 ? 1 - sparkDist / 15 : 0
  const jatoDiesel = diesel && phi >= 348 && phi <= 395 ? Math.sin(((phi - 348) / 47) * Math.PI) : 0

  const alvo = hov || sel
  const op = id => modo === 'movel' ? (MOVEIS.includes(id) ? 1 : 0.2) : flx ? 0.42 : sel && id !== sel && !relIds.includes(id) ? 0.5 : 1
  const p = id => !interativo ? { style: { opacity: op(id) } } : ({
    className: 'peca' + (sel === id ? ' sel' : '') + (hov === id && sel !== id ? ' hov' : '') + (sel && relIds.includes(id) ? (LUB.includes(id) && LUB.includes(sel) ? ' rel-a' : ' rel-b') : '') + (modo === 'movel' && MOVEIS.includes(id) ? ' dest' : '') + (certa === id ? ' certa' : ''),
    role: 'button', tabIndex: 0, 'aria-label': nome(id), style: { opacity: op(id) },
    onClick: () => onSel(id), onKeyDown: e => (e.key === 'Enter' || e.key === ' ') && onSel(id),
    onMouseEnter: () => onHov(id), onMouseLeave: () => onHov(null), onFocus: () => onHov(id), onBlur: () => onHov(null)
  })
  const rot = [['vela',186,16,14],['comando',211,26,34],['cabecote',270,70,58],['valvulas',212,100,82],['injetor',108,75,106],['bloco',285,200,150],['aneis',221,yp - 17,192],['pistao',220,yp + 12,226],['biela',187,(yp + g.py) / 2,270],['virabrequim',206,350,322],['carter',290,352,366]]
  const pms = geom(0).yp - 42, pmi = geom(180).yp - 42, fase = Math.floor((phi % 720) / 180) % 4, top = 108, bot = yp - 42, fry = Math.max(6, (bot - top) / 2 + 6)
  const camH = Math.max(8, bot - 118)

  return (<svg viewBox={vb} style={{ width: '100%', display: 'block' }} role={interativo ? 'group' : 'img'} aria-label="Corte esquemático de um cilindro do motor">
    <defs>
      <linearGradient id="gf" x1="0" x2="1"><stop offset="0" stopColor="#353b44" /><stop offset=".5" stopColor="#252a31" /><stop offset="1" stopColor="#30363e" /></linearGradient>
      <linearGradient id="gv" x1="0" x2="1"><stop offset="0" stopColor="#d5d9e0" /><stop offset=".5" stopColor="#8f96a1" /><stop offset="1" stopColor="#bfc5ce" /></linearGradient>
      <linearGradient id="gm" x1="0" x2="1"><stop offset="0" stopColor="#5b626e" /><stop offset=".5" stopColor="#383e48" /><stop offset="1" stopColor="#4d535e" /></linearGradient>
      <linearGradient id="gp" x1="0" x2="1"><stop offset="0" stopColor="#c3c8d0" /><stop offset=".5" stopColor="#858b95" /><stop offset="1" stopColor="#aab0b9" /></linearGradient>
      <linearGradient id="gc" x1="0" x2="1"><stop offset="0" stopColor="#f0f0f0" /><stop offset="1" stopColor="#b9b9b9" /></linearGradient>
      <linearGradient id="go" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d99a2b" /><stop offset="1" stopColor="#8f600f" /></linearGradient>
      <pattern id="hach" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#000" strokeWidth="2" opacity=".32" /></pattern>
      <FluxoDefs />
    </defs>

    <g {...p('carter')}>
      <rect className="fx" x="64" y="296" width="232" height="8" /><path className="fx" d="M70 304 H290 V340 Q290 382 248 382 H112 Q70 382 70 340 Z" />
      <path d="M70 304 H290 V340 Q290 382 248 382 H112 Q70 382 70 340 Z" fill="url(#hach)" pointerEvents="none" />
      <path d="M80 346 H280 V342 Q280 374 248 374 H112 Q80 374 80 342 Z" fill="url(#go)" opacity=".65" pointerEvents="none" /><rect className="bolt" x="150" y="381" width="14" height="5" />
    </g>

    <g {...p('bloco')}>
      <rect className="fx" x="70" y="120" width="220" height="180" /><rect x="70" y="120" width="220" height="180" fill="url(#hach)" pointerEvents="none" />
      <rect className="w" x="112" y="128" width="20" height="150" rx="4" /><rect className="w" x="228" y="128" width="20" height="150" rx="4" />
      <rect className="d" x="135" y="120" width="90" height="180" /><rect x="135" y="120" width="90" height="180" fill="none" stroke="#6b727e" strokeWidth="1.5" pointerEvents="none" />
      {[[84,140],[84,200],[84,260],[276,140],[276,200],[276,260]].map(([x, y]) => <circle key={x + '-' + y} className="bolt" cx={x} cy={y} r="4" />)}
    </g>

    <g {...p('cabecote')}>
      <rect className="fx" x="70" y="50" width="220" height="70" /><rect x="70" y="50" width="220" height="70" fill="url(#hach)" pointerEvents="none" /><path className="d" d="M135 120 Q180 98 225 120 Z" />
      <path d="M70 72 Q125 76 160 106" fill="none" stroke="#0b0d10" strokeWidth="14" strokeLinecap="round" /><path d="M290 72 Q235 76 200 106" fill="none" stroke="#0b0d10" strokeWidth="14" strokeLinecap="round" />
      <rect x="70" y="119" width="220" height="3" fill="#1a1d22" /><circle className="bolt" cx="84" cy="95" r="5" /><circle className="bolt" cx="276" cy="95" r="5" />
    </g>

    {/* Gases da câmara por fase do ciclo */}
    {!flx && <g pointerEvents="none">
      {admGlow > 0 && <rect x="137" y="118" width="86" height={camH} rx="4" fill="#4aa3df" opacity={admGlow} />}
      {compGlow > 0 && <rect x="137" y="118" width="86" height={camH} rx="4" fill="#d99a2b" opacity={compGlow} />}
      {escGlow > 0 && <rect x="137" y="118" width="86" height={camH} rx="4" fill="#9aa3b2" opacity={escGlow} />}
      {ch > 0 && <><ellipse cx="180" cy={(top + bot) / 2} rx="38" ry={fry} fill="#E53935" opacity={0.78 * ch} /><ellipse cx="180" cy={(top + bot) / 2} rx="22" ry={fry * 0.62} fill="#ffb74d" opacity={0.76 * ch} /></>}
    </g>}

    {/* Válvulas + molas helicoidais que comprimem conforme a abertura */}
    <g {...p('valvulas')}>{[[160, adm], [200, esc]].map(([x, l]) => {
      const spTop = 50
      const spBot = 88 + l
      const step = (spBot - spTop) / 6
      return (
        <g key={x}>
          <g transform={`translate(0 ${l})`}>
            <rect className="mv" x={x - 3} y="34" width="6" height="86" /><rect className="mv" x={x - 9} y="46" width="18" height="4" />
            <path d={`M${x - 13} 119 L${x + 13} 119 L${x + 8} 125 L${x - 8} 125Z`} className="mv" />
          </g>
          <path d={`M${x - 8} ${spTop} L${x + 8} ${spTop + step} L${x - 8} ${spTop + step * 2} L${x + 8} ${spTop + step * 3} L${x - 8} ${spTop + step * 4} L${x + 8} ${spTop + step * 5} L${x - 8} ${spBot}`} fill="none" stroke="#c9ced6" strokeWidth="1.7" />
        </g>
      )
    })}</g>

    <g {...p('comando')}>{[[160, 0], [200, 540]].map(([x, ini]) => <g key={x} transform={`rotate(${(phi - ini - 90) / 2} ${x} 24)`}><ellipse className="mv" cx={x} cy="31" rx="6" ry="9" /><circle className="d" cx={x} cy="24" r="5" /></g>)}</g>

    {!diesel ? (
      <g {...p('vela')}>
        <rect className="mv" x="177" y="6" width="6" height="12" /><rect x="174" y="18" width="12" height="36" rx="3" fill="url(#gc)" stroke="#8d8d8d" />
        <rect className="mv" x="170" y="54" width="20" height="10" /><rect className="mv" x="176" y="64" width="8" height="52" /><path d="M180 116 V122 H187" fill="none" stroke="#c9ced6" strokeWidth="2" />
        {faisca > 0 && <g pointerEvents="none">
          <circle cx="182" cy="120" r={10 * faisca + 4} fill="#8be4ff" opacity={0.45 * faisca} />
          <path d="M180 115 L184 118 L179 121 L185 124" fill="none" stroke="#fff" strokeWidth="2.2" opacity={faisca} />
        </g>}
      </g>
    ) : (
      /* Bico injetor direto central (Ciclo Diesel - sem vela de ignição) */
      <g {...p('injetor')}>
        <rect className="mv" x="174" y="14" width="12" height="50" rx="3" />
        <rect className="d" x="176" y="6" width="8" height="8" />
        <rect className="mv" x="177" y="64" width="6" height="52" />
        {jatoDiesel > 0 && <g pointerEvents="none" opacity={jatoDiesel}>
          <path d={JATO_DIESEL} stroke="#ffb74d" strokeWidth="2.6" strokeDasharray="3 3" strokeLinecap="round" />
          <circle cx="180" cy="134" r="14" fill="#ff9800" opacity=".45" />
        </g>}
      </g>
    )}

    {!diesel && <g {...p('injetor')}><g transform="translate(96 50) rotate(-35)">
      <polygon className={flx ? 'jato' : ''} points="0,40 -11,64 11,64" fill="#E53935" opacity=".4" /><rect className="mv" x="-6" y="0" width="12" height="34" rx="3" /><rect className="d" x="-4" y="-6" width="8" height="8" /><rect className="mv" x="-3" y="34" width="6" height="6" /></g></g>}

    <g {...p('virabrequim')}><g transform={`rotate(${g.th} 180 350)`}>
      <ellipse className="mv" cx="180" cy="372" rx="22" ry="12" /><circle className="mv" cx="180" cy="350" r="26" /><path d="M180 350 V322" stroke="#1a1d22" strokeWidth="6" />
      <circle className="d" cx="180" cy="350" r="10" /><circle className="mv" cx="180" cy="350" r="4" /><circle className="pm" cx="180" cy="322" r="6" /></g></g>
    <g {...p('pistao')} transform={`translate(180 ${yp})`}><path className="pm" d="M-38 -30 Q0 -42 38 -30 V26 H-38 Z" /><circle className="d" cx="0" cy="0" r="8" /></g>
    <g {...p('aneis')} transform={`translate(180 ${yp})`}><rect x="-39" y="-28" width="78" height="22" fill="transparent" />
      {[-24, -17, -10].map(y => <rect key={y} x="-39" y={y} width="78" height="3.5" rx="1" fill="#e6e8ec" stroke="#6a717c" strokeWidth=".6" />)}</g>
    <g {...p('biela')} transform={`translate(180 ${yp}) rotate(${g.beta})`}>
      <path className="mv" d={`M-6 0 L6 0 L10 ${L} L-10 ${L} Z`} /><circle className="mv" cx="0" cy="0" r="11" /><circle className="d" cx="0" cy="0" r="5" />
      <circle className="mv" cx="0" cy={L} r="16" /><circle className="pm" cx="0" cy={L} r="6" pointerEvents="none" /></g>

    {flx && <g>
      <Fluxo tipo="ar" d={PORTA_ADM} n={5} /><Fluxo tipo="gas" d={PORTA_ESC} n={4} />
      <Fluxo tipo="agua" d="M122 276 V130 V94 H238 V130 V276" n={7} dur={4} /><Fluxo tipo="oleo" d="M100 352 V104 V64 H200" n={5} dur={4} /><Fluxo tipo="oleo" d="M100 350 H152" n={2} dur={2} />
      {!diesel && <><Fluxo tipo="comb" d="M46 28 L92 45" n={2} dur={1.6} w={4} /><Fluxo tipo="comb" d={JATO} n={5} dur={1.2} r={2.4} w={3} /></>}
      <ellipse className="pulso" cx="180" cy="114" rx="30" ry="9" fill="#E53935" opacity=".5" pointerEvents="none" /></g>}
    {ciclo && <g>{adm > 1.5 && <><Fluxo tipo="ar" d={PORTA_ADM} n={3} dur={1.4} />{!diesel && <Fluxo tipo="comb" d={JATO} n={3} dur={0.9} r={2.2} w={3} />}</>}{esc > 1.5 && <Fluxo tipo="gas" d={PORTA_ESC} n={3} dur={1.4} />}</g>}

    {hud && <g pointerEvents="none">
      <g stroke="#92969E" strokeWidth="1.5"><line x1="38" y1={pms} x2="38" y2={pmi} /><line x1="30" y1={pms} x2="68" y2={pms} strokeDasharray="3 3" /><line x1="30" y1={pmi} x2="68" y2={pmi} strokeDasharray="3 3" /></g>
      <circle cx="38" cy={yp - 42} r="5" fill="#E53935" />
      <text className="hudt" x="2" y={pms - 6}><title>Ponto morto superior: ponto mais alto do pistão</title>PMS</text>
      <text className="hudt" x="2" y={pmi + 16}><title>Ponto morto inferior: ponto mais baixo do pistão</title>PMI</text>
      <rect x="60" y="396" width="256" height="24" rx="12" fill="#0b0d10" opacity=".92" stroke="#333842" /><circle cx="76" cy="408" r="5" fill={FASES[fase][1]} />
      <text className="hudt" x="88" y="412">{FASES[fase][0]} · {Math.round(phi)}°</text>
      {FASES.map(([nm, c], k) => <rect key={nm} x={262 + k * 12} y="404" width="8" height="8" rx="2" fill={k === fase ? c : '#2d323b'} />)}</g>}

    {rot.filter(([id]) => rotulos || id === alvo).map(([id, x, y, ly]) => { const nm = nome(id); return <g key={id} className={'rot' + (id === alvo ? ' on' : '')} onClick={() => interativo && onSel(id)}>
      <line x1={x} y1={y} x2="330" y2={ly - 4} /><circle cx={x} cy={y} r="3" /><rect className="fundo" x="330" y={ly - 13} width={nm.length * 5.8 + 16} height="18" rx="9" /><text x="338" y={ly}>{nm}</text></g> })}
  </svg>)
}
