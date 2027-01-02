// A identidade em dados: o que se aceita, o que se recusa e o que sai. Não lê dist/, que outro teste está gerando
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { GROUPS, ROLES, identityCss, resolveIdentity, validateIdentity } from '../src/index.js'
import { sheet } from '../src/sheet.js'

const read = (path) => JSON.parse(readFileSync(join(import.meta.dirname, path), 'utf8'))
const farol = read('fixtures/farol.json')
/** Cópia com uma mudança: change(copia) */
const withChange = (change) => { const copy = structuredClone(farol); change(copy); return copy }
const errorsOf = (change) => validateIdentity(withChange(change)).errors

test('identidade válida: sem erro, e o aviso só fala dos grupos que ela não declara', () => {
  const { errors, warnings } = validateIdentity(farol)
  assert.deepEqual(errors, [])
  assert.deepEqual(warnings, ['light', 'dark'].flatMap((mode) => Object.entries(GROUPS).map(([group, use]) => `modes.${mode}: o grupo ${group} não foi declarado; ${use} ficam sem cor nesta identidade`)))
})

test('o CSS separa identidade, modo e densidade, e só fala do próprio escopo', () => {
  const css = identityCss(farol)
  const blocks = Object.fromEntries([...css.matchAll(/(?<=\n) *(\[data-genesi-scope[^{]*) \{([^}]*)\}/g)].map(([, selector, body]) => [selector.replace(/\s*\n\s*/g, ' '), body]))
  // O trecho com os dois atributos; o que só tem nome, e segue a página; e o que só tem modo ou densidade, na identidade da página
  const at = (attribute) => `[data-genesi-scope='farol']${attribute}, :root${attribute} [data-genesi-scope='farol']:not(${attribute.split('=')[0]}]), :root[data-genesi-scope='farol'] ${attribute}:not([data-genesi-scope])`
  assert.deepEqual(Object.keys(blocks), ["[data-genesi-scope='farol'], :root[data-genesi-scope='farol'] [data-genesi-mode]:not([data-genesi-scope])", at("[data-genesi-mode='dark']"), at("[data-genesi-density='compact']")])
  const [light, dark, compact] = Object.values(blocks)
  // Tom da paleta vira valor; papel vira var(), resolvido no próprio trecho
  assert.match(light, /--primary: 11 85 99;/)
  assert.match(light, /--ring: var\(--primary\);/)
  assert.match(light, /--overlay: 0 0 0;/)
  assert.match(light, /--shadow-float: 0 4px 12px rgb\(43 29 18 \/ 0\.25\);/)
  assert.match(light, /--font-heading: 'Trebuchet MS', sans-serif;/)
  assert.match(light, /--font-heading-variation: 'wght' 650;/)
  assert.match(light, /--curve-entrance: cubic-bezier\(0, 0\.2, 0\.2, 1\);/)
  assert.match(dark, /--shadow-float: none;/)
  // Os eixos não se cruzam: nenhum papel aparece no modo e na densidade
  const names = (body) => [...body.matchAll(/--([\w-]+):/g)].map(([, name]) => name)
  assert.ok(names(dark).every((name) => ROLES[name].per === 'mode'))
  assert.deepEqual(names(compact), ['gutter', 'control-height'])
  assert.match(css, /@media screen \{\n {2}\[data-genesi-scope='farol'\]\[data-genesi-mode='dark'\]/)
  for (const selector of Object.keys(blocks)) for (const part of selector.split(', ')) assert.match(part, /\[data-genesi-scope='farol'\]/)
  assert.doesNotMatch(css, /\.dark|url\(|@import|@font-face|!important/)
})

test('geração repetível: a ordem em que se escreve não muda uma letra, e a entrada não é alterada', () => {
  const reversed = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).reverse().map(([key, item]) => [key, reversed(item)])) : value)
  const before = JSON.stringify(farol)
  assert.equal(identityCss(reversed(farol)), identityCss(farol))
  assert.equal(identityCss(farol), identityCss(farol))
  assert.equal(JSON.stringify(farol), before)
})

