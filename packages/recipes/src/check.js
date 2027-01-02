/**
 * O contrato das peças em dados e a conferência das receitas de uma
 * identidade. É para testes e scripts: as peças não importam este arquivo.
 *
 *   import { classesOf, validateRecipes } from '@genesi/recipes/check'
 *   assert.deepEqual(validateRecipes(norte).errors, [])
 *   // Uma preferência da identidade é um teste dela, sobre as mesmas classes:
 *   assert.deepEqual(classesOf(norte).filter(({ piece, classes }) => piece !== 'dialog' && /\bshadow-/.test(classes)), [])
 */
import { recipesOf } from './recipes.js'

const yesNo = [false, true]
/**
 * Cada peça, com as partes, as variantes que cada receita recebe e os estados que ela pode tratar. O número de combinações é
 * fixo, e as classes de todas estão escritas por inteiro no pacote: o Tailwind as acha sem lista à parte.
 * needs: o que não pode se perder ao trocar a forma. focus: contorno de foco visível; name: texto que dá nome ao controle.
 * marks: a peça mostra os estados por atributos (MARKS), porque quem recebe o foco pode ser um campo escondido dentro dela
 */
export const ANATOMY = {
  button: {
    root: { variants: { variant: ['default', 'outline', 'outline-success', 'outline-primary', 'outline-warning', 'secondary', 'ghost', 'destructive', 'link'], size: ['sm', 'md', 'lg'], iconOnly: yesNo }, states: ['hover', 'focus', 'disabled', 'busy'], needs: 'focus' },
    spinner: {},
  },
  input: {
    root: { variants: { size: ['md', 'lg'] }, states: ['focus', 'disabled', 'invalid'], needs: 'focus' },
    icon: {},
    inset: {},
  },
  textarea: { root: { states: ['focus', 'disabled', 'invalid'], needs: 'focus' } },
  field: {
    root: { variants: { inline: yesNo } },
    header: { variants: { inline: yesNo } },
    label: { variants: { inline: yesNo }, needs: 'name' },
    optional: {},
    count: { variants: { over: yesNo } },
    control: { variants: { inline: yesNo } },
    description: {},
    error: {},
    icon: {},
  },
  surface: { root: { variants: { tone: ['background', 'layer', 'card'], material: ['solid', 'frosted'], bordered: yesNo } } },
  checkbox: {
    root: { states: ['hover', 'focus', 'disabled', 'invalid', 'checked', 'unchecked', 'indeterminate'], marks: true, needs: 'focus' },
    icon: {},
  },
  radioGroup: {
    root: { variants: { orientation: ['vertical', 'horizontal'] } },
    item: { states: ['hover', 'focus', 'disabled', 'invalid', 'checked', 'unchecked'], marks: true },
    control: { states: ['focus', 'disabled', 'invalid', 'checked', 'unchecked'], marks: true, needs: 'focus' },
    indicator: {},
    label: { needs: 'name' },
    description: {},
  },
  switch: {
    root: { states: ['hover', 'focus', 'disabled', 'invalid', 'checked', 'unchecked'], marks: true, needs: 'focus' },
    thumb: { states: ['disabled', 'checked', 'unchecked'], marks: true },
  },
  dialog: {
    overlay: { states: ['open', 'closed'] },
    content: { variants: { size: ['sm', 'md', 'lg'] }, states: ['open', 'closed'] },
    close: { states: ['hover', 'focus'], needs: 'focus' },
    header: { variants: { divider: yesNo } },
    title: { needs: 'name' },
    description: {},
    body: { variants: { flush: yesNo } },
    footer: { variants: { divider: yesNo } },
  },
}

/** Como cada estado se escreve num seletor, igual no Vue e no React. Atributo da biblioteca de comportamento fica de fora */
export const STATES = {
  hover: ':hover', focus: ':focus-visible', disabled: ':disabled', busy: "[aria-busy='true']", invalid: "[aria-invalid='true']",
  open: "[data-state='open']", closed: "[data-state='closed']",
}
/** O mesmo, nas partes com marks: .minha-caixa[data-focus-visible], ou data-[focus-visible]: no Tailwind */
export const MARKS = {
  hover: ':hover', focus: '[data-focus-visible]', disabled: '[data-disabled]', invalid: '[data-invalid]',
  checked: "[data-state='checked']", unchecked: "[data-state='unchecked']", indeterminate: "[data-state='indeterminate']",
}

const combinations = (variants = {}) => Object.entries(variants).reduce((list, [name, values]) => list.flatMap((item) => values.map((value) => ({ ...item, [name]: value }))), [{}])
const parts = () => Object.entries(ANATOMY).flatMap(([piece, list]) => Object.entries(list).map(([part, contract]) => ({ piece, part, ...contract })))

/**
 * Toda classe que uma identidade pode pôr na página, por parte e combinação de variantes. Sem identidade, as receitas padrão
 * @param {import('./recipes.js').Identity} [identity]
 * @returns {{ piece: string, part: string, variants: Record<string, string | boolean>, classes: string }[]}
 */
