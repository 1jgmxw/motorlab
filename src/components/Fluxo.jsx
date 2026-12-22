// Fluxo animado e direcional: partículas percorrem o caminho (SMIL) e uma seta marca o sentido.
// Com "reduzir movimento" no sistema, as partículas viram pontilhado estático e a seta continua indicando o sentido.
export const COR = { ar: '#6cc4ff', agua: '#3f7fb0', oleo: '#d99a2b', gas: '#b8bcc6', fogo: '#E53935', comb: '#d99a2b' }
const reduz = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export function FluxoDefs() {
  return <>{Object.entries(COR).map(([k, c]) => <marker key={k} id={'sa-' + k} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={c} /></marker>)}</>
}
export function Fluxo({ d, tipo, n = 4, dur = 3, w = 5, r = 3.2 }) {
  const cor = COR[tipo]
  return (<g pointerEvents="none">
    <path d={d} fill="none" stroke={cor} strokeWidth={w} strokeOpacity=".25" strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#sa-${tipo})`} />
    {reduz() ? <path d={d} fill="none" stroke={cor} strokeWidth="2" strokeDasharray="1 9" strokeLinecap="round" />
      : Array.from({ length: n }, (_, i) => <circle key={i} r={r} fill={cor}><animateMotion dur={`${dur}s`} begin={`${(-(i * dur) / n).toFixed(2)}s`} repeatCount="indefinite" path={d} /></circle>)}
  </g>)
}
