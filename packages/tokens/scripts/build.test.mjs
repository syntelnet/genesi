// Testes dos tokens e do preset (node --test, sem dependência a mais)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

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
