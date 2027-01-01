// O que é um valor válido de cada tipo, e como ele vai para o CSS. Usado pela identidade e pelo gerador dos tokens atuais.
// check devolve { value } já normalizado ou { error }: uma frase que diz o que está errado e o que escrever.
const found = (value) => JSON.stringify(value)
const fail = (error) => ({ error })
const LENGTH = /^(-?\d*\.?\d+)([a-z%]*)$/i

/** Medida com unidade. O zero também pede unidade, para o tipo nunca depender do valor */
function measure(value, units, example) {
  const [, number, unit] = (typeof value === 'string' && value.trim().match(LENGTH)) || []
  if (!number) return fail(`${found(value)} não é uma medida; escreva como "${example}"`)
  if (!unit) return fail(`${found(value)} está sem unidade; escreva "${number}${units[0]}"`)
  if (!units.includes(unit)) return fail(`a unidade "${unit}" não é aceita; use ${units.join(' ou ')}, como "${example}"`)
  if (Number(number) < 0) return fail(`${found(value)} é negativo; use zero ou mais`)
  return { value: `${Number(number)}${unit}` }
}

const checks = {
  color(value) {
    if (typeof value !== 'string') return fail(`${found(value)} não é uma cor; escreva como "#1a2b3c"`)
    const digits = value.match(/^#([0-9a-f]+)$/i)?.[1].toLowerCase()
    if (digits?.length === 4 || digits?.length === 8) return fail(`${value} tem transparência, que o papel não guarda; use a cor opaca e aplique a transparência no uso, como bg-primary/50`)
    if (digits?.length === 3) return { value: `#${[...digits].map((digit) => digit + digit).join('')}` }
    if (digits?.length === 6) return { value: `#${digits}` }
    return fail(`${found(value)} não é uma cor aceita; escreva em hexadecimal, como "#1a2b3c", ou aponte para outra, como "{palette.azul}"`)
  },
  dimension: (value) => measure(value, ['px', 'rem'], '0.5rem'),
  duration: (value) => measure(value, ['ms', 's'], '200ms'),
  wordSpacing: (value) => (value === 'normal' ? { value } : measure(value, ['em', 'px', 'rem'], '0.08em')),
  number(value) {
    const number = typeof value === 'string' && value.trim() ? Number(value) : value
    return typeof number === 'number' && number >= 0 && number <= 1 ? { value: number } : fail(`${found(value)} não serve; use um número de 0 a 1`)
  },
  curve(value) {
    const four = Array.isArray(value) && value.length === 4 && value.every((item) => typeof item === 'number' && Number.isFinite(item))
    if (!four) return fail(`${found(value)} não é uma curva; escreva os quatro números de cubic-bezier, como [0.2, 0, 0.38, 0.9]`)
    if ([value[0], value[2]].some((item) => item < 0 || item > 1)) return fail(`na curva ${found(value)}, o primeiro e o terceiro número são tempo e vão de 0 a 1`)
    return { value: [...value] }
  },
  fontFamily(value) {
    const list = typeof value === 'string' ? [value] : value
    const bad = !Array.isArray(list) || !list.length ? list : list.find((name) => typeof name !== 'string' || !/^[\p{L}\d][\p{L}\d ._-]*$/u.test(name))
    if (bad !== undefined) return fail(`${found(bad)} não é um nome de fonte; escreva uma lista de nomes, sem aspas dentro, como ["Georgia", "serif"]`)
    return { value: [...list] }
  },
  fontVariation(value) {
    if (value === 'normal') return { value }
    const axes = value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value) : []
    if (!axes.length || axes.some(([axis, number]) => !/^[a-zA-Z]{4}$/.test(axis) || typeof number !== 'number')) return fail(`${found(value)} não serve; use "normal" ou os eixos da fonte, como { "wdth": 75 }`)
    return { value: Object.fromEntries(axes.sort(([a], [b]) => (a < b ? -1 : 1))) }
  },
  shadow(value) {
    if (value === 'none') return { value: [] }
    const list = Array.isArray(value) ? value : [value]
    if (!list.length) return fail('a lista de sombras está vazia; para não ter sombra, use "none"')
    const out = []
    for (const item of list) {
      if (!item || typeof item !== 'object') return fail(`${found(item)} não é uma sombra; escreva como { "x": "0px", "y": "2px", "blur": "6px", "color": "#000000", "alpha": 0.2 }, ou "none"`)
      const unknown = Object.keys(item).find((key) => !['x', 'y', 'blur', 'spread', 'color', 'alpha', 'inset'].includes(key))
      if (unknown) return fail(`a sombra não tem "${unknown}"; use x, y, blur, spread, color, alpha e inset`)
      const layer = { inset: item.inset === true }
      for (const key of ['x', 'y', 'blur', 'spread']) {
        const negative = key !== 'blur' && typeof item[key] === 'string' && item[key].startsWith('-')
        const length = checks.dimension(negative ? item[key].slice(1) : (item[key] ?? '0px'))
        if (length.error) return fail(`em ${key} da sombra, ${length.error}`)
        layer[key] = negative ? `-${length.value}` : length.value
      }
      const color = target(item.color) ? { value: item.color } : checks.color(item.color)
      if (color.error) return fail(`na cor da sombra, ${color.error.replace(/; use a cor opaca.*/, '; use "color" opaca e "alpha"')}`)
      const alpha = checks.number(item.alpha ?? 1)
      if (alpha.error) return fail(`em alpha da sombra, ${alpha.error}`)
      out.push({ ...layer, color: color.value, alpha: alpha.value })
    }
    return { value: out }
  },
}

