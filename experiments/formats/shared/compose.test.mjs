// O que cada formato diz, sem tela. Os textos esperados estão escritos à mão.
//   roda no consumidor de fora (install.mjs), ou aqui: node --test experiments/formats/shared/*.test.mjs, com @syntelnet/core à mão
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { CASES, PLAN, describe, withForecast } from '../../planning/shared/content.js'
import { LIMITS, WORDS, compose } from './compose.js'
import { moveBy } from './deck.js'

const of = (plan, locale = 'pt-BR') => compose(describe(plan, locale))
/** Todo texto que chega à tela, num formato */
const texts = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(texts) : [])

test('abertura, evidência e decisão', () => {
  const { opening, evidence, decision } = of(PLAN)
  assert.deepEqual([opening.title, opening.value, opening.note], ['Manual de montagem passa para 19/03/2027', '+7 dias', 'Prazo original: 12/03/2027'])
  assert.deepEqual([evidence.title, evidence.item, evidence.notes], ['O maior atraso é de 7 dias', 'Manual de montagem', ['Sem previsão: Contagem do estoque.']])
  assert.deepEqual(evidence.chart.items.map((bar) => bar.deviation), ['+7 dias', '−3 dias', '+2 dias', '0 dia'])
  assert.deepEqual(decision.actions.map(({ by, action }) => [by, action]), [['até 09/03/2027', 'Pedir uma data a quem faz a contagem'], ['até 10/03/2027', 'Revisar o texto enquanto a impressão não termina']])
})
test('o memorando leva a lista inteira, com os textos da tela operacional', () => {
  for (const plan of Object.values(CASES)) for (const locale of ['pt-BR', 'en-US']) {
    const view = describe(plan, locale)
    assert.deepEqual(compose(view).memo.lines, view.lines)
    assert.ok(compose(view).memo.lead.includes(view.changed.due))
  }
})
test('trocar um registro muda todas as saídas, e o valor antigo não sobra em nenhuma', () => {
  const after = of(withForecast(PLAN, 'manual', '2027-03-25'))
  for (const part of ['opening', 'evidence', 'memo']) {
    const all = texts(after[part]).join(' ')
    assert.match(all, /13 dias/, part)
    assert.doesNotMatch(all, /7 dias|19\/03\/2027/, part)
  }
  assert.equal(PLAN.entries[1].forecast, '2027-03-19', 'o plano original fica como estava')
})
test('sem previsão, em dia e adiantado têm frase própria, sem número inventado', () => {
  const title = (forecast) => { const { opening, evidence } = of(withForecast(PLAN, 'manual', forecast)); return [opening.title, opening.value, evidence.title] }
  assert.deepEqual(title(''), ['Manual de montagem ainda não tem nova previsão', 'Sem previsão', 'O maior atraso é de 2 dias'])
  assert.deepEqual(title('2027-03-12'), ['Manual de montagem mantém o prazo de 12/03/2027', '0 dia', 'O maior atraso é de 2 dias'])
  assert.deepEqual(title('2027-03-11'), ['Manual de montagem passa para 11/03/2027', '−1 dia', 'O maior atraso é de 2 dias'])
  assert.deepEqual([of(CASES['no-prazo']).evidence.title, of(CASES['sem-previsao']).evidence.chart, of(CASES['sem-previsao']).memo.chart], ['Nenhum item está atrasado', null, null])
})
test('o que não cabe no slide é dito, e está no memorando', () => {
  const { evidence, decision, memo } = of(CASES.longa)
  assert.deepEqual([evidence.chart.items.length, decision.actions.length, memo.lines.length, memo.actions.length], [LIMITS.slideBars, LIMITS.slideActions, 40, 16])
  assert.deepEqual(decision.actions.map(({ by }) => by), ['até 09/03/2027', 'até 10/03/2027'], 'o item que mudou entra, mesmo com muitos antes dele')
  assert.ok(evidence.notes.includes('Fora deste slide: 27. A lista completa está no memorando.') && decision.notes[0].includes('14'))
})
test('nenhuma frase daqui traz número: eles vêm do plano', () => {
  const source = readFileSync(new URL('./compose.js', import.meta.url), 'utf8')
  const block = source.slice(source.indexOf('export const WORDS'), source.indexOf('const sentence'))
  assert.deepEqual(block.match(/\d+/g), null)
  assert.deepEqual(Object.keys(WORDS['pt-BR']), Object.keys(WORDS['en-US']))
})
test('teclas: anda, para nas pontas, e deixa as do navegador e as dos botões', () => {
  const press = (key, at, more = {}) => moveBy({ key, ...more }, at, 3)
  assert.deepEqual([press('ArrowRight', 0), press('PageDown', 2), press('ArrowLeft', 0), press('Home', 2), press('End', 0), press(' ', 1)], [1, 2, 0, 0, 2, 2])
  assert.deepEqual([press('a', 0), press('ArrowRight', 0, { altKey: true }), press(' ', 0, { target: { closest: () => ({}) } })], [null, null, null])
})
