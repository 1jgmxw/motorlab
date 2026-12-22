import { useId } from 'react'
// Controle deslizante com trilha preenchida e botões de ajuste fino.
export default function Slider({ rotulo, valor, min, max, passo, unidade = '', formatar, onChange }) {
  const id = useId(), pct = ((valor - min) / (max - min)) * 100
  const ajustar = d => onChange(Math.min(max, Math.max(min, +(valor + d).toFixed(2))))
  return (<div className="slider"><div className="sl-top"><label htmlFor={id}>{rotulo}</label><b className="num" aria-live="polite">{formatar ? formatar(valor) : valor}{unidade}</b></div>
    <div className="sl-linha"><button className="ajuste" title="Diminuir um pouco" aria-label={`Diminuir ${rotulo}`} onClick={() => ajustar(-passo)} disabled={valor <= min}>−</button>
      <input id={id} className="fill" type="range" min={min} max={max} step={passo} value={valor} aria-valuetext={`${formatar ? formatar(valor) : valor}${unidade}`} style={{ '--p': pct + '%' }} onChange={e => onChange(+e.target.value)} />
      <button className="ajuste" title="Aumentar um pouco" aria-label={`Aumentar ${rotulo}`} onClick={() => ajustar(passo)} disabled={valor >= max}>+</button></div></div>)
}