export const classesOf = (identity = {}) =>
  parts().flatMap(({ piece, part, variants }) => combinations(variants).map((choice) => ({ piece, part, variants: choice, classes: recipesOf(identity, piece)[part](choice).trim().replace(/\s+/g, ' ') })))

const distance = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, at) => at)
  for (let i = 1; i <= a.length; i++) for (let j = 1, corner = row[0]++; j <= b.length; j++) [corner, row[j]] = [row[j], Math.min(row[j] + 1, row[j - 1] + 1, corner + (a[i - 1] !== b[j - 1]))]
  return row[b.length]
}
const unknown = (name, known) => {
  const [near] = known.map((item) => [item, distance(name, item)]).filter(([, far]) => far <= 2).sort((a, b) => a[1] - b[1])
  return near ? `não existe; você quis dizer "${near[0]}"?` : `não existe; há ${known.join(', ')}`
}
const REMOVES = /(?:^|\s)(?:focus(?:-visible)?:|data-\[focus-visible\]:)?!?(?:outline-none|outline-0|outline-hidden)(?=\s|$)/
const GIVES = /(?:^|\s)(?:focus(?:-visible)?|data-\[focus-visible\]):!?(?:outline(?!-(?:none|0|hidden|offset))|ring-(?!0|offset)|shadow|border|bg-)/

// text-corpo, com a letra num tamanho da identidade: a junção das classes lê um nome que não conhece como cor, e só a última cor fica
const COLOR = /^(?:(?:background|foreground|layer|field|page|card|popover|overlay|placeholder|link|on-color|primary|secondary|muted|accent|destructive|border|input|ring|error|success|warning|info|brand|chart)(?:-[a-z\d-]+)?|[a-z]+-\d{2,3}|white|black|current|transparent|inherit)$/
const NOT_COLOR = /^(?:xs|sm|base|lg|\d*xl|left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip|(?:size|opacity|shadow)-.+|\[(?:length:|calc|clamp|min|max|[\d.]).*)$/
/** Os nomes em text-<nome> que disputam o lugar da cor, com a mesma condição (hover:, sm:): [o desconhecido, o outro] */
const disputed = (classes) => {
  const found = {}
  for (const item of classes.split(/\s+/)) {
    const [, when = '', name] = item.match(/^(.*:)?!?text-([^/!]+)/) ?? []
    if (name && !NOT_COLOR.test(name)) (found[when] ??= new Set()).add(name)
  }
  return Object.values(found).flatMap((names) => [...names].filter((name) => names.size > 1 && !COLOR.test(name) && !name.startsWith('[')).map((name) => [name, [...names].find((other) => other !== name)]))
}

/**
 * Confere as receitas de uma identidade, chamando cada uma com todas as combinações. Lê só as classes: contorno retirado em
 * CSS comum, contraste e texto escondido só aparecem no navegador
 * @param {import('./recipes.js').Identity} identity
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function validateRecipes(identity) {
  const errors = []
  const warnings = []
  if (identity?.name !== undefined && (typeof identity.name !== 'string' || !identity.name)) errors.push('name: é o nome da identidade, o mesmo dos dados; para mudar só a forma, retire')
  for (const [piece, list] of Object.entries(identity?.recipes ?? {})) {
    if (!(piece in ANATOMY)) { errors.push(`${piece}: ${unknown(piece, Object.keys(ANATOMY))}`); continue }
    for (const [part, recipe] of Object.entries(list ?? {})) {
      const where = `${piece}.${part}`
      if (!(part in ANATOMY[piece])) { errors.push(`${where}: ${unknown(part, Object.keys(ANATOMY[piece]))}`); continue }
      if (typeof recipe !== 'function') { errors.push(`${where}: a receita é uma função que devolve classes, e veio ${typeof recipe}`); continue }
      const { variants, needs } = ANATOMY[piece][part]
      const found = new Set()
      // Sem variantes também: é como as partes de um componente composto a chamam
      for (const choice of [undefined, ...combinations(variants)]) {
        let classes
        try { classes = recipe(choice) } catch (error) { found.add(`dá erro com ${JSON.stringify(choice) ?? 'nenhuma variante'}: ${error.message}`); continue }
        if (typeof classes !== 'string') found.add(`devolveu ${classes === null ? 'null' : typeof classes} com ${JSON.stringify(choice) ?? 'nenhuma variante'}; o esperado é um texto`)
        else if (/(?:^|\s)(?:undefined|null|NaN|\[object)/.test(classes)) found.add(`"${classes.match(/undefined|null|NaN|\[object \w+\]?/)[0]}" no meio das classes: alguma parte da soma não existe`)
        else {
          if (needs === 'focus' && REMOVES.test(classes) && !GIVES.test(classes)) warnings.push(`${where}: tira o contorno de foco e não põe outro no lugar`)
          for (const [name, other] of disputed(classes)) warnings.push(`${where}: text-${name} e text-${other} contam como duas cores, e só a última fica. Se text-${name} é um tamanho, chame de text-size-${name}`)
        }
      }
      errors.push(...[...found].slice(0, 3).map((message) => `${where}: ${message}`))
    }
  }
  return { errors, warnings: [...new Set(warnings)] }
}
