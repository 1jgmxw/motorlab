import { useEffect, useRef } from 'react'
// Chama aplicar(graus) a cada quadro. Velocidade 1 = um ciclo de 4 tempos (720°) em 6 segundos.
export function useAnimacao(ativo, vel, aplicar) {
  const ref = useRef(aplicar); ref.current = aplicar
  useEffect(() => {
    if (!ativo || !vel) return
    let id, t0
    const f = t => { if (t0 !== undefined) ref.current(((t - t0) / 1000) * 120 * vel); t0 = t; id = requestAnimationFrame(f) }
    id = requestAnimationFrame(f)
    return () => cancelAnimationFrame(id)
  }, [ativo, vel])
}
