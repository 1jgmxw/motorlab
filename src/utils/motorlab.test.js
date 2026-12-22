import { describe, it, expect } from 'vitest'
import { geom, R, L, CY } from '../components/MotorSVG.jsx'
import { zonaDe } from '../components/VisuaisMistura.jsx'
import { resumo, sequencia, aproveitamento, formatarTempo } from './progresso.js'
import { fmt } from './formatar.js'
import { modulos, todasAulas } from '../data/modules.js'
import { conteudo } from '../data/conteudo.js'
import { componentes } from '../data/componentes.js'
import { eng } from '../data/engenharia.js'
import { cofre } from '../data/cofre.js'
import { cenarios } from '../data/diagnostico.js'
import { jdm } from '../data/jdm.js'

describe('Cinemática do motor (MotorSVG)', () => {
  it('calcula PMS em 0° e 360° e PMI em 180°', () => {
    const pms = geom(0)
    const pmi = geom(180)
    const pms2 = geom(360)

    expect(pms.yp).toBeCloseTo(CY - R - L, 5)
    expect(pmi.yp).toBeCloseTo(CY + R - L, 5)
    expect(pms2.yp).toBeCloseTo(pms.yp, 5)
    expect(Math.abs(pms.beta)).toBeCloseTo(0, 5)
    expect(Math.abs(pmi.beta)).toBeCloseTo(0, 5)
  })
})

describe('Mistura ar-combustível e formatação', () => {
  it('classifica corretamente zonas rica, estequiométrica e pobre', () => {
    expect(zonaDe(0.85)).toBe('rica')
    expect(zonaDe(1.0)).toBe('esteq')
    expect(zonaDe(1.12)).toBe('pobre')
  })

  it('formata números com vírgula decimal', () => {
    expect(fmt(14.7)).toBe('14,7')
    expect(fmt(1.0, 2)).toBe('1,00')
  })
})

describe('Progresso do estudante', () => {
  it('calcula resumo de aulas e módulos', () => {
    const feitas = { 'm1-a1': true, 'm1-a2': true }
    const r = resumo(feitas)
    expect(r.ok).toBe(2)
    expect(r.total).toBe(todasAulas.length)
    expect(r.stat(modulos[0])).toBe(2)
  })

  it('calcula aproveitamento apenas sobre aulas com quiz', () => {
    const ap = aproveitamento({ 'm1-a1': 2 })
    expect(ap.ac).toBe(2)
    expect(ap.tot).toBe(conteudo['m1-a1'].quiz.length)
    expect(ap.pct).toBeGreaterThan(0)
  })

  it('calcula sequência de dias e formata tempo', () => {
    const hoje = new Date()
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const ontem = new Date(hoje)
    ontem.setDate(ontem.getDate() - 1)
    expect(sequencia([iso(ontem), iso(hoje)])).toBe(2)
    expect(formatarTempo(0)).toBe('0 min')
    expect(formatarTempo(3660)).toBe('1h 1min')
  })
})

describe('Integridade dos dados do MotorLab', () => {
  it('todas as peças de componentes possuem ficha técnica em engenharia.js', () => {
    for (const c of componentes) {
      expect(eng[c.id]).toBeDefined()
    }
  })

  it('referências de diagnóstico em engenharia e cofre existem em diagnostico.js', () => {
    const diagIds = new Set(cenarios.map(c => c.id))
    for (const item of Object.values(eng)) {
      if (item.diag) expect(diagIds.has(item.diag)).toBe(true)
    }
    for (const item of cofre) {
      if (item.diag) expect(diagIds.has(item.diag)).toBe(true)
    }
  })

  it('aulas principais dos simuladores estão publicadas', () => {
    for (const id of ['m1-a4', 'm1-a6', 'm2-a7', 'm4-a3', 'm4-a4']) {
      expect(conteudo[id]).toBeDefined()
      expect(conteudo[id].quiz.length).toBeGreaterThan(0)
    }
  })

  it('catálogo JDM possui especificações e links válidos', () => {
    expect(jdm.length).toBeGreaterThanOrEqual(6)
    for (const item of jdm) {
      expect(item.specs.length).toBeGreaterThan(0)
      expect(item.sim.startsWith('#/')).toBe(true)
      expect(item.lab.startsWith('#/')).toBe(true)
    }
  })
})
