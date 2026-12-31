// A cena: o que acontece e quando. Nada aqui diz cor, curva, letra ou desenho: isso é da identidade (looks.js e o CSS dela).
// Cada quadro é uma função do segundo atual, como em @syntelnet/core/timeline.
import { wrapLabel } from '@syntelnet/core/chart'
import { DURATION, ease, mix, narrate, parseCurve, presence, progress } from '@syntelnet/core/timeline'

/** Os quatro trechos. hold: o instante em que o quadro está completo, e o que a versão parada mostra */
export const BEATS = [
  { start: 0, end: 1.2, hold: 1 },
  { start: 1.2, end: 2.6, hold: 2.2 },
  { start: 2.6, end: 4.6, hold: 4.2 },
  { start: 4.6, end: 6, hold: 5.6 },
]
const AT = { due: 0.2, reason: 1.3, move: 2.7, forecast: 3.6, action: 4.8 }
const MOVE = 0.9
const AXIS = { left: 140, right: 820, y: 300 }

/** O tempo de cada trecho, na velocidade de leitura (15 letras por segundo): legendas, capítulos e a passagem do vídeo para a cena */
export function timing(/** @type {{ story: string[], words: { chapters: string[] } }} */ view) {
  const script = BEATS.map((beat, index) => ({ ...beat, text: view.story[index] }))
  const told = narrate(script, view.story.map((text) => text.length / 15), BEATS.at(-1).end)
  return { ...told, chapters: BEATS.map((beat, index) => ({ label: view.words.chapters[index], start: told.videoTime(beat.start) })) }
}

/** As curvas da identidade, lidas do CSS do trecho. Só no navegador */
export function curvesOf(/** @type {Element} */ element) {
  const css = getComputedStyle(element)
  const read = (/** @type {'standard' | 'entrance' | 'exit'} */ name) => parseCurve(css.getPropertyValue(`--curve-${name}`), ease[name])
  return { standard: read('standard'), entrance: read('entrance'), exit: read('exit') }
}

/** O quadro de um instante, em medidas de 960 × 540. curves: as da identidade */
export function frameOf(/** @type {number} */ time, /** @type {ReturnType<typeof import('./content.js').describe>} */ view, curves = /** @type {ReturnType<typeof curvesOf>} */ (ease)) {
  const { changed: line, words } = view
  const { due, forecast } = line.dates
  const days = [due, forecast ?? due]
  const [first, last] = [Math.min(...days), Math.max(...days)]
  const x = (/** @type {number} */ day) => (last === first ? (AXIS.left + AXIS.right) / 2 : mix(AXIS.left + 60, AXIS.right - 60, (day - first) / (last - first)))
  const moved = forecast === null ? 0 : progress(time, AT.move, MOVE, curves.standard)
  const from = x(due)
  const to = mix(from, x(forecast ?? due), moved)
  // A ação toma o lugar do motivo
  const enter = (/** @type {number} */ start, end = Infinity) => presence(time, start, end, { curves, duration: DURATION.slow })
  return {
    axis: AXIS,
    due: { x: from, label: words.due, date: line.due, style: enter(AT.due) },
    forecast: { x: to, label: words.forecast, date: line.forecast, deviation: forecast === null ? '' : line.deviation, style: enter(AT.forecast), marker: forecast === null ? 0 : progress(time, AT.move - DURATION.quick, DURATION.quick, curves.entrance) },
    band: { x: Math.min(from, to), width: Math.abs(to - from) },
    reason: { lines: wrapLabel(view.story[1], 56, 2), style: enter(AT.reason, AT.action - 0.2) },
    action: { lines: wrapLabel(view.story[3], 56, 2), style: enter(AT.action) },
  }
}
