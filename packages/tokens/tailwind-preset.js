/**
 * Preset do Tailwind 3 do Genesi. As cores são as variáveis do tema (dist/tokens.css): o projeto usa os nomes
 * (bg-primary, bg-layer, text-muted-foreground), nunca uma cor direta, e trocar o tema troca tudo.
 *
 *   // tailwind.config.js
 *   import genesi from '@syntelnet/tokens/tailwind'
 *   export default {
 *     presets: [genesi],
 *     content: ['./src/**\/*.{vue,js}', './node_modules/@syntelnet/ui-vue/src/**\/*.{vue,js}'],
 *   }
 *
 * O preset já põe as variáveis dos dois temas na base (:root e .dark): não é preciso importar o CSS.
 * Para o tema de um cliente, basta redefinir as variáveis depois, no CSS do projeto.
 */
import { createPreset, rgb, system } from './experimental/preset.js'
import { vars } from './dist/tokens.js'

// Impressão: papel é sempre claro e branco, a folha tem margem, nada é cortado no meio e o link mostra o endereço.
// As mesmas regras de dist/tokens.css (scripts/build.mjs)
const printLight = Object.fromEntries(Object.keys(vars.dark).map((name) => [name, vars.light[name]]))
const printUrl = { content: '" (" attr(href) ")"', fontSize: '0.85em', color: rgb('muted-foreground'), wordBreak: 'break-all' }
const print = {
  '@page': { margin: '16mm 14mm' },
  '.dark': { colorScheme: 'light', ...printLight },
  // Depois do .dark: no <html class="dark"> os dois valem, e ganha o último
  ':root, .dark': { '--page': vars.light['--background'] },
  'h1, h2, h3, h4': { breakAfter: 'avoid' },
  'tr, img, svg, figure, blockquote, pre': { breakInside: 'avoid' },
  thead: { display: 'table-header-group' },
  p: { orphans: '3', widows: '3' },
  '.material-frosted': { WebkitBackdropFilter: 'none !important', backdropFilter: 'none !important', backgroundColor: `${rgb('glass')} !important` },
  '*, ::before, ::after': { animation: 'none !important', transition: 'none !important' },
  '.print-url[href^="http"]::after, .prose-genesi a[href^="http"]::after': printUrl,
  '.print-color-exact': { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' },
}

export default createPreset({
  text: ['"Inter Variable"', ...system],
  heading: ['"Archivo Variable"', '"Arial Narrow"', ...system],
  variation: '"wdth" 75',
  spacing: '0.08em',
  colors: { brand: { DEFAULT: 'rgb(var(--brand) / <alpha-value>)', symbol: 'rgb(var(--brand-symbol) / <alpha-value>)' } },
  base: (titles) => ({
    ':root': { colorScheme: 'light', ...vars.light },
    '.dark': { colorScheme: 'dark', ...vars.dark },
    '.on-layer': { '--field': 'var(--field-on-layer)' },
    '.on-page': { '--field': 'var(--field-on-layer)' },
    '.dark .on-page': { '--field': 'var(--layer)' },
    '.on-card': { '--field': 'var(--layer)' },
    '.dark .on-card': { '--field': 'var(--field-on-layer)' },
    '*': { borderColor: rgb('border') },
    body: { backgroundColor: rgb('background'), color: rgb('foreground') },
    // A versão estreita aproxima demais as palavras
    'h1, h2, h3': titles,
    '@media (prefers-reduced-motion: reduce)': {
      '*, ::before, ::after': { animationDuration: '0.01ms !important', animationIterationCount: '1 !important', transitionDuration: '0.01ms !important' },
    },
    // Por último: com a mesma especificidade, o tema claro do papel precisa vir depois do .dark
    '@media print': print,
  }),
})
