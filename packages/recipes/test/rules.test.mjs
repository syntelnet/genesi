// As regras acusam o que devem, deixam passar o que devem, e valem nas receitas e nas peças que já leem receitas, em Vue e React
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { classesOf } from '../src/experimental-check.js'
import { recipes, structure } from '../src/experimental.js'
import { APPEARANCE, RULES, breaks } from './rules.mjs'

const packages = join(import.meta.dirname, '../..')
const read = (path) => ({ path, text: readFileSync(join(packages, path), 'utf8') })
const folder = (path, pattern) => readdirSync(join(packages, path)).filter((name) => pattern.test(name)).map((name) => read(`${path}/${name}`))
/** As peças que já não têm aparência própria. A peça que passar a ler receita entra aqui */
const PIECES = [
  ...folder('ui-vue/src/experimental', /\.(vue|js)$/), ...folder('ui-react/src/experimental', /\.tsx?$/),
  ...['components/button/Button', 'components/input/Input', 'components/surface/Surface', 'blocks/form-field/FormField', 'components/checkbox/Checkbox', 'components/radio-group/RadioGroup', 'components/switch/Switch'].flatMap((name) => [read(`ui-vue/src/${name}.vue`), read(`ui-react/src/${name}.tsx`)]),
  read('ui-vue/src/components/radio-group/RadioGroupItem.vue'),
]
const RECIPES = ['button', 'field', 'surface', 'dialog', 'experimental', 'experimental-dialog', 'experimental-choice', 'experimental-check'].map((name) => read(`recipes/src/${name}.js`))
/** Os textos de classe escritos no componente, sem comentário */
const written = (text) => [...text.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$|<!--[\s\S]*?-->/gm, '').matchAll(/class(?:Name)?=(?:"([^"]*)"|\{(.*?)\}(?=[\s/>]))|\bcn\((.*)\)/g)].map((match) => match[1] ?? match[2] ?? match[3])

for (const [name, { pattern, bad, good }] of Object.entries(RULES)) {
  test(`regra "${name}": acusa e deixa passar`, () => {
    for (const text of bad) assert.match(text, pattern)
    for (const text of good) assert.doesNotMatch(text, pattern)
  })
}

test('receitas e peças seguem as regras do framework, nos dois adaptadores', () => {
  assert.ok(PIECES.length > 20)
  for (const { path, text } of [...PIECES, ...RECIPES]) assert.deepEqual(breaks(text, 'framework'), [], path)
})

test('a peça não escreve aparência: tudo o que se vê vem da receita', () => {
  for (const { path, text } of PIECES) for (const classes of written(text)) assert.doesNotMatch(classes.replace(/recipes[\w.]*\([^)]*\)?/g, ''), APPEARANCE, path)
  // A conferência enxerga o que havia antes nestas peças
  for (const text of ['<LoaderCircle class="h-4 w-4 shrink-0" />', "cn(recipes.root({ size }), 'pl-10', className)", '<span className="text-muted-foreground">']) assert.ok(written(text).some((classes) => APPEARANCE.test(classes)), text)
  assert.ok(written('<span class="sr-only">').every((classes) => !APPEARANCE.test(classes)))
})

test('a estrutura não tem cor, canto, sombra, letra nem espaço', () => {
  const texts = Object.values(structure).flatMap((parts) => Object.values(parts)).flatMap((value) => (typeof value === 'function' ? [value(), value({ body: true })] : [value]))
  // A única medida é o limite da janela dentro da tela
  for (const text of texts) assert.doesNotMatch(text, APPEARANCE)
  assert.match('absolute rounded-control', APPEARANCE)
})

test('a aparência publicada é conferida à parte: outra identidade a contraria sem quebrar o framework', () => {
  // A janela flutua, e a opção e a chave são redondas: é como o Genesi as publica
  const usual = { dialog: 'sombra só no que flutua', radioGroup: 'sem pílula em controle', switch: 'sem pílula em controle' }
  const flat = (identity) => classesOf(identity).filter(({ piece, classes }) => breaks(classes, 'published').some((name) => name !== usual[piece])).map(({ piece, part }) => `${piece}.${part}`)
  assert.deepEqual(flat(), [])
  const raised = { name: 'relevo', recipes: { surface: { root: (variants) => `${recipes.surface.root(variants)} shadow-lg` }, button: { root: () => 'h-control rounded-full bg-primary' } } }
  assert.deepEqual([...new Set(flat(raised))], ['button.root', 'surface.root'])
  for (const { classes } of classesOf(raised)) assert.deepEqual(breaks(classes, 'framework'), [])
})
