// O que o pacote entrega: a identidade neutra, o tema do Tailwind 4 e o preset do Tailwind 3 (node --test, sem dependência a mais)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROLES, contrast, identityCss, resolveIdentity, validateIdentity } from '../src/index.js'
import preset from '../src/tailwind.js'

const root = join(import.meta.dirname, '..')
const build = () => { execFileSync(process.execPath, [join(root, 'scripts/build.mjs')], { stdio: 'ignore' }); return ['tailwind.css', 'scope.css', 'neutral.css', 'index.d.ts'].map((file) => readFileSync(join(root, 'dist', file), 'utf8')) }
const first = build()
const [theme, scope, neutralCss, types] = first
const source = JSON.parse(readFileSync(join(root, 'src/neutral.json'), 'utf8'))
const { light, dark } = resolveIdentity(source)

test('a identidade neutra passa na própria conferência, sem nenhum aviso, e gerar de novo dá o mesmo', () => {
  assert.deepEqual(validateIdentity(source), { errors: [], warnings: [] })
  assert.equal(neutralCss, identityCss(source))
  assert.deepEqual(build(), first)
})

test('toda entrada do pacote existe, e as três folhas de styles.css também', () => {
  const { exports } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  const files = Object.values(exports).flatMap((entry) => (typeof entry === 'string' ? [entry] : Object.values(entry)))
  const imports = [...readFileSync(join(root, 'styles.css'), 'utf8').matchAll(/^@import '(\.[^']+)'/gm)].map(([, path]) => path)
  assert.deepEqual(imports, ['./dist/tailwind.css', './dist/scope.css', './dist/neutral.css'])
  for (const file of [...files, ...imports]) assert.ok(existsSync(join(root, file)), file)
})

test('os tipos citam todos os papéis', () => {
  for (const name of Object.keys(ROLES)) assert.ok(types.includes(`'${name}'`), name)
})

// Contraste no pior caso, sem contar o desfoque e o brilho (que só ajudam): preto puro atrás do vidro claro, branco puro atrás do escuro
const over = (glass, alpha, behind) => { const mix = (i) => Math.round(parseInt(glass.slice(i, i + 2), 16) * alpha + parseInt(behind.slice(i, i + 2), 16) * (1 - alpha)); return '#' + [1, 3, 5].map((i) => mix(i).toString(16).padStart(2, '0')).join('') }
test('dentro do vidro, texto, secundário e link passam de 4,5:1 com preto ou branco puro atrás', () => {
  for (const [values, behind] of [[light, '#000000'], [dark, '#ffffff']]) {
    assert.equal(values.glass, values.background)
    assert.ok(Number(values['glass-alpha']) < 1, 'na identidade neutra, o vidro é translúcido')
    for (const [tone, lift] of [['background', 0], ['layer', 0.06]]) {
      const surface = over(values[tone], Number(values['glass-alpha']) + lift, behind)
      for (const text of ['foreground', 'glass-muted-foreground', 'glass-link']) {
        const value = contrast(surface, values[text])
        assert.ok(value >= 4.5, `${text} sobre o vidro ${tone} (${behind} atrás): ${value.toFixed(2)}`)
      }
    }
  }
})

// O plugin do Genesi no preset: chama com funções que só guardam o que recebem
const collected = { base: {}, components: {}, utilities: {} }
preset.plugins.at(-1).handler({
  addBase: (rules) => Object.assign(collected.base, rules),
  addComponents: (rules) => Object.assign(collected.components, rules),
  addUtilities: (rules) => Object.assign(collected.utilities, rules),
})

test('material-frosted: opaco sem suporte, translúcido com desfoque e opaco com menos transparência', () => {
  const rule = collected.utilities['.material-frosted']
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
  assert.doesNotMatch(JSON.stringify(rule), /radius|shadow|gradient/i)
})