test('valores finais, para quem não usa CSS', () => {
  const { light, dark, density } = resolveIdentity(farol)
  assert.equal(light.ring, '#0b5563')
  assert.equal(light.card, '#fffaf3', 'o não declarado vem da própria identidade')
  assert.equal(dark['field-on-page'], '#2b1d12')
  assert.equal(light['shadow-line'], '0 0 0 1px rgb(234 217 191)')
  assert.equal(light.info, undefined)
  assert.deepEqual(density, { compact: { gutter: '0.75rem', 'control-height': '2rem' } })
})

test('só claro: vale, e pedir o escuro continua claro', () => {
  const only = withChange((copy) => delete copy.modes.dark)
  assert.deepEqual(validateIdentity(only).errors, [])
  assert.match(identityCss(only), /\[data-genesi-mode='dark'\]:not\(\[data-genesi-scope\]\) \{\n {2}color-scheme: light;\n\}/)
})

const INVALID = {
  'referência ausente, com sugestão': [(c) => (c.modes.light.primary = '{palette.mra}'), 'modes.light.primary: {palette.mra} não existe; você quis dizer "palette.mar"?'],
  'referência circular entre papéis': [(c) => (c.modes.light.primary = '{ring}'), 'modes.light.primary: o apelido dá a volta: primary → ring → primary; um deles precisa de um valor'],
  'referência circular na paleta': [(c) => (c.palette.mar = '{palette.acao}'), 'palette.mar: o apelido dá a volta: palette.mar → palette.acao → palette.mar; um deles precisa de um valor'],
  'referência circular por um padrão do framework': [(c) => (c.modes.dark.foreground = '{card-foreground}'), 'modes.dark.foreground: o apelido dá a volta: foreground → card-foreground → foreground; um deles precisa de um valor'],
  'apelido de outro tipo': [(c) => (c.modes.light.border = '{gutter}'), 'modes.light.border: é do tipo color e aponta para gutter, do tipo dimension'],
  'papel obrigatório ausente': [(c) => delete c.modes.dark.ring, 'modes.dark.ring: papel obrigatório ausente (foco do teclado)'],
  'papel declarado num modo só': [(c) => delete c.modes.dark.link, 'modes.dark.link: declarado só em modes.light; declare nos dois modos ou em nenhum'],
  'grupo pela metade': [(c) => { c.modes.light.success = c.modes.dark.success = '#0a7a3b' }, 'modes.light.warning: o grupo status se declara inteiro: falta este'],
  'papel desconhecido': [(c) => (c.modes.light['primary-hovr'] = '#000'), 'modes.light.primary-hovr: papel desconhecido; você quis dizer "primary-hover"?'],
  'cor em base': [(c) => (c.base.success = '#0a7a3b'), 'base.success: muda com o modo: declare em modes.light e modes.dark'],
  'canto no modo': [(c) => (c.modes.dark['corner-window'] = '8px'), 'modes.dark.corner-window: não muda com o modo nem com a densidade: declare em base'],
  'cor na densidade': [(c) => (c.density.compact.border = '#000'), 'density.compact.border: muda com o modo: declare em modes.light e modes.dark'],
  'cor com transparência': [(c) => (c.modes.light.border = '#00000080'), 'modes.light.border: #00000080 tem transparência, que o papel não guarda; use a cor opaca e aplique a transparência no uso, como bg-primary/50'],
  'cor por nome': [(c) => (c.modes.light.border = 'red'), 'modes.light.border: "red" não é uma cor aceita; escreva em hexadecimal, como "#1a2b3c", ou aponte para outra, como "{palette.azul}"'],
  'medida sem unidade': [(c) => (c.base['corner-control'] = '8'), 'base.corner-control: "8" está sem unidade; escreva "8px"'],
  'unidade inválida': [(c) => (c.base['corner-control'] = '1rm'), 'base.corner-control: a unidade "rm" não é aceita; use px ou rem, como "0.5rem"'],
  'medida negativa': [(c) => (c.density.compact.gutter = '-4px'), 'density.compact.gutter: "-4px" é negativo; use zero ou mais'],
  'tempo em unidade de medida': [(c) => (c.base['duration-fast'] = '80px'), 'base.duration-fast: a unidade "px" não é aceita; use ms ou s, como "200ms"'],
  'curva com tempo fora de 0 a 1': [(c) => (c.base['curve-exit'] = [1.2, 0, 1, 1]), 'base.curve-exit: na curva [1.2,0,1,1], o primeiro e o terceiro número são tempo e vão de 0 a 1'],
  'fonte com aspas dentro': [(c) => (c.base['font-text'] = ["'Verdana'; color: red"]), 'base.font-text: "\'Verdana\'; color: red" não é um nome de fonte; escreva uma lista de nomes, sem aspas dentro, como ["Georgia", "serif"]'],
  'sombra com cor transparente': [(c) => (c.modes.light['shadow-float'].color = '#00000033'), 'modes.light.shadow-float: na cor da sombra, #00000033 tem transparência, que o papel não guarda; use "color" opaca e "alpha"'],
  'sombra que aponta para o nada': [(c) => (c.modes.light['shadow-float'].color = '{palette.breu}'), 'modes.light.shadow-float: na cor da sombra, {palette.breu} não existe'],
  'nomes iguais na paleta': [(c) => (c.palette.Mar = '#000000'), 'palette.Mar: repete palette.mar, só com outra caixa; dê nomes diferentes'],
  'paleta que aponta para papel': [(c) => (c.palette.acao = '{primary}'), 'palette.acao: a paleta não aponta para papel ({primary}); o papel é que aponta para ela'],
  'nome que não serve de atributo': [(c) => (c.name = "Farol'] *"), 'name: use minúsculas, números e hífen, começando por letra, como "norte"; é o valor de data-genesi-scope'],
  'modo desconhecido': [(c) => (c.modes.drak = {}), 'modes.drak: modo desconhecido; você quis dizer "dark"?; os aceitos são light e dark'],
  'chave desconhecida': [(c) => (c.densty = {}), 'densty: chave desconhecida; você quis dizer "density"?; as aceitas são name, description, palette, base, modes, density'],
}
for (const [title, [change, message]] of Object.entries(INVALID)) {
  test(`recusa: ${title}`, () => {
    const errors = errorsOf(change)
    assert.ok(errors.includes(message), `esperado:\n  ${message}\nveio:\n  ${errors.join('\n  ')}`)
    assert.throws(() => identityCss(withChange(change)), /erros?:\n {2}- /, 'com erro, nada é gerado')
  })
}

