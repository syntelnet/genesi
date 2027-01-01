// A descrição comum completa o que falta, e nunca passa por cima do que o componente diz
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkProps, CRITICAL, describeProps, gapsOf, glossaryOf } from './glossary.mjs'

const piece = (vue, react = []) => ({ name: 'X', vue: { components: { X: { props: vue } } }, react: { components: { X: { props: react } } } })

test('o comentário do componente vence, o do outro adaptador vem depois, e o glossário por último', () => {
  const [{ vue, react }] = describeProps([piece([{ name: 'open', description: 'A própria' }, { name: 'tone' }, { name: 'disabled' }], [{ name: 'open' }, { name: 'tone', description: 'O tom' }])])
  assert.deepEqual(vue.components.X.props.map(({ description }) => description), ['A própria', 'O tom', glossaryOf('X', 'disabled')])
  assert.equal(react.components.X.props[0].description, 'A própria')
})
test('o mesmo nome com outro sentido tem descrição por componente', () => {
  assert.notEqual(glossaryOf('Metric', 'value'), glossaryOf('Input', 'value'))
  assert.match(glossaryOf('Checkbox', 'modelValue'), /indeterminate/)
})
test('lacuna crítica nova reprova; a comum entra na fila', () => {
  const pieces = [piece([{ name: 'open' }, { name: 'columns' }, { name: 'velho', deprecated: 'use novo' }])]
  assert.deepEqual(checkProps(pieces), ['X.open (vue): propriedade crítica sem descrição'])
  assert.deepEqual(gapsOf(pieces), { total: 3, missing: [{ component: 'X', side: 'vue', prop: 'open', critical: true }, { component: 'X', side: 'vue', prop: 'columns', critical: false }] })
  assert.match(checkProps([piece([{ name: 'columns', description: 'Columns.' }])])[0], /só repete o nome/)
  for (const name of CRITICAL.filter((item) => !['errors', 'errorKey', 'guard', 'form', 'to', 'initialFocus'].includes(item))) assert.ok(glossaryOf('X', name), name)
})