/** Para onde aponta um valor escrito como "{papel}" ou "{palette.nome}"; null se não aponta */
export const target = (value) => (typeof value === 'string' && value.match(/^\{([^{}]+)\}$/)?.[1]) || null

export const check = (type, value) => checks[type](value)

/** "26 43 60": a forma da variável, para o Tailwind aplicar transparência */
export const channels = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(' ')

const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|math|emoji|-apple-system)$/
export const endsGeneric = (list) => GENERIC.test(list.at(-1))
const short = (length) => (parseFloat(length) === 0 ? '0' : length)

/** Valor já conferido → texto do CSS. reference diz como citar o destino de um apelido dentro de uma sombra */
export function css(type, value, reference = (name) => `var(--${name})`) {
  if (type === 'color') return channels(value)
  if (type === 'curve') return `cubic-bezier(${value.join(', ')})`
  if (type === 'fontFamily') return value.map((name) => (GENERIC.test(name) ? name : `'${name}'`)).join(', ')
  if (type === 'fontVariation') return value === 'normal' ? value : Object.entries(value).map(([axis, number]) => `'${axis}' ${number}`).join(', ')
  if (type === 'shadow') {
    return value.map(({ inset, x, y, blur, spread, color, alpha }) => {
      const tone = target(color) ? reference(target(color)) : channels(color)
      return `${inset ? 'inset ' : ''}${short(x)} ${short(y)} ${short(blur)}${short(spread) === '0' ? '' : ` ${spread}`} rgb(${tone}${alpha === 1 ? '' : ` / ${alpha}`})`
    }).join(', ') || 'none'
  }
  return String(value)
}

/**
 * Segue apelidos até o valor. nodes: { caminho: { type, value, where } }
 * Devolve { type, value, path } ou { error }, com o caminho percorrido quando ele dá a volta.
 */
export function follow(nodes, start) {
  const path = [start]
  for (let at = start; ; ) {
    const node = nodes[at]
    const next = target(node.value)
    if (!next) return { ...node, path }
    if (path.includes(next)) return { error: `o apelido dá a volta: ${[...path, next].join(' → ')}; um deles precisa de um valor`, path }
    if (!nodes[next]) return { error: `{${next}} não existe${suggest(next, Object.keys(nodes))}`, path }
    path.push(next)
    at = next
  }
}

/** "; você quis dizer x?", quando há um nome parecido */
export function suggest(name, names) {
  const distance = (a, b) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i)
    for (let i = 1; i <= a.length; i++) row = row.reduce((out, _, j) => [...out, j ? Math.min(out[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : i], [])
    return row[b.length]
  }
  const [best] = names.map((item) => [distance(name, item), item]).sort(([a], [b]) => a - b)
  return best && best[0] <= Math.max(2, name.split('.').at(-1).length / 4) ? `; você quis dizer "${best[1]}"?` : ''
}