test('o campo com foco perde o anel do plugin de formulários nos dois Tailwinds, e só ele', () => {
  assert.match(theme, /@layer components \{\n {2}\.field-focus:focus \{ --tw-ring-shadow: 0 0 #0000; \}\n\}/)
  assert.equal(collected.components['.field-focus:focus']['--tw-ring-shadow'], '0 0 #0000')
})

test('os cantos são retos por padrão, com um papel para cada uso', () => {
  for (const name of ['radius', 'corner-control', 'corner-surface', 'corner-window', 'field-outline']) assert.equal(light[name], '0px', name)
  for (const role of ['control', 'surface', 'window']) {
    assert.match(theme, new RegExp(`--radius-${role}: var\\(--corner-${role}\\);`))
    assert.equal(preset.theme.extend.borderRadius[role], `var(--corner-${role})`)
  }
})

test('impressão: o escuro só vale na tela, a página sai branca e o link mostra o endereço', () => {
  for (const css of [scope, neutralCss]) for (const at of [...css.matchAll(/\[data-genesi-mode='dark'\]/g)].map((match) => match.index)) assert.ok(css.lastIndexOf('@media screen', at) > css.lastIndexOf('\n}\n', at), 'o escuro está dentro de @media screen')
  const print = scope.slice(scope.indexOf('@media print'))
  assert.match(print, /--page: var\(--background\)/)
  assert.match(print, /\.print-url, \.prose-genesi a\)\[href\^="http"\]::after/)
  // A classe dark: também não chega ao papel
  assert.match(theme, /@custom-variant dark \{\n {2}@media screen \{/)
  assert.match(preset.darkMode[1][0] === '@' ? preset.darkMode[1] : '', /^@media screen/)
})

test('os dois Tailwinds só trazem nomes: nem valor, nem fonte, nem regra fora dos escopos', () => {
  // #0000 é o "nenhum" do anel, e não uma cor
  assert.doesNotMatch(theme.replace('0 0 #0000', ''), /#[\da-f]{3,8}\b|url\(|@import|@font-face/i)
  assert.doesNotMatch(theme, /^\s*--(?!color-|font-|radius|shadow|default|ease|transition|height|width|animate|tw-|muted-foreground: |link: |ring: )[\w-]+:/m, 'nenhum papel com valor')
  const base = theme.slice(theme.indexOf('@layer base'), theme.indexOf('@utility font-heading'))
  for (const [, selector] of base.matchAll(/^ {2}([^\s@/][^{]*)\{/gm)) assert.match(selector, /^:where\(\[data-genesi-scope\]/)
  assert.deepEqual(Object.keys(collected.base).filter((rule) => !/^(\.syntax |:where\(\[data-genesi-scope\])/.test(rule)), [])
})

test('os dois Tailwinds citam os mesmos papéis de tempo, curva, altura e fonte', () => {
  const { transitionDuration, transitionTimingFunction, height, fontFamily } = preset.theme.extend
  for (const name of ['fast', 'normal']) assert.ok(theme.includes(`--transition-duration-${name}: ${transitionDuration[name]};`), name)
  for (const name of ['standard', 'entrance', 'exit']) assert.ok(theme.includes(`--ease-${name}: ${transitionTimingFunction[name]};`), name)
  assert.equal(height({ theme: () => '2.5rem' }).control, 'var(--control-height, 2.5rem)')
  assert.match(theme, /--height-control: var\(--control-height, /)
  assert.match(fontFamily.sans[0], /^var\(--font-text, ui-sans-serif/)
  assert.match(theme, /--font-sans: var\(--font-text, ui-sans-serif/)
})

test('a identidade troca a fonte de título: o papel não é gravado no lugar dele', () => {
  // No @theme inline, o Tailwind 4 escreve o valor em cada uso, e o trecho não consegue trocar
  assert.doesNotMatch(theme.match(/@theme inline \{[\s\S]*?\n\}/)[0], /--font-heading/)
  assert.match(theme, /@theme \{\n {2}--font-heading:/)
})
