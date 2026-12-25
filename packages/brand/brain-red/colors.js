export const BRAND_COLORS = {
  red: '#fb2c36',
  violet: '#7C3AED',
  pink: '#D946EF',
}

const SPARK_VIOLET = '#A78BFA'
const LIGHT_CORE = '#FF7A80'

/** Mistura duas cores hex (`#rrggbb`): `t` 0 é a primeira, 1 é a segunda. */
export function mix(from, to, t) {
  const channels = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  const [a, b] = [channels(from), channels(to)]
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * t)).join(',')})`
}

/** Parada do degradê: [offset, cor, opacidade]. */
const MULTICOLOR_ENERGY = [
  [0.26, BRAND_COLORS.red, 1],
  [0.48, BRAND_COLORS.violet, 0.95],
  [0.7, BRAND_COLORS.pink, 0.75],
  [1, BRAND_COLORS.pink, 0],
]

/** O degradê das trilhas, do logo até o fundo: multicolorido ou, com uma cor, ela própria no mesmo ritmo. */
export function circuitEnergy(color) {
  if (!color) return MULTICOLOR_ENERGY
  return MULTICOLOR_ENERGY.map(([offset, , opacity]) => [offset, color, opacity])
}

export function sparkColor(color) {
  return color ? mix(color, '#FFFFFF', 0.35) : SPARK_VIOLET
}

const LIGHT_LAYERS = 14
const LIGHT_EXTENT = 0.7

/**
 * A luz do contorno em camadas centradas, cada uma mais curta e mais clara: brilha no meio e se apaga nas pontas.
 * Cada camada: { comprimento, cor, opacidade }.
 */
export function lightLayers(perimeter) {
  return Array.from({ length: LIGHT_LAYERS }, (_, i) => {
    const t = i / (LIGHT_LAYERS - 1)
    return {
      length: LIGHT_EXTENT * perimeter * (1 - t) ** 1.3 + 2,
      color: mix(BRAND_COLORS.red, LIGHT_CORE, t ** 1.5),
      opacity: 0.22,
    }
  })
}
