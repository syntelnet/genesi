// Descontinuado: use colors.js. Os nomes antigos, em português, valem até a próxima versão.
import * as colors from './colors.js'

export const CORES_DA_MARCA = { vermelho: colors.BRAND_COLORS.red, violeta: colors.BRAND_COLORS.violet, rosa: colors.BRAND_COLORS.pink }
export const misturar = colors.mix
export const energiaDosCircuitos = colors.circuitEnergy
export const corDaFaisca = colors.sparkColor
export const camadasDaLuz = (perimetro) =>
  colors.lightLayers(perimetro).map(({ length, color, opacity }) => ({ comprimento: length, cor: color, opacidade: opacity }))
