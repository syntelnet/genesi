// Os nomes em português (desenho.js, animacao.js, cores.js) valem até a próxima versão, com os mesmos valores.
import { describe, expect, it } from 'vitest'
import * as legacy from './index.js'
import { TRACKS, LOGO_DELAYS, current, lightLayers, BRAND_COLORS, INTERVAL_MS, randomFiring } from './index.js'

describe('nomes antigos do Brain-Red', () => {
  it('desenho: as mesmas trilhas e atrasos, com as chaves antigas', () => {
    expect(legacy.ATRASOS_DO_LOGO).toBe(LOGO_DELAYS)
    expect(legacy.TRILHAS).toEqual(TRACKS.map(({ d, length, tip }) => ({ d, comprimento: length, ponta: tip })))
  })
  it('animação: o mesmo tempo e o mesmo sorteio', () => {
    expect(legacy.corrente(500, 0)).toEqual({ corrido: current(500, 0).traveled, aceso: current(500, 0).lit })
    expect(legacy.INTERVALO_MS).toEqual({ menor: INTERVAL_MS.min, maior: INTERVAL_MS.max })
    const fixed = () => 0.5
    expect(legacy.sortearDisparo(fixed)).toEqual(randomFiring(fixed))
  })
  it('cores: as mesmas cores e camadas de luz', () => {
    expect(legacy.CORES_DA_MARCA).toEqual({ vermelho: BRAND_COLORS.red, violeta: BRAND_COLORS.violet, rosa: BRAND_COLORS.pink })
    expect(legacy.camadasDaLuz(100)[0]).toEqual({ comprimento: lightLayers(100)[0].length, cor: lightLayers(100)[0].color, opacidade: lightLayers(100)[0].opacity })
  })
})
