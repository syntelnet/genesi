// As cores das séries, por identidade: visíveis sobre o painel, separadas da marca e da situação, e distintas para quem não vê todas.
//   node --test experiments/planning/shared/*.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { contrast, resolveIdentity } from '@syntelnet/tokens/experimental'
import { VISION } from './vision.js'

// Aqui os dados ficam ao lado; no consumidor de fora, install.mjs os põe em src/
const read = (name) => { for (const base of ['../../identity/shared/', '../../']) try { return JSON.parse(readFileSync(new URL(`${base}${name}.json`, import.meta.url), 'utf8')) } catch { /* a outra pasta */ } throw new Error(`${name}.json não encontrado`) }

const linear = (hex) => [1, 3, 5].map((at) => { const value = parseInt(hex.slice(at, at + 2), 16) / 255; return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4 })
const times = (matrix, vector) => matrix.map((row) => row.reduce((sum, value, index) => sum + value * vector[index], 0))
function oklab(rgb) {
  const cones = times([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], rgb).map((value) => Math.cbrt(Math.max(0, value)))
  return times([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.0721186093, -0.8086757660]], cones)
}
const distance = (a, b, matrix) => Math.hypot(...oklab(times(matrix, linear(a))).map((value, index) => value - oklab(times(matrix, linear(b)))[index]))
export const seriesOf = (values) => [1, 2, 3, 4, 5].map((index) => values[`chart-${index}`])

for (const name of ['norte', 'sul']) for (const mode of ['light', 'dark']) {
  const values = resolveIdentity(read(name))[mode]
  const series = seriesOf(values)
  test(`${name}, ${mode}: toda série tem contraste de 3:1 com o painel`, () => {
    assert.deepEqual(series.filter((color) => contrast(color, values.card) < 3), [])
  })
  test(`${name}, ${mode}: série não usa a cor da marca nem a de situação`, () => {
    const taken = ['primary', 'error', 'success', 'warning', 'info'].filter((role) => values[role])
    assert.deepEqual(taken.filter((role) => series.some((color) => distance(color, values[role], VISION.comum.matrix) < 0.05)), [])
  })
  test(`${name}, ${mode}: séries vizinhas se distinguem com cada tipo de daltonismo`, () => {
    // 0,06 em OKLab é cerca de três vezes a menor diferença que se nota lado a lado
    const near = Object.entries(VISION).filter(([vision]) => vision !== 'cinza').flatMap(([vision, { matrix }]) => series.slice(1).flatMap((color, index) => { const gap = distance(series[index], color, matrix); return gap < 0.06 ? [`${vision}: chart-${index + 1} e chart-${index + 2} (${gap.toFixed(3)})`] : [] }))
    assert.deepEqual(near, [])
  })
}
test('em cinza, a cor sozinha não basta: por isso cada série tem traço ou trama', () => {
  const gray = (hex) => { const [r, g, b] = linear(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const close = seriesOf(resolveIdentity(read('norte')).light).filter((color, index, list) => list.some((other, at) => at !== index && Math.abs(gray(color) - gray(other)) < 0.03))
  assert.ok(close.length > 0)
})
