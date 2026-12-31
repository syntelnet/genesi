// A cena sem tela: a cronologia é uma só, e a identidade muda o caminho, nunca o que se diz. Roda no consumidor de fora (install.mjs)
import assert from 'node:assert/strict'
import test from 'node:test'
import { cubicBezier } from '@syntelnet/core/timeline'
import { CASES, describe } from './content.js'
import { BEATS, frameOf, timing } from './scene.js'

const linear = (x) => Math.min(1, Math.max(0, x))
const curves = { standard: linear, entrance: linear, exit: linear }
const other = { standard: cubicBezier(0.3, 0, 0.3, 1.6), entrance: cubicBezier(0, 0, 0.2, 1), exit: cubicBezier(0.4, 0, 1, 1) }
const facts = (frame) => ({ due: frame.due.date, forecast: frame.forecast.date, deviation: frame.forecast.deviation, at: [frame.due.x, Math.round(frame.forecast.x)], band: Math.round(frame.band.width) })

test('as legendas dizem tudo o que a versão parada diz, na mesma ordem', () => {
  for (const locale of ['pt-BR', 'en-US']) for (const plan of Object.values(CASES)) {
    const view = describe(plan, locale)
    const told = timing(view)
    assert.equal(told.captions.map(({ text }) => text).join(' '), view.story.join(' '))
    assert.deepEqual(told.chapters.map(({ start }) => told.sceneTime(start).toFixed(3)), BEATS.map(({ start }) => start.toFixed(3)))
  }
})
test('no fim de cada trecho, toda identidade mostra o mesmo', () => {
  const view = describe(CASES.exemplo)
  for (const { hold } of BEATS) assert.deepEqual(facts(frameOf(hold, view, curves)), facts(frameOf(hold, view, other)))
  assert.equal(frameOf(BEATS[2].hold, view).forecast.deviation, '+7 dias')
})
test('no meio do caminho, a curva é a da identidade', () => {
  const view = describe(CASES.exemplo)
  assert.notEqual(frameOf(3, view, curves).forecast.x.toFixed(1), frameOf(3, view, other).forecast.x.toFixed(1))
})
test('sem previsão, nada anda; sem desvio, os dois marcadores ficam juntos', () => {
  const at = (name) => frameOf(5.6, describe(CASES[name]))
  assert.deepEqual([at('sem-previsao').forecast.marker, at('sem-previsao').band.width, at('no-prazo').band.width, at('no-prazo').forecast.deviation], [0, 0, 0, '0 dia'])
})
