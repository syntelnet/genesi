// Testes dos tokens e do preset (node --test, sem dependência a mais)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { identityCss, validateIdentity } from '../experimental/index.js'
import { ROLES, fallbackOf } from '../experimental/roles.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
execFileSync(process.execPath, [join(root, 'scripts/build.mjs')], { stdio: 'ignore' })
const { light, dark, vars } = await import(join(root, 'dist/tokens.js'))
const css = readFileSync(join(root, 'dist/tokens.css'), 'utf8')
const theme = readFileSync(join(root, 'dist/theme.css'), 'utf8')

test('o vidro tem tom, opacidade e desfoque, com o tom vindo do fundo do tema', () => {
  assert.equal(vars.light['--glass'], 'var(--background)')
  assert.equal(vars.light['--glass-alpha'], '0.64')
  assert.equal(vars.dark['--glass-alpha'], '0.68')
  assert.equal(vars.light['--glass-blur'], '24px')
  // Valor final em cada tema, para quem não usa CSS
  assert.equal(light.glass, light.background)
  assert.equal(dark.glass, dark.background)
})

// Contraste no pior caso, sem contar o desfoque e o brilho (que só ajudam): preto puro atrás do vidro claro, branco
// puro atrás do escuro. Texto, texto secundário e link de dentro do vidro ficam acima de 4,5:1
const channel = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const luminance = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16))); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const [x, y] = [a, b].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
const over = (glass, alpha, behind) => { const mix = (i) => Math.round(parseInt(glass.slice(i, i + 2), 16) * alpha + parseInt(behind.slice(i, i + 2), 16) * (1 - alpha)); return '#' + [1, 3, 5].map((i) => mix(i).toString(16).padStart(2, '0')).join('') }

test('dentro do vidro, texto, secundário e link passam de 4,5:1 com preto ou branco puro atrás', () => {
  for (const [theme, behind] of [[light, '#000000'], [dark, '#ffffff']]) {
    for (const [tone, lift] of [['background', 0], ['layer', 0.06]]) {
      const surface = luminance(over(theme[tone], Number(theme['glass-alpha']) + lift, behind))
      for (const text of ['foreground', 'glass-muted-foreground', 'glass-link']) {
        const value = ratio(surface, luminance(theme[text]))
        assert.ok(value >= 4.5, `${text} sobre o vidro ${tone} (${behind} atrás): ${value.toFixed(2)}`)
      }
    }
  }
})

test('o escuro repete os tokens que dependem de outros, para valer num trecho escuro dentro de página clara', () => {
  for (const name of ['--glass', '--card-foreground', '--field', '--input', '--shadow-line']) {
    assert.ok(name in vars.dark, `${name} no .dark`)
  }
  // Os que não mudam nem dependem de outros continuam só no :root
  assert.ok(!('--radius' in vars.dark))
  assert.match(css, /\.dark \{[^}]*--glass: var\(--background\);/)
})

// O plugin do Genesi no preset: chama com funções que só guardam o que recebem
const { default: preset } = await import(join(root, 'tailwind-preset.js'))
const collected = { base: {}, components: {}, utilities: {} }
for (const plugin of preset.plugins) {
  plugin.handler?.({
    addBase: (rules) => Object.assign(collected.base, rules),
    addComponents: (rules) => Object.assign(collected.components, rules),
    addUtilities: (rules) => Object.assign(collected.utilities, rules),
    addVariant() {}, matchUtilities() {}, theme: () => ({}), config: () => ({}), e: (value) => value,
  })
}

