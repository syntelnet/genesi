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
import defaultTheme from 'tailwindcss/defaultTheme.js'
import plugin from 'tailwindcss/plugin.js'
import forms from '@tailwindcss/forms'
import typography from '@tailwindcss/typography'
import animate from 'tailwindcss-animate'
import { vars } from './dist/tokens.js'

const token = (name) => `rgb(var(--${name}) / <alpha-value>)`
const withForeground = (name) => ({ DEFAULT: token(name), foreground: token(`${name}-foreground`) })
const heading = ['"Archivo Variable"', '"Arial Narrow"', ...defaultTheme.fontFamily.sans]
const rgb = (name, alpha) => (alpha ? `rgb(var(--${name}) / ${alpha})` : `rgb(var(--${name}))`)
// Desfoque do vidro, como nos sites da Syntel: a saturação devolve a cor do que passa atrás (sem ela, vira cinza) e o
// brilho leve dá corpo ao material. Nenhum dos dois piora o pior caso: preto segue preto, branco não passa de branco
const frosted = 'blur(var(--glass-blur)) saturate(1.8) brightness(1.05)'

// Texto longo (Prose): as cores do plugin de tipografia seguem o tema
const prose = Object.fromEntries(
  Object.entries({
    body: 'foreground', headings: 'foreground', lead: 'muted-foreground', links: 'link', bold: 'foreground',
    counters: 'muted-foreground', bullets: 'border-strong', hr: 'border', quotes: 'foreground',
    'quote-borders': 'border-strong', captions: 'muted-foreground', code: 'foreground', 'pre-code': 'foreground',
    'pre-bg': 'layer', 'th-borders': 'border-strong', 'td-borders': 'border',
  }).map(([key, name]) => [`--tw-prose-${key}`, rgb(name)]),
)

// Código colorido (CodeSnippet): as classes do highlight.js nas cores do tema. Na base, que o Tailwind não
// descarta: as classes hljs-* só aparecem na hora, não nos arquivos que ele lê.
const syntax = {
  keyword: '.hljs-keyword, .hljs-literal, .hljs-built_in, .hljs-type, .hljs-selector-tag',
  string: '.hljs-string, .hljs-regexp, .hljs-template-variable',
  tag: '.hljs-tag, .hljs-name, .hljs-selector-id, .hljs-selector-class',
  attr: '.hljs-attr, .hljs-attribute, .hljs-property, .hljs-variable, .hljs-params',
  number: '.hljs-number, .hljs-symbol, .hljs-bullet',
  function: '.hljs-title, .hljs-title.function_, .hljs-section',
  meta: '.hljs-meta, .hljs-doctag',
  comment: '.hljs-comment, .hljs-quote',
}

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

