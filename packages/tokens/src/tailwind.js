/**
 * O preset do Tailwind 3: só os nomes, sem valor de cor, sem fonte e sem regra fora dos escopos. Os valores vêm da identidade,
 * dentro de [data-genesi-scope]; para o app inteiro, ponha o atributo no <html>.
 *
 *   // tailwind.config.js
 *   import genesi from '@genesi/tokens/tailwind'
 *   export default { presets: [genesi], content: […] }
 *
 *   // entrada do app, nesta ordem
 *   import './tailwind.css'
 *   import '@genesi/tokens/scope.css'
 *   import '@genesi/tokens/neutral.css'   // ou a identidade do projeto, que identityCss gerou
 */
import defaultTheme from 'tailwindcss/defaultTheme.js'
import plugin from 'tailwindcss/plugin.js'
import forms from '@tailwindcss/forms'
import typography from '@tailwindcss/typography'
import animate from 'tailwindcss-animate'
import { proseColors } from './prose.js'
import { ROLES } from './roles.js'

const token = (name) => `rgb(var(--${name}) / <alpha-value>)`
const withForeground = (name) => ({ DEFAULT: token(name), foreground: token(`${name}-foreground`) })
const status = (name) => ({ DEFAULT: token(name), soft: { ...withForeground(`${name}-soft`), 'muted-foreground': token(`${name}-soft-muted-foreground`) } })
const rgb = (name, alpha) => (alpha ? `rgb(var(--${name}) / ${alpha})` : `rgb(var(--${name}))`)
const curve = (name) => `var(--curve-${name}, cubic-bezier(${ROLES[`curve-${name}`].fallback.join(', ')}))`
const duration = (name) => `var(--duration-${name}, ${ROLES[`duration-${name}`].fallback})`
const system = defaultTheme.fontFamily.sans
// Desfoque do vidro: a saturação devolve a cor do que passa atrás (sem ela, vira cinza) e o
// brilho leve dá corpo ao material. Nenhum dos dois piora o pior caso: preto segue preto, branco não passa de branco
const frosted = 'blur(var(--glass-blur)) saturate(1.8) brightness(1.05)'

// Texto longo (Prose): as cores do plugin de tipografia seguem o tema
const prose = Object.fromEntries(Object.entries(proseColors).map(([key, name]) => [`--tw-prose-${key}`, rgb(name)]))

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

const heading = `var(--font-heading, var(--font-text, ${system.join(', ')}))`
const headingVariation = 'var(--font-heading-variation, normal)'

const genesi = plugin(({ addBase, addComponents, addUtilities }) => {
  addBase({
    ...Object.fromEntries(
      Object.entries(syntax).map(([name, selectors]) => [
        `.syntax :where(${selectors})`,
        { color: rgb(`syntax-${name}`), ...(name === 'comment' ? { fontStyle: 'italic' } : {}) },
      ]),
    ),
  })
  addBase({
    ':where([data-genesi-scope], [data-genesi-scope] *)': { borderColor: rgb('border') },
    ':where([data-genesi-scope]) :is(h1, h2, h3)': { fontFamily: heading, fontVariationSettings: headingVariation, wordSpacing: 'var(--font-heading-word-spacing, normal)' },
  })
  addComponents({
    '.prose-genesi': prose,
    '.prose-genesi :where(h1, h2, h3, h4):not(:where(.not-prose *))': {
      fontFamily: heading, fontVariationSettings: headingVariation, fontWeight: '600',
    },
    '.prose-genesi :where(a):not(:where(.not-prose *))': { fontWeight: '400', textUnderlineOffset: '4px' },
    // Campo com foco, sem o anel azul do @tailwindcss/forms: o contorno é da receita. Só o anel sai, e focus:ring-2 o põe de volta.
    // A linha azul também vem do plugin. Aqui ela venceria a da receita em repouso, e por isso segue a do campo
    '.field-focus:focus': { '--tw-ring-shadow': '0 0 #0000', borderColor: rgb('border-strong') },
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
  // dark: segue o modo do escopo, e só na tela: no papel, a identidade fica clara
  darkMode: ['variant', "@media screen { &:where([data-genesi-mode='dark'], [data-genesi-mode='dark'] *) }"],
  content: [],
  theme: {
    extend: {
      fontFamily: {
        sans: [`var(--font-text, ${system.join(', ')})`],
        // Títulos, menus e números grandes
        heading: [heading, { fontVariationSettings: headingVariation }],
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
        success: status('success'),
        warning: status('warning'),
        error: status('error'),
        info: status('info'),
        brand: { DEFAULT: token('brand') },
        chart: { 1: token('chart-1'), 2: token('chart-2'), 3: token('chart-3'), 4: token('chart-4'), 5: token('chart-5') },
      },
      borderRadius: { DEFAULT: 'var(--radius)', sm: 'var(--radius)', md: 'var(--radius)', lg: 'var(--radius)', xl: 'var(--radius)', control: 'var(--corner-control)', surface: 'var(--corner-surface)', window: 'var(--corner-window)' },
      boxShadow: { sm: 'var(--shadow-line)', DEFAULT: 'var(--shadow-line)', md: 'var(--shadow-float)', lg: 'var(--shadow-float)', xl: 'var(--shadow-float)' },
      // Movimento por papel: o que muda no lugar, o que entra e o que sai. Com nome, e não ease-[…]: no Tailwind 3, a forma
      // entre colchetes serve a duas famílias (transição e animação) e não gera CSS nenhum
      transitionTimingFunction: { DEFAULT: curve('standard'), standard: curve('standard'), entrance: curve('entrance'), exit: curve('exit') },
      transitionDuration: { fast: duration('fast'), normal: duration('normal') },
      // Botão e campo no tamanho padrão: a medida que a densidade troca
      height: ({ theme }) => ({ control: `var(--control-height, ${theme('spacing.10')})` }),
      width: ({ theme }) => ({ control: `var(--control-height, ${theme('spacing.10')})` }),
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
