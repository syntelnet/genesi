import { describe, expect, it } from 'vitest'
import { lightLayers, sparkColor, BRAND_COLORS, circuitEnergy, mix } from './colors.js'

describe('circuitEnergy: cor das trilhas', () => {
  it('sem cor, vai do vermelho da marca ao violeta e rosa', () => {
    expect(circuitEnergy().map(([, color]) => color)).toEqual([
      BRAND_COLORS.red,
      BRAND_COLORS.violet,
      BRAND_COLORS.pink,
      BRAND_COLORS.pink,
    ])
  })

  it('com uma cor, usa apenas ela e mantém o apagar até o fundo', () => {
    const laranja = circuitEnergy('#F97316')
    expect(new Set(laranja.map(([, color]) => color))).toEqual(new Set(['#F97316']))
    expect(laranja.map(([offset, , opacity]) => [offset, opacity])).toEqual(
      circuitEnergy().map(([offset, , opacity]) => [offset, opacity]),
    )
    expect(laranja.at(-1)?.[2]).toBe(0)
  })
})

describe('sparkColor', () => {
  it('com uma cor, é ela mesma mais clara; sem cor, um violeta', () => {
    expect(sparkColor('#000000')).toBe('rgb(89,89,89)')
    expect(sparkColor()).toBe('#A78BFA')
  })
})

describe('misturar', () => {
  it('vai de uma cor à outra conforme a proporção', () => {
    expect(mix('#000000', '#FFFFFF', 0)).toBe('rgb(0,0,0)')
    expect(mix('#000000', '#FFFFFF', 1)).toBe('rgb(255,255,255)')
    expect(mix('#FF0000', '#0000FF', 0.5)).toBe('rgb(128,0,128)')
  })
})

describe('lightLayers: o brilho no meio, apagando para as pontas', () => {
  const camadas = lightLayers(1000)

  it('cada camada é mais curta que a anterior e a mais longa cobre 70% do contorno', () => {
    const comprimentos = camadas.map((c) => c.length)
    expect(comprimentos[0]).toBeCloseTo(702)
    comprimentos.slice(1).forEach((c, i) => expect(c).toBeLessThan(comprimentos[i]))
  })

  it('vai do vermelho da marca, na camada mais longa, ao núcleo claro, na mais curta', () => {
    expect(camadas[0].color).toBe('rgb(251,44,54)')
    expect(camadas.at(-1).color).toBe('rgb(255,122,128)')
  })
})