test('um engano dá uma mensagem, e não uma em cada papel que depende dele', () => {
  assert.deepEqual(errorsOf((copy) => (copy.modes.light.primary = 'azul')).length, 1)
  assert.deepEqual(errorsOf((copy) => (copy.modes.light.primary = '#12')).length, 1)
})

test('entrada que nem é uma identidade não derruba a conferência', () => {
  for (const value of [null, 'farol', [], {}, { name: 'x', modes: { light: null } }, { name: 'x', palette: 3, modes: [] }]) assert.ok(validateIdentity(value).errors.length)
})

test('duas identidades juntas: cada uma no seu bloco; o mesmo nome é recusado', () => {
  const outro = { ...farol, name: 'cais' }
  const css = identityCss([farol, outro])
  assert.ok(css.includes(identityCss(farol).split('\n').slice(1).join('\n')))
  assert.ok(css.includes("[data-genesi-scope='cais'][data-genesi-mode='dark']"))
  assert.throws(() => identityCss([farol, { ...farol }]), /Duas identidades se chamam "farol"/)
})

test('contraste e fonte sem família genérica são avisos: não impedem', () => {
  const weak = withChange((copy) => { copy.modes.light['muted-foreground'] = '#b8a48f'; copy.base['font-text'] = ['Verdana'] })
  const { errors, warnings } = validateIdentity(weak)
  assert.deepEqual(errors, [])
  assert.ok(warnings.includes('modes.light: contraste de muted-foreground sobre background é 2,31, abaixo de 4,5'), warnings.join('\n'))
  assert.ok(warnings.some((item) => item.startsWith('base.font-text: a lista não termina numa família genérica')))
})