test('material-frosted: opaco sem suporte, translúcido com desfoque e opaco com menos transparência', () => {
  const rule = collected.utilities['.material-frosted']
  assert.ok(rule, 'utilitário existe')
  assert.equal(rule.backgroundColor, 'rgb(var(--glass))')
  const supports = Object.entries(rule).find(([key]) => key.startsWith('@supports'))
  assert.ok(supports && supports[0].includes('backdrop-filter'))
  assert.equal(supports[1].backgroundColor, 'rgb(var(--glass) / calc(var(--glass-alpha) + var(--glass-lift, 0)))')
  assert.match(supports[1].backdropFilter, /blur\(var\(--glass-blur\)\)/)
  assert.equal(supports[1].WebkitBackdropFilter, supports[1].backdropFilter)
  const reduced = rule['@media (prefers-reduced-transparency: reduce)']
  assert.equal(reduced.backgroundColor, 'rgb(var(--glass))')
  assert.equal(reduced.backdropFilter, 'none')
  // Translúcido, as cores de dentro sobem um tom; opaco, voltam às de sempre
  assert.equal(supports[1]['--muted-foreground'], 'var(--glass-muted-foreground)')
  assert.equal(supports[1]['--link'], 'var(--glass-link)')
  assert.equal(reduced['--muted-foreground'], 'inherit')
  assert.equal(reduced['--link'], 'inherit')
  assert.ok(!('--muted-foreground' in rule), 'sem suporte, as cores não mudam')
})

test('o vidro não usa canto, sombra nem gradiente', () => {
  const text = JSON.stringify(collected.utilities['.material-frosted'])
  assert.doesNotMatch(text, /radius|shadow|gradient/i)
})

test('os cantos são retos por padrão, com um token por papel para o tema de cada projeto', () => {
  for (const name of ['--radius', '--corner-control', '--corner-surface', '--corner-window', '--field-outline']) {
    assert.equal(vars.light[name], '0px', name)
    // Fora do .dark: o valor que o projeto põe no :root vale também num trecho escuro
    assert.ok(!(name in vars.dark), `${name} no .dark`)
  }
  for (const role of ['control', 'surface', 'window']) {
    assert.match(theme, new RegExp(`--radius-${role}: var\\(--corner-${role}\\);`))
    assert.equal(preset.theme.extend.borderRadius[role], `var(--corner-${role})`)
  }
})

test('impressão: o tema escuro volta ao claro e o fundo da página fica branco, no CSS e no preset', () => {
  const print = css.slice(css.indexOf('@media print'))
  assert.ok(print.length > 20, 'tokens.css tem o bloco de impressão')
  assert.match(print, new RegExp(`\\.dark \\{[^}]*--background: ${vars.light['--background']};`))
  assert.match(print, new RegExp(`:root, \\.dark \\{ --page: ${vars.light['--background']}; \\}`))
  assert.match(print, /\.print-url\[href\^="http"\]::after/)
  // Todo token trocado no escuro volta ao valor claro
  for (const name of Object.keys(vars.dark)) assert.ok(print.includes(`${name}: ${vars.light[name]};`), name)

  const base = collected.base['@media print']
  assert.ok(base, 'o preset tem o bloco de impressão')
  assert.equal(base['.dark']['--background'], vars.light['--background'])
  assert.equal(base['.dark'].colorScheme, 'light')
  assert.equal(base[':root, .dark']['--page'], vars.light['--background'])
  // :root, .dark depois do .dark: no <html class="dark">, ganha o branco
  const keys = Object.keys(base)
  assert.ok(keys.indexOf(':root, .dark') > keys.indexOf('.dark'))
  assert.equal(base['@page'].margin, '16mm 14mm')
  // Mesma especificidade do .dark da tela: o bloco de impressão precisa vir depois dele para ganhar
  const order = Object.keys(collected.base)
  assert.ok(order.indexOf('@media print') > order.indexOf('.dark'), 'no preset, a impressão vem depois do .dark')
  assert.ok(css.indexOf('@media print') > css.indexOf('.dark {'), 'no tokens.css, a impressão vem depois do .dark')
})

test('os papéis publicados estão no contrato, com o mesmo tipo e os mesmos apelidos', () => {
  const source = JSON.parse(readFileSync(join(root, 'src/light.json'), 'utf8'))
  for (const group of Object.values(source).filter((item) => typeof item === 'object')) {
    for (const [name, token] of Object.entries(group).filter(([key]) => !key.startsWith('$'))) {
      // A cor do logotipo da Syntel fica fora do contrato, de propósito
      if (name === 'brand-symbol') continue
      assert.ok(ROLES[name], `${name} no contrato`)
      assert.equal(ROLES[name].type, token.$type ?? group.$type, name)
      // Apelido publicado (--secondary: var(--layer)) é também o padrão do contrato, para o escopo não divergir
      const alias = vars.light[`--${name}`].match(/^var\(--([\w-]+)\)$/)?.[1]
      if (alias) assert.equal(fallbackOf(name, 'light'), `{${alias}}`, name)
    }
  }
})

