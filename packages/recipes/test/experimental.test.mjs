// O contrato das peças em dados, a precedência entre padrão e identidade e a conferência das receitas
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buttonVariants, surfaceVariants } from '../src/index.js'
import { ANATOMY, MARKS, STATES, classesOf, validateRecipes } from '../src/experimental-check.js'
import { recipes, recipesOf } from '../src/experimental.js'

const keys = (object) => Object.fromEntries(Object.entries(object).map(([name, parts]) => [name, Object.keys(parts).sort()]))
const check = (list) => validateRecipes({ name: 'teste', recipes: list })

test('contrato e receitas padrão têm as mesmas peças e partes, e os estados existem', () => {
  assert.deepEqual(keys(ANATOMY), keys(recipes))
  for (const parts of Object.values(ANATOMY)) for (const { states = [], marks } of Object.values(parts)) for (const state of states) assert.ok(state in (marks ? MARKS : STATES), state)
})

test('as combinações têm número fixo, e nenhuma classe é montada aos pedaços', () => {
  const all = classesOf()
  const expected = Object.values(ANATOMY).flatMap(Object.values).reduce((total, { variants = {} }) => total + Object.values(variants).reduce((product, values) => product * values.length, 1), 0)
  assert.equal(all.length, expected)
  assert.ok(expected <= 120, `são ${expected}: uma variante nova multiplica as outras; prefira uma receita da identidade`)
  for (const { piece, part, classes } of all) assert.doesNotMatch(classes, /undefined|null|\$\{|-(\s|$)/, `${piece}.${part}`)
})

test('precedência: a identidade substitui só a parte que declara; sem identidade, a forma publicada', () => {
  const identity = { name: 'teste', recipes: { button: { root: () => 'minha' } } }
  assert.equal(recipesOf(identity, 'button').root(), 'minha')
  assert.equal(recipesOf(identity, 'button').spinner, recipes.button.spinner)
  assert.equal(recipesOf(identity, 'surface').root, recipes.surface.root)
  assert.equal(recipesOf(null, 'button').root, buttonVariants)
  assert.equal(recipesOf(null, 'surface').root, surfaceVariants)
})

test('a identidade troca o material, e o vidro leva o tom da camada junto', () => {
  const glass = recipes.surface.root({ tone: 'card', material: 'frosted' })
  assert.match(glass, /material-frosted/)
  assert.match(glass, /\[--glass:var\(--card\)\]/)
  assert.doesNotMatch(glass, /bg-card/)
  assert.doesNotMatch(recipes.surface.root({ tone: 'background', material: 'frosted' }) + recipes.surface.root({ tone: 'card' }), /--glass/)
})

test('identidade válida: sem receita, com soma e com classe própria', () => {
  for (const list of [undefined, {}, { button: { root: (variants) => `${recipes.button.root(variants)} px-3` } }, { field: { label: () => 'meu-rotulo', icon: () => '' } }]) assert.deepEqual(check(list), { errors: [], warnings: [] })
})

test('identidade com erro: diz onde e o que fazer', () => {
  const cases = {
    'surfase: não existe; você quis dizer "surface"?': { surfase: {} },
    'button.rot: não existe; você quis dizer "root"?': { button: { rot: () => 'x' } },
    'input.moldura: não existe; há root, icon, inset': { input: { moldura: () => 'x' } },
    'input.root: a receita é uma função que devolve classes, e veio string': { input: { root: 'px-2' } },
    'input.root: devolveu undefined com nenhuma variante; o esperado é um texto': { input: { root: () => undefined } },
    'button.root: "undefined" no meio das classes: alguma parte da soma não existe': { button: { root: () => `${recipes.button.size} px-3` } },
    "field.label: dá erro com nenhuma variante: Cannot destructure property 'inline' of 'undefined' as it is undefined.": { field: { label: ({ inline }) => (inline ? 'a' : 'b') } },
  }
  for (const [message, list] of Object.entries(cases)) assert.ok(check(list).errors.includes(message), `${message}\n\nsaiu:\n${check(list).errors.join('\n')}`)
  assert.deepEqual(validateRecipes({}).errors, ['name: falta o nome da identidade, o mesmo dos dados'])
})

test('contorno de foco retirado é aviso; trocado por outro, não', () => {
  const root = (classes) => check({ button: { root: () => classes } }).warnings
  for (const classes of ['bg-primary outline-none', 'focus-visible:outline-none', 'focus:outline-0 px-3']) assert.deepEqual(root(classes), ['button.root: tira o contorno de foco e não põe outro no lugar'], classes)
  for (const classes of ['px-3', 'outline-none focus-visible:ring-2', 'focus:outline-none focus-visible:outline-2 focus-visible:outline-ring']) assert.deepEqual(root(classes), [], classes)
  // Nos controles de escolha, o foco vem por atributo
  assert.equal(check({ switch: { root: () => 'data-[focus-visible]:outline-none' } }).warnings.length, 1)
  assert.deepEqual(check({ switch: { root: () => 'outline-none data-[focus-visible]:ring-2' } }).warnings, [])
  // Parte que não recebe foco não entra
  assert.deepEqual(check({ surface: { root: () => 'outline-none' } }).warnings, [])
})

test('o guia do README: o exemplo é válido, e a tabela tem todas as peças, partes e variantes', async () => {
  const guide = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const [, code] = guide.match(/```js\n(import \{ recipes \}[\s\S]*?)```/)
  const { norte } = await import(`data:text/javascript,${encodeURIComponent(code.replace('@syntelnet/recipes/experimental', new URL('../src/experimental.js', import.meta.url).href))}`)
  assert.deepEqual(validateRecipes(norte), { errors: [], warnings: [] })
  for (const [piece, parts] of Object.entries(ANATOMY)) {
    const row = guide.split('\n').find((line) => line.startsWith(`| \`${piece}\` |`)) ?? ''
    for (const name of Object.entries(parts).flatMap(([part, { variants = {} }]) => [part, ...Object.keys(variants)])) assert.ok(row.includes(`\`${name}\``), `${piece}: falta ${name} no README`)
  }
})