test('par suave de uma situação: opcional, com a camada no lugar, e medido quando alguém o declara', () => {
  const { light } = resolveIdentity(farol)
  for (const status of ['error', 'success', 'warning', 'info']) assert.deepEqual(['', '-foreground', '-muted-foreground'].map((end) => light[`${status}-soft${end}`]), [light.layer, light.foreground, light['muted-foreground']], status)
  const own = (values) => validateIdentity(withChange((copy) => { for (const mode of ['light', 'dark']) Object.assign(copy.modes[mode], values) })).warnings.filter((item) => item.includes('soft'))
  assert.deepEqual(own({ 'warning-soft': '#ffe9b8', 'warning-soft-foreground': '#4a2f00', 'warning-soft-muted-foreground': '#5f4310' }), [])
  // Só o fundo: o texto de sempre é conferido sobre ele
  assert.ok(own({ 'warning-soft': '#7a7a7a' }).some((item) => item.startsWith('modes.light: contraste de warning-soft-foreground sobre warning-soft é ')))
  // Cor com transparência não entra num papel: a mensagem diz o que fazer
  assert.ok(errorsOf((copy) => { copy.modes.light['error-soft'] = copy.modes.dark['error-soft'] = '#b4231814' }).some((item) => item.startsWith('modes.light.error-soft: ')))
})

test('a folha do escopo não deixa papel sem ponto de partida e não tem valor de cor', () => {
  const first = sheet.slice(0, sheet.indexOf('@media screen'))
  for (const [name, { fallback }] of Object.entries(ROLES)) {
    assert.match(first, new RegExp(`\\n {2}--${name}: ${fallback === undefined ? 'initial' : '[^;]+'};`), name)
  }
  assert.doesNotMatch(sheet, /Archivo|Inter\b|150 0 24|251 44 54/)
  // Papel com ponto de partida nunca pesa mais que a identidade: ali tudo é :where
  assert.match(first, /:where\(\[data-genesi-scope\], \[data-genesi-mode\]\) \{/)
  // Fora do escopo, nada
  for (const [, selector] of sheet.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/^\s*([^@\s{}][^{}]*)\{/gm)) for (const part of selector.split(/,(?![^(]*\))/)) assert.match(part.trim(), /^(:where\(|:is\()?(:root)?\[data-genesi-(scope|mode)/)
})

test('o guia não envelhece: o exemplo mínimo é válido e as mensagens mostradas são as de verdade', () => {
  const guide = readFileSync(join(import.meta.dirname, '../README.md'), 'utf8')
  const example = JSON.parse(guide.match(/```json\n([\s\S]*?)```/)[1])
  assert.deepEqual(validateIdentity(example).errors, [])
  assert.deepEqual(Object.keys(example.modes.light).sort(), Object.keys(ROLES).filter((name) => ROLES[name].fallback === undefined && !ROLES[name].group).sort())
  const { light } = example.modes
  Object.assign(light, { primary: '{palette.azu}', ring: '{link}', link: '{ring}' })
  delete light.error
  example.base['corner-control'] = '8'
  example.palette.Azul = '#000'
  const { errors } = validateIdentity(example)
  for (const line of guide.match(/```text\n([\s\S]*?)```/)[1].trim().split('\n')) assert.ok(errors.includes(line), `${line}\n\nsaiu:\n${errors.join('\n')}`)
})