// Os valores atuais são uma identidade como outra: passam na conferência e geram as mesmas variáveis
test('os valores da Syntel, escritos como identidade, dão as variáveis publicadas', () => {
  const [one, two, tones] = ['light', 'dark', 'palette'].map((file) => JSON.parse(readFileSync(join(root, 'src', `${file}.json`), 'utf8')))
  const flat = (tree) => Object.fromEntries(Object.values(tree).filter((group) => typeof group === 'object').flatMap((group) => Object.entries(group).filter(([name]) => !name.startsWith('$')).map(([name, token]) => [name, token.$value])))
  const shadows = { '0 0 0 1px rgb(var(--border))': { spread: '1px', color: '{border}' }, '0 2px 6px rgb(0 0 0 / 0.2)': { y: '2px', blur: '6px', color: '#000000', alpha: 0.2 }, '0 2px 6px rgb(0 0 0 / 0.6)': { y: '2px', blur: '6px', color: '#000000', alpha: 0.6 } }
  const lightValues = flat(one)
  const pick = (values, inMode) => Object.fromEntries(Object.keys(lightValues).filter((name) => ROLES[name] && (ROLES[name].per === 'mode') === inMode)
    .map((name) => [name, shadows[values[name]] ?? values[name].replace(/^\{(?!palette)\w+\./, '{')]))
  const source = { name: 'atual', palette: flat(tones), base: pick(lightValues, false), modes: { light: pick(lightValues, true), dark: pick({ ...lightValues, ...flat(two) }, true) } }
  assert.deepEqual(validateIdentity(source), { errors: [], warnings: [] })
  const [first, second] = identityCss(source).split('@media screen').map((part) => Object.fromEntries([...part.matchAll(/(--[\w-]+): ([^;]+);/g)].map(([, name, text]) => [name, text])))
  for (const [name, value] of Object.entries(vars.light)) if (name !== '--brand-symbol') assert.equal(first[name], value, `${name} no claro`)
  for (const [name, value] of Object.entries(vars.dark)) assert.equal(second[name], value, `${name} no escuro`)
})

// O gerador recusa e diz onde, sem gravar nada. Numa cópia: o src de verdade não é tocado
const DEFECTS = {
  'cor inválida': ['light', (d) => (d.line.border.$value = 'red'), 'light.json, line.border: "red" não é uma cor aceita'],
  'cor com transparência': ['palette', (d) => (d.palette.white.$value = '#ffffff80'), 'palette.json, palette.white: #ffffff80 tem transparência'],
  'unidade inválida': ['light', (d) => (d.shape.gutter.$value = '1rm'), 'light.json, shape.gutter: a unidade "rm" não é aceita'],
  'apelido circular': ['light', (d) => { d.line.border.$value = '{line.ring}'; d.line.ring.$value = '{line.border}' }, 'light.json, line.border: o apelido dá a volta: line.border → line.ring → line.border'],
  'apelido sem destino': ['dark', (d) => (d.line.border.$value = '{palette.gray-81}'), 'dark.json, line.border: {palette.gray-81} não existe; você quis dizer "palette.gray-80"?'],
  'apelido de outro tipo': ['light', (d) => (d.line.border.$value = '{shape.gutter}'), 'light.json, line.border: é do tipo color e aponta para shape.gutter, do tipo dimension'],
  'nome repetido na paleta': ['palette', (d) => (d.outra = { $type: 'color', white: { $value: '#123456' } }), 'palette.json, outra.white: nome repetido, já usado por palette.white'],
  'papel ausente': ['light', (d) => delete d.action['primary-hover'], 'light.json: papel ausente: primary-hover'],
  'escuro sem par no claro': ['dark', (d) => (d.line.extra = { $value: '#000000' }), 'dark.json, line.extra: o claro não tem este token'],
}
test('o gerador recusa valor defeituoso, com o arquivo e o caminho, e não grava nada', () => {
  const copy = mkdtempSync(join(tmpdir(), 'genesi-tokens-'))
  try {
    for (const dir of ['src', 'scripts/build.mjs', 'experimental']) cpSync(join(root, dir), join(copy, dir), { recursive: true })
    writeFileSync(join(copy, 'package.json'), '{"type":"module"}')
    for (const [title, [file, change, message]] of Object.entries(DEFECTS)) {
      const path = join(copy, 'src', `${file}.json`)
      const good = readFileSync(path, 'utf8')
      const data = JSON.parse(good)
      change(data)
      writeFileSync(path, JSON.stringify(data))
      const { status, stderr } = spawnSync(process.execPath, [join(copy, 'scripts/build.mjs')], { encoding: 'utf8' })
      writeFileSync(path, good)
      assert.equal(status, 1, title)
      assert.ok(stderr.includes(message), `${title}: ${stderr}`)
      assert.ok(!existsSync(join(copy, 'dist')), `${title}: gravou`)
    }
    // Sem defeito, a cópia gera exatamente o mesmo, duas vezes
    for (let time = 0; time < 2; time++) {
      assert.equal(spawnSync(process.execPath, [join(copy, 'scripts/build.mjs')]).status, 0)
      for (const file of readdirSync(join(root, 'dist'))) assert.equal(readFileSync(join(copy, 'dist', file), 'utf8'), readFileSync(join(root, 'dist', file), 'utf8'), file)
    }
  } finally {
    rmSync(copy, { recursive: true, force: true })
  }
})

test('a entrada neutra não traz fonte, cor nem regra global da Syntel, no Tailwind 4 e no 3', async () => {
  const four = readFileSync(join(root, 'dist/experimental-theme.css'), 'utf8')
  assert.doesNotMatch(four, /Archivo|Inter\b|brand-symbol|tokens\.css|fonts\.css|url\(/)
  assert.doesNotMatch(four, /^\s*--(?!color-|font-|radius|shadow|default|ease|transition|height|width|animate|tw-|muted-foreground: |link: |ring: )[\w-]+:/m, 'só nomes de tema, nenhum papel com valor')
  const base = four.slice(four.indexOf('@layer base'), four.indexOf('@utility font-heading'))
  for (const [, selector] of base.matchAll(/^ {2}([^\s@/][^{]*)\{/gm)) assert.match(selector, /^:where\(\[data-genesi-scope\]/)

  const { default: neutral } = await import(join(root, 'experimental/tailwind.js'))
  const rules = []
  for (const plugin of neutral.plugins) if (plugin.config === undefined) plugin.handler?.({ addBase: (item) => rules.push(...Object.keys(item)), addComponents() {}, addUtilities() {}, addVariant() {}, matchUtilities() {}, theme: () => ({}), config: () => ({}), e: (value) => value })
  assert.doesNotMatch(JSON.stringify(neutral.theme), /Archivo|"\\"Inter|brand-symbol/)
  assert.deepEqual(rules.filter((rule) => !/^(\.syntax |:where\(\[data-genesi-scope\])/.test(rule)), [])
})

test('os dois Tailwinds citam os mesmos papéis de tempo, curva, altura e fonte', () => {
  const { transitionDuration, transitionTimingFunction, height, fontFamily } = preset.theme.extend
  for (const name of ['fast', 'normal']) assert.ok(theme.includes(`--transition-duration-${name}: ${transitionDuration[name]};`), name)
  for (const name of ['standard', 'entrance', 'exit']) assert.ok(theme.includes(`--ease-${name}: ${transitionTimingFunction[name]};`), name)
  assert.equal(height({ theme: () => '2.5rem' }).control, 'var(--control-height, 2.5rem)')
  assert.match(theme, /--height-control: var\(--control-height, /)
  assert.match(fontFamily.sans[0], /^var\(--font-text, "Inter Variable"/)
  assert.match(theme, /--font-sans: var\(--font-text, 'Inter Variable'/)
})

test('a identidade troca a fonte de título: o papel não é gravado no lugar dele', () => {
  // No @theme inline, o Tailwind 4 escreve o valor em cada uso, e o trecho não consegue trocar
  assert.doesNotMatch(theme.match(/@theme inline \{[\s\S]*?\n\}/)[0], /--font-heading/)
  assert.match(theme, /@theme \{\n {2}--font-heading:/)
})