const genesi = plugin(({ addBase, addComponents, addUtilities }) => {
  addBase({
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
    'h1, h2, h3': { fontFamily: heading.join(', '), fontVariationSettings: '"wdth" 75', wordSpacing: '0.08em' },
    ...Object.fromEntries(
      Object.entries(syntax).map(([name, selectors]) => [
        `.syntax :where(${selectors})`,
        { color: rgb(`syntax-${name}`), ...(name === 'comment' ? { fontStyle: 'italic' } : {}) },
      ]),
    ),
    '@media (prefers-reduced-motion: reduce)': {
      '*, ::before, ::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
    },
    // Por último: com a mesma especificidade, o tema claro do papel precisa vir depois do .dark
    '@media print': print,
  })
  addComponents({
    '.prose-genesi': prose,
    '.prose-genesi :where(h1, h2, h3, h4):not(:where(.not-prose *))': {
      fontFamily: heading.join(', '), fontVariationSettings: '"wdth" 75', fontWeight: '600',
    },
    '.prose-genesi :where(a):not(:where(.not-prose *))': { fontWeight: '400', textUnderlineOffset: '4px' },
    // Item que acompanha o ponteiro ao arrastar (SortableList)
    '.sortable-dragging': { cursor: 'grabbing', backgroundColor: rgb('layer'), boxShadow: 'var(--shadow-float)', opacity: '1 !important' },
  })
  addUtilities({
    // Barra de rolagem fina e discreta (menu lateral); -none esconde
    '.scrollbar-thin': { scrollbarWidth: 'thin', scrollbarColor: `${rgb('muted-foreground', 0.2)} transparent` },
    '.scrollbar-none': { scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } },
    // Barra fina enquanto a lista busca dados no servidor
    '.loading-bar': {
      background: `linear-gradient(90deg, transparent, ${rgb('ring')}, transparent) 0 0 / 40% 100% no-repeat`,
      animation: 'loading-bar 1.1s ease-in-out infinite',
    },
    '@keyframes loading-bar': { from: { backgroundPosition: '-70% 0' }, to: { backgroundPosition: '170% 0' } },
    // Vidro fosco: só o fundo fica translúcido e desfoca o que passa atrás; o conteúdo segue nítido e opaco.
    // O tom é o --glass (o fundo do tema, ou a camada que o Surface escolhe), então vale no claro e no escuro.
    // Translúcido, o fundo varia: texto secundário, link e foco passam aos tons de dentro do vidro, que mantêm 4,5:1
    // com preto ou branco atrás. Sem suporte a backdrop-filter, ou com "menos transparência" pedido no sistema, é a
    // superfície opaca, com as cores de sempre. --glass-lift: opacidade a mais, para tons de camada (Surface).
    '.material-frosted': {
      backgroundColor: rgb('glass'),
      '@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px)))': {
        backgroundColor: 'rgb(var(--glass) / calc(var(--glass-alpha) + var(--glass-lift, 0)))',
        WebkitBackdropFilter: frosted,
        backdropFilter: frosted,
        '--muted-foreground': 'var(--glass-muted-foreground)',
        '--link': 'var(--glass-link)',
        '--ring': 'var(--glass-link)',
      },
      '@media (prefers-reduced-transparency: reduce)': {
        backgroundColor: rgb('glass'),
        WebkitBackdropFilter: 'none',
        backdropFilter: 'none',
        '--muted-foreground': 'inherit',
        '--link': 'inherit',
        '--ring': 'inherit',
      },
    },
  })
})

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', ...defaultTheme.fontFamily.sans],
        // Archivo estreita: títulos, menus e números grandes
        heading: [heading, { fontVariationSettings: '"wdth" 75' }],
      },
      colors: {
        background: token('background'),
        foreground: token('foreground'),
        // Iguais nos dois temas: sobreposição (janela, fundo de vídeo) e texto sobre cor forte ou mídia
        overlay: token('overlay'),
        'on-color': token('on-color'),
        layer: { DEFAULT: token('layer'), hover: token('layer-hover'), accent: token('layer-accent') },
        field: token('field'),
        page: token('page'),
        border: { DEFAULT: token('border'), strong: token('border-strong') },
        input: token('input'),
        ring: token('ring'),
        link: token('link'),
        placeholder: token('placeholder'),
        primary: { ...withForeground('primary'), hover: token('primary-hover') },
        secondary: withForeground('secondary'),
        destructive: withForeground('destructive'),
        muted: withForeground('muted'),
        accent: withForeground('accent'),
        popover: withForeground('popover'),
        card: withForeground('card'),
        success: token('success'),
        warning: token('warning'),
        error: token('error'),
        info: token('info'),
        brand: { DEFAULT: token('brand'), symbol: token('brand-symbol') },
        chart: { 1: token('chart-1'), 2: token('chart-2'), 3: token('chart-3'), 4: token('chart-4'), 5: token('chart-5') },
      },
      borderRadius: { DEFAULT: 'var(--radius)', sm: 'var(--radius)', md: 'var(--radius)', lg: 'var(--radius)', xl: 'var(--radius)' },
      boxShadow: { sm: 'var(--shadow-line)', DEFAULT: 'var(--shadow-line)', md: 'var(--shadow-float)', lg: 'var(--shadow-float)', xl: 'var(--shadow-float)' },
      // Curva de movimento do Carbon: entrada rápida, chegada suave
      transitionTimingFunction: { DEFAULT: 'cubic-bezier(0.2, 0, 0.38, 0.9)' },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--reka-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--reka-accordion-content-height)' }, to: { height: '0' } },
        // Sinal de que deu certo: o ícone cresce, passa um pouco do tamanho e assenta
        pop: { '0%': { transform: 'scale(0.4)', opacity: '0' }, '60%': { transform: 'scale(1.2)', opacity: '1' }, '100%': { transform: 'scale(1)' } },
        // Linha que acabou de ser salva: começa com o verde de sucesso e volta à cor dela
        saved: { from: { backgroundColor: 'rgb(var(--success) / 0.18)' } },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        pop: 'pop 0.3s cubic-bezier(0.2, 0, 0.38, 0.9)',
        saved: 'saved 1.6s ease-out',
      },
    },
  },
  plugins: [forms, typography, animate, genesi],
}
