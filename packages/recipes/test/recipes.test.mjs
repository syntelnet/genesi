// O contrato das peças em dados, a precedência entre padrão e identidade e a conferência das receitas
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { ANATOMY, MARKS, STATES, classesOf, validateRecipes } from '../src/check.js'
import { recipes, recipesOf, structure } from '../src/recipes.js'
import { ROLES } from '../../tokens/src/roles.js'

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
  for (const { piece, part, classes } of all) assert.doesNotMatch(classes, /undefined|null|\$\{|-(\s|$)/, `${piece}.${part}`)
})

// O Tailwind gera a folha a partir de todas as combinações, e cada variante nova multiplica as que já existem. O limite é por parte: assim a
// peça nova não gasta a folga das outras, e a explosão aparece onde nasce. Doze cabe em três escolhas pequenas (3 × 2 × 2)
const PART_LIMIT = 12
/** Acima do limite, com o motivo. O número é o de hoje: crescer pede que alguém o mude aqui */
const LARGER = { 'button.root': [54, 'Nove variantes com nome, três tamanhos e só o ícone. As três de fluxo (outline-success, -primary e -warning) estão na lista de candidatas a sair'] }
/** As combinações de cada peça hoje. Peça nova entra aqui; número que muda também, e o CHANGELOG conta */
const TODAY = { button: 55, input: 4, textarea: 1, field: 14, surface: 12, checkbox: 2, radioGroup: 7, switch: 2, dialog: 13 }
const sizes = (anatomy) => Object.entries(anatomy).flatMap(([piece, parts]) => Object.entries(parts).map(([part, { variants = {} }]) => [`${piece}.${part}`, Object.values(variants).reduce((total, values) => total * values.length, 1)]))
const exploded = (anatomy) => sizes(anatomy).filter(([name, total]) => total > (LARGER[name]?.[0] ?? PART_LIMIT)).map(([name, total]) => `${name}: ${total}`)

test('nenhuma parte multiplica variantes além do limite dela, e o crescimento é registrado', () => {
  assert.deepEqual(exploded(ANATOMY), [], 'uma variante nova multiplica as outras; prefira uma receita da identidade')
  const now = {}
  for (const [name, total] of sizes(ANATOMY)) now[name.split('.')[0]] = (now[name.split('.')[0]] ?? 0) + total
  assert.deepEqual(now, TODAY)
  for (const [name, [total, why]] of Object.entries(LARGER)) assert.ok(why && sizes(ANATOMY).some(([part, size]) => part === name && size === total), `${name}: exceção sobrando`)
  // O controle: uma variante a mais no botão, ou uma peça nova com quatro escolhas, e as outras continuam de fora
  const more = (piece, part, variants) => ({ ...ANATOMY, [piece]: { ...ANATOMY[piece], [part]: { variants: { ...ANATOMY[piece]?.[part]?.variants, ...variants } } } })
  assert.deepEqual(exploded(more('button', 'root', { loading: [false, true] })), ['button.root: 108'])
  assert.deepEqual(exploded(more('surface', 'root', { elevation: ['flat', 'raised'] })), ['surface.root: 24'])
  assert.deepEqual(exploded(more('tag', 'root', { tone: ['a', 'b', 'c', 'd'], size: ['sm', 'md'], bordered: [false, true] })), ['tag.root: 16'])
})

test('precedência: a identidade substitui só a parte que declara; sem identidade, a padrão', () => {
  const identity = { name: 'teste', recipes: { button: { root: () => 'minha' } } }
  assert.equal(recipesOf(identity, 'button').root(), 'minha')
  assert.equal(recipesOf(identity, 'button').spinner, recipes.button.spinner)
  assert.equal(recipesOf(identity, 'surface').root, recipes.surface.root)
  assert.deepEqual(recipesOf(null, 'button'), recipes.button)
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
  // Sem nome, a identidade muda só a forma
  assert.deepEqual(validateRecipes({}).errors, [])
  assert.deepEqual(validateRecipes({ name: '' }).errors, ['name: é o nome da identidade, o mesmo dos dados; para mudar só a forma, retire'])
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

test('tamanho de letra com nome próprio é aviso quando disputa o lugar da cor', () => {
  const root = (classes) => check({ button: { root: () => classes } }).warnings
  const message = (name, other) => `button.root: text-${name} e text-${other} contam como duas cores, e só a última fica. Se text-${name} é um tamanho, chame de text-size-${name}`
  assert.deepEqual(root('text-corpo text-primary-foreground'), [message('corpo', 'primary-foreground')])
  assert.deepEqual(root('text-blue-600 hover:text-corpo hover:text-link/80'), [message('corpo', 'link')])
  assert.deepEqual(root(`${recipes.button.root()} text-corpo`), [message('corpo', 'primary-foreground')])
  for (const classes of ['text-corpo', 'text-size-corpo text-link', 'text-sm text-link text-center', 'text-[13px] text-link', 'text-corpo hover:text-link', 'text-base/6 text-muted-foreground/80', 'dark:hover:text-corpo hover:text-link', 'text-white text-blue-600']) assert.deepEqual(root(classes), [], classes)
  // Nenhuma receita padrão avisa, e todo papel de cor é reconhecido
  assert.deepEqual(check(recipes), { errors: [], warnings: [] })
  for (const name of Object.keys(ROLES).filter((role) => ROLES[role].type === 'color' && !/^(?:syntax|glass)/.test(role))) assert.deepEqual(root(`text-${name} text-on-color`), [], name)
})

test('campo sem o anel do plugin de formulários: está na estrutura, que nenhuma receita substitui', () => {
  for (const piece of ['input', 'textarea']) assert.equal(structure[piece].root, 'field-focus')
})

test('o guia do README: o exemplo é válido, e a tabela tem todas as peças, partes e variantes', async () => {
  const guide = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const [, code] = guide.match(/```js\n(import \{ recipes \}[\s\S]*?)```/)
  const { norte } = await import(`data:text/javascript,${encodeURIComponent(code.replace('@genesi/recipes', new URL('../src/recipes.js', import.meta.url).href))}`)
  assert.deepEqual(validateRecipes(norte), { errors: [], warnings: [] })
  for (const [piece, parts] of Object.entries(ANATOMY)) {
    const row = guide.split('\n').find((line) => line.startsWith(`| \`${piece}\` |`)) ?? ''
    for (const name of Object.entries(parts).flatMap(([part, { variants = {} }]) => [part, ...Object.keys(variants)])) assert.ok(row.includes(`\`${name}\``), `${piece}: falta ${name} no README`)
  }
})
