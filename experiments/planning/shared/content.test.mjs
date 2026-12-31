// O conteúdo sem tela: a conta, os idiomas e os casos difíceis. Os textos esperados estão escritos à mão, e não refeitos pela mesma conta.
//   node --test experiments/planning/shared/*.test.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { CASES, PLAN, dayOf, describe, deviationOf, riskOf, validatePlan } from './content.js'

test('o desvio é a nova previsão menos o prazo original', () => {
  assert.deepEqual(PLAN.entries.map(deviationOf), [0, 7, -3, null, 2])
})
test('horário de verão, virada de ano e ano bissexto não mudam a conta', () => {
  const zone = process.env.TZ
  for (const TZ of ['America/Sao_Paulo', 'Europe/Lisbon', 'Pacific/Auckland']) {
    process.env.TZ = TZ
    assert.deepEqual([['2027-03-27', '2027-03-29'], ['2027-12-31', '2028-01-01'], ['2028-02-28', '2028-03-01']].map(([due, forecast]) => deviationOf({ id: 'x', due, forecast })), [2, 1, 2], TZ)
  }
  if (zone) process.env.TZ = zone; else delete process.env.TZ
})
test('a situação vem do desvio e da tolerância', () => {
  assert.deepEqual([-1, 0, 1, 3, 4, null].map((value) => riskOf(value, 3)), ['none', 'none', 'attention', 'attention', 'critical', 'unknown'])
})
test('valor, unidade e datas em cada idioma', () => {
  const texts = (locale) => { const { lines, measured } = describe(PLAN, locale); return [measured, ...lines.map((line) => [line.due, line.forecast, line.deviation, line.risk.label].join(' | '))] }
  assert.deepEqual(texts('pt-BR'), ['Medido em 05/03/2027, 14:30', '08/03/2027 | 08/03/2027 | 0 dia | No prazo', '12/03/2027 | 19/03/2027 | +7 dias | Crítico', '15/03/2027 | 12/03/2027 | −3 dias | No prazo', '22/03/2027 | Sem previsão | Sem previsão | Sem previsão', '27/03/2027 | 29/03/2027 | +2 dias | Atenção'])
  assert.deepEqual(texts('en-US').map((text) => text.replace(/\s/g, ' ')), ['Measured on 03/05/2027, 02:30 PM', '03/08/2027 | 03/08/2027 | 0 days | On time', '03/12/2027 | 03/19/2027 | +7 days | Critical', '03/15/2027 | 03/12/2027 | −3 days | On time', '03/22/2027 | No forecast | No forecast | No forecast', '03/27/2027 | 03/29/2027 | +2 days | Attention'])
})
test('gráfico e narração usam os mesmos textos da tabela', () => {
  for (const locale of ['pt-BR', 'en-US']) for (const plan of Object.values(CASES)) {
    const view = describe(plan, locale)
    assert.deepEqual(view.chart.series[0].data.map(view.format), view.lines.map((line) => line.deviation))
    for (const line of view.lines) assert.ok(view.chart.summary.includes(`${line.item}: ${line.deviation}`))
    assert.ok(view.story[0].includes(view.changed.due))
    if (view.changed.value !== null) assert.ok(view.story[2].includes(view.changed.forecast) && view.story[2].includes(view.changed.deviation))
  }
})
test('dado errado para antes de virar gráfico, e diz onde está', () => {
  const broken = { ...PLAN, at: '2027-03-05T17:30', unit: 'week', changed: 'nada', entries: [{ id: 'roteiro', due: '2027-02-30', forecast: '08/03/2027' }] }
  assert.deepEqual(validatePlan(broken).map((error) => error.split(':')[0]), ['at', 'unit', 'roteiro.due', 'roteiro.forecast', 'changed'])
  assert.throws(() => describe(broken), /Data inválida: "2027-02-30"/)
  assert.throws(() => dayOf('2027-13-01'), RangeError)
  for (const plan of Object.values(CASES)) assert.deepEqual(validatePlan(plan), [])
})
