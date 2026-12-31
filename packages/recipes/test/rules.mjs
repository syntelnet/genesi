// As regras de forma, com dono. Cada uma traz exemplos que passam e que não passam, conferidos em rules.test.mjs.
//   framework   vale para toda peça, seja qual for a identidade: a peça neutra não decide por ninguém
//   published   é gosto da identidade que o Genesi publica hoje. Outra pode contrariar. Vai para a suíte dela, no
//               repositório dela, e até lá é conferida aqui e em design-rules.test dos dois adaptadores
const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white'
const UTIL = 'bg|text|border|ring|from|to|via|fill|stroke|outline|divide|placeholder|decoration|shadow|accent|caret'

export const RULES = {
  'cor só por papel': {
    owner: 'framework', pattern: new RegExp(`\\b(${UTIL})-(?:(${PALETTE})(-\\d+)?\\b|\\[(#|rgb|hsl|oklch))`),
    bad: ['bg-red-600', 'hover:text-white', 'border-[#960018]', 'bg-[rgb(1_2_3)]'], good: ['bg-primary', 'hover:bg-destructive/90', 'text-on-color', 'whitespace-nowrap'],
  },
  'canto só por papel': {
    owner: 'framework', pattern: /\brounded(?!-(?:full|none|control|surface|window)\b)(-[\w[\]]+)?\b/,
    bad: ['rounded', 'rounded-md', 'rounded-[12px]'], good: ['rounded-control', 'rounded-surface', 'rounded-full'],
  },
  'sombra só por papel': {
    owner: 'framework', pattern: /\b(?:drop-)?shadow-(?:\[|2xl|inner)/,
    bad: ['shadow-[0_2px_6px_#000]', 'drop-shadow-[0_0_2px_red]', 'shadow-2xl'], good: ['shadow-lg', 'shadow-sm'],
  },
  'sem marca': {
    owner: 'framework', pattern: /@syntelnet\/brand|\bbrand-symbol\b|-brand\b|Archivo|\bInter\b|carmim|brain-?red/i,
    bad: ["import symbol from '@syntelnet/brand/svg/x.svg'", 'text-brand', "font-['Archivo']", 'bg-[rgb(var(--brand-symbol))]'], good: ["from '@syntelnet/recipes'", 'text-link', 'font-heading', 'Internal'],
  },
  'sem atributo privado da biblioteca de comportamento': {
    owner: 'framework', pattern: /data-(?:scope|part|reka|radix|ark)\b/,
    bad: ['[&_[data-part=indicator]]:h-4', '[&[data-reka-popper]]:p-2'], good: ['data-[state=open]:animate-in', '[data-genesi-scope]'],
  },
  'sombra só no que flutua': {
    owner: 'published', pattern: /\bshadow-(md|lg|xl|2xl|float|\[)/,
    bad: ['bg-card shadow-lg', 'hover:shadow-md'], good: ['border border-border', 'shadow-sm'],
  },
  'sem pílula em controle': {
    owner: 'published', pattern: /\brounded-full\b/,
    bad: ['h-10 rounded-full px-4'], good: ['h-10 rounded-control px-4'],
  },
}

/** Aparência: o que só a receita pode dizer. Na estrutura e no componente, não aparece */
export const APPEARANCE = /(?:^|[\s:'"`])-?(?:bg|border|rounded|shadow|ring|outline|font|tracking|leading|text|p[xytblrse]?|m[xytblrse]?|gap(?:-[xy])?|h|w|size|opacity|duration|ease)-(?!auto\b|fit\b|0\b|full\b|\[)[\w[]/

export const breaks = (text, owner) => Object.entries(RULES).filter(([, rule]) => rule.owner === owner && rule.pattern.test(text)).map(([name]) => name)
