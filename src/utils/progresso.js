import { useState } from 'react'
import { modulos } from '../data/modules.js'
import { conteudo } from '../data/conteudo.js'
const KEY = 'motorlab:progresso'
// feitas: aulas concluídas | notas: acertos no último quiz de cada aula
// ultima: última aula aberta | dias: dias com estudo | tempo: segundos com aulas abertas
const base = () => ({ feitas: {}, notas: {}, ultima: null, dias: [], tempo: 0 })
const ler = () => { try { return { ...base(), ...JSON.parse(localStorage.getItem(KEY)) } } catch { return base() } }
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const hoje = () => iso(new Date())
const addDia = d => (d.includes(hoje()) ? d : [...d, hoje()].slice(-400))
// Futuramente: trocar o localStorage por chamadas a uma API.
export function useProgresso() {
  const [p, setP] = useState(ler)
  const salvar = fn => setP(prev => { const n = fn(prev); try { localStorage.setItem(KEY, JSON.stringify(n)) } catch {} return n })
  return {
    p,
    alternar: id => salvar(s => ({ ...s, feitas: { ...s.feitas, [id]: !s.feitas[id] }, dias: addDia(s.dias) })),
    nota: (id, n) => salvar(s => ({ ...s, notas: { ...s.notas, [id]: n }, dias: addDia(s.dias) })),
    limpar: () => salvar(() => base()),
    visitar: id => salvar(s => (s.ultima === id && s.dias.includes(hoje()) ? s : { ...s, ultima: id, dias: addDia(s.dias) })),
    tempo: seg => salvar(s => ({ ...s, tempo: (s.tempo || 0) + seg, dias: addDia(s.dias) })),
  }
}
export function resumo(feitas) {
  const total = modulos.reduce((s, m) => s + m.aulas.length, 0)
  const ok = Object.values(feitas).filter(Boolean).length
  const stat = m => m.aulas.filter(a => feitas[a.id]).length
  return {
    total, ok, pct: Math.round((ok / total) * 100),
    iniciados: modulos.filter(m => stat(m) > 0 && stat(m) < m.aulas.length).length,
    concluidos: modulos.filter(m => stat(m) === m.aulas.length).length,
    stat,
  }
}
// Dias seguidos de estudo; a sequência continua válida se o último estudo foi ontem.
export function sequencia(dias) {
  const set = new Set(dias), d = new Date()
  if (!set.has(iso(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (set.has(iso(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}
export function aproveitamento(notas) {
  let ac = 0, tot = 0
  for (const [id, n] of Object.entries(notas)) { const q = conteudo[id]?.quiz.length; if (q) { ac += n; tot += q } }
  return tot ? { pct: Math.round((ac / tot) * 100), ac, tot } : null
}
export function formatarTempo(seg) {
  const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60)
  return h ? `${h}h ${m}min` : seg >= 60 ? `${m} min` : seg > 0 ? '< 1 min' : '0 min'
}
