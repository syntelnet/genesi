// O inventário, o que cada peça aceita e a separação entre o que está no npm, o experimental e o legado
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { levelsOf, parseCsv } from '../../src/docs/levels.js'
import { resolveIdentity } from '../../../../packages/tokens/experimental/index.js'
import { catalogOf } from '../catalog.mjs'
import { checkCounts, checkLevels } from './check.mjs'
import { ROOT } from './packages.mjs'
import { legacyText, pieceText } from './text.mjs'
import { markLegacy, passThrough } from './vue.mjs'

const read = (file) => readFileSync(join(ROOT, file), 'utf8')

test('CSV: vírgula, aspas e quebra de linha dentro do campo', () => {
  assert.deepEqual(parseCsv('id,nome\r\na,"Cor, cópia"\nb,"diz ""oi""\nlá"\n'), [{ id: 'a', nome: 'Cor, cópia' }, { id: 'b', nome: 'diz "oi"\nlá' }])
  assert.throws(() => parseCsv('id,nome\na\nb,c'), /1 campos/)
  assert.throws(() => parseCsv('id\n"a'), /aspas abertas/)
})
test('inventário: a soma fecha, e a marca está fora', () => {
  const { rows, recipes, pending, legacy } = levelsOf(read('inventory/catalog.csv'))
  assert.equal(recipes.size + pending.size + legacy.size, rows.length)
  assert.deepEqual([...legacy].sort(), ['brain-red', 'syntel-credit'])
})

const piece = (name, more = {}) => ({ name, id: `componentes-${name.toLowerCase()}`, section: 'Componentes', group: 'Ações', slug: name.toLowerCase(), inventory: name.toLowerCase(), path: name.toLowerCase(), status: 'stable', stories: [], docs: { guide: {} }, vue: { exports: [name], needs: [], components: { [name]: { props: [] } } }, react: { exports: [name], needs: [], components: { [name]: { props: [] } } }, ...more })

test('catálogo e inventário: peça a mais, a menos e concluída sem prova', () => {
  const levels = { rows: [{ id: 'button' }, { id: 'tag' }], recipes: new Set(['button']) }
  const button = piece('Button', { docs: { guide: { recipe: 'button' } } })
  assert.deepEqual(checkLevels([button, piece('Tag')], levels, { Button: { vue: 'x', react: 'x' } }), [])
  const errors = checkLevels([piece('Button'), piece('Novo')], levels, {}).join('\n')
  for (const expected of ['falta novo', 'tag não está no catálogo', 'e ela não descreve receita', 'sem exemplo de fora']) assert.ok(errors.includes(expected), expected)
})
test('número de peças escrito num texto', () => {
  const pieces = [piece('Button', { recipes: true }), piece('Tag'), piece('Marca', { legacy: true })]
  assert.deepEqual(checkCounts('São **2 peças**, e **1 peças**.', pieces, 'a'), [])
  assert.deepEqual(checkCounts('São **3 peças**.', pieces, 'a'), ['a:1: diz 3 peças; são 2 no catálogo e 1 com receita'])
})
test('índice: publicado, experimental e legado não se misturam', () => {
  const shell = piece('Casca', { vue: { exports: ['Casca'], needs: [], components: markLegacy({ Casca: { props: [{ name: 'title' }, { name: 'credit' }] } }, { Casca: { props: [{ name: 'title' }] } }) } })
  const mark = piece('Marca', { legacy: true })
  const index = catalogOf({ pieces: [piece('Button', { recipes: true }), shell, mark], anatomy: {}, versions: {}, examples: { Button: { vue: 'x' } }, experimental: [{ import: '@syntelnet/ui-vue/experimental', exports: ['GenesiScope'], published: true, version: '0.6.0' }] })
  assert.deepEqual(index.pieces.map((item) => [item.name, item.customization, item.testedOutside]), [['Button', 'theme+recipes', false], ['Casca', 'theme', false]], 'ter exemplo não é ter prova')
  assert.deepEqual(index.legacy.pieces.map((item) => item.name), ['Marca'])
  assert.deepEqual(index.legacy.props, [{ component: 'Casca', prop: 'credit' }])
  assert.deepEqual(index.experimental, [{ import: '@syntelnet/ui-vue/experimental', exports: ['GenesiScope'], published: true, version: '0.6.0' }])
  assert.ok(index.distributions.some(({ status, registry }) => status === 'candidate' && registry === null))
  const versions = { 'ui-vue': '1', 'ui-react': '1' }
  assert.match(pieceText(shell, versions, {}, {}), /\| `credit` \|.*\*\*Legada:\*\*/)
  assert.match(legacyText([shell, mark], (one) => pieceText(one, versions, {}, {})), /`credit`, de `Casca`[\s\S]*## Marca/)
})
test('O que instalar hoje: as cores para copiar são as da identidade neutra', () => {
  const modes = resolveIdentity(JSON.parse(read('distribution/identity.json')))
  const css = read('apps/docs/src/docs/Install.mdx').match(/(@theme[\s\S]*?)```/)[1]
  assert.doesNotMatch(css, /@layer/, 'dentro de uma camada, o tema do pacote vence')
  const rgb = (hex) => hex.match(/[\da-f]{2}/gi).slice(0, 3).map((pair) => parseInt(pair, 16)).join(' ')
  for (const [mode, block] of [['light', css.match(/:root \{([^}]+)/)[1]], ['dark', css.match(/\.dark \{([^}]+)/)[1]]]) {
    const told = [...block.matchAll(/--([\w-]+): ([\d ]+);/g)]
    assert.ok(told.length >= 13)
    for (const [, name, value] of told) assert.equal(value, rgb(modes[mode][name]), `${mode}: ${name}`)
  }
})
test('rota de transição: o que ela repassa à peça neutra conta como dela', () => {
  const outer = { props: [{ name: 'submitPartial', description: 'a da rota' }], events: ['abrir'], slots: ['default'] }
  const inner = { props: [{ name: 'modelValue' }, { name: 'submitPartial', description: 'a neutra' }], events: ['update:modelValue'], slots: ['outro'] }
  assert.deepEqual(passThrough(outer, inner, {}), { props: [outer.props[0], { name: 'modelValue' }], events: ['abrir', 'update:modelValue'], slots: ['default'] })
  assert.equal(passThrough(outer, inner, { inheritAttrs: false }), outer, 'quem não repassa não ganha nada')
  assert.equal(passThrough(outer, undefined, {}), outer)
})
