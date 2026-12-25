import { describe, expect, it } from 'vitest'
import {
  OFF,
  current,
  SPREAD_MS,
  impulse,
  INTERVAL_MS,
  ACTIVE_WINDOW_MS,
  randomFiring,
  randomInterval,
  TRACK_COUNT,
} from './animation.js'
import { PINS_PER_SIDE } from './drawing.js'

const TOTAL = TRACK_COUNT
const sequencia = (...valores) => {
  let i = 0
  return () => valores[i++] ?? 0.5
}
const acesas = (atrasos) => atrasos.flatMap((a, i) => (a === OFF ? [] : [i]))
const ladoDe = (i) => Math.floor(i / PINS_PER_SIDE)

describe('randomFiring: cada pulso acende um desenho diferente', () => {
  it('às vezes acende todas as trilhas', () => {
    expect(acesas(randomFiring(sequencia(0.1)))).toHaveLength(TOTAL)
  })

  it('trilhas soltas acendem apenas as sorteadas', () => {
    const sorteios = [0.3, ...Array.from({ length: TOTAL }, (_, i) => (i === 2 || i === 9 || i === 13 ? 0.1 : 0.9))]
    expect(acesas(randomFiring(sequencia(...sorteios)))).toEqual([2, 9, 13])
  })

  it('trilhas soltas nunca acendem menos de duas', () => {
    const disparo = randomFiring(sequencia(0.3, ...Array.from({ length: TOTAL }, () => 0.9), 0.99))
    expect(acesas(disparo)).toEqual([0, TOTAL - 1])
  })

  it('um lado acende apenas as trilhas daquele lado', () => {
    const disparo = randomFiring(sequencia(0.6, 0.6))
    expect(acesas(disparo).map(ladoDe)).toEqual(Array(PINS_PER_SIDE).fill(2))
  })

  it('dois lados acendem lados distintos', () => {
    for (const second of [0, 0.5, 0.99]) {
      const lados = new Set(acesas(randomFiring(sequencia(0.8, 0.99, second))).map(ladoDe))
      expect(lados.size).toBe(2)
    }
  })

  it('às vezes nenhuma trilha acende e apenas o logo pulsa', () => {
    expect(acesas(randomFiring(sequencia(0.95)))).toEqual([])
  })

  it('cada trilha sai num instante próprio, dentro do espalhamento', () => {
    const disparo = randomFiring(sequencia(0.1, ...Array.from({ length: TOTAL }, (_, i) => i / TOTAL)))
    expect(new Set(disparo).size).toBe(TOTAL)
    expect(Math.min(...disparo)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...disparo)).toBeLessThanOrEqual(SPREAD_MS)
  })

  it('com o sorteio real, ao longo de muitos pulsos aparecem todos os desenhos', () => {
    const quantos = new Set(Array.from({ length: 400 }, () => acesas(randomFiring()).length))
    expect(quantos.has(0)).toBe(true)
    expect(quantos.has(TOTAL)).toBe(true)
    expect([...quantos].some((n) => n > 0 && n < TOTAL)).toBe(true)
  })
})

describe('randomInterval', () => {
  it('varia o tempo entre pulsos dentro dos limites', () => {
    expect(randomInterval(() => 0)).toBe(INTERVAL_MS.min)
    expect(randomInterval(() => 1)).toBe(INTERVAL_MS.max)
    expect(randomInterval(() => 0.5)).toBeGreaterThan(INTERVAL_MS.min)
  })
})

describe('impulso: o potencial de ação de um traço do logo', () => {
  it('repousa até o impulso chegar, sobe ao pico e se apaga', () => {
    expect(impulse(0, 1)).toBe(0)
    expect(impulse(520, 1)).toBe(1)
    expect(impulse(800, 1)).toBeGreaterThan(0)
    expect(impulse(800, 1)).toBeLessThan(1)
  })

  it('chega antes ao centro (atraso 0) que à borda (atraso 1)', () => {
    expect(impulse(100, 0)).toBe(1)
    expect(impulse(100, 1)).toBe(0)
  })
})

describe('corrente: a energia numa trilha', () => {
  it('trilha apagada no disparo não acende em instante nenhum', () => {
    for (let phase = 0; phase <= ACTIVE_WINDOW_MS; phase += 10) {
      expect(current(phase, OFF)).toEqual({ traveled: 0, lit: 0 })
    }
  })

  it('a faísca percorre a trilha antes de ela se apagar', () => {
    expect(current(380, 0)).toEqual({ traveled: 0, lit: 0 })
    expect(current(445, 0)).toEqual({ traveled: 0.5, lit: 1 })
    const apagando = current(800, 0)
    expect(apagando.traveled).toBe(1)
    expect(apagando.lit).toBeGreaterThan(0)
    expect(apagando.lit).toBeLessThan(1)
  })
})

describe('ACTIVE_WINDOW_MS: o relógio para depois dela', () => {
  it('é o último instante em que o disparo mais atrasado ainda brilha', () => {
    expect(impulse(ACTIVE_WINDOW_MS, 1)).toBe(0)
    expect(current(ACTIVE_WINDOW_MS, SPREAD_MS).lit).toBe(0)
    expect(current(ACTIVE_WINDOW_MS - 1, SPREAD_MS).lit).toBeGreaterThan(0)
  })

  it('cabe no menor intervalo: um disparo nunca corta o anterior', () => {
    expect(INTERVAL_MS.min).toBeGreaterThan(ACTIVE_WINDOW_MS)
  })
})
