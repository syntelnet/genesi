/**
 * EXPERIMENTAL. Troca com arquivos do Design Tokens Community Group, Format e Color 2025.10. É um subconjunto: serve para
 * levar cores, medidas, sombras, tempos e fontes entre ferramentas, e não para guardar a identidade.
 *
 * Entra e sai: color (srgb), dimension, number, duration, cubicBezier, fontFamily e shadow; apelidos "{grupo.nome}"; $type
 *   no token ou no grupo.
 * Não entra: $ref e JSON Pointer, $extends, $root, os demais tipos, transparência em cor de papel e arquivos do Resolver.
 * O que não tem lugar do outro lado volta em `lost`, com o caminho e o motivo.
 */
import { MODES, ROLES } from './roles.js'
import { resolveIdentity } from './identity.js'
import { check, suggest, target } from './values.js'

const TYPES = { color: 'color', dimension: 'dimension', number: 'number', duration: 'duration', curve: 'cubicBezier', fontFamily: 'fontFamily', shadow: 'shadow' }
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

const unit = (text) => ({ value: parseFloat(text), unit: text.replace(/^[-\d.]+/, '') })
const srgb = (hex, alpha = 1) => ({
  colorSpace: 'srgb',
  components: [1, 3, 5].map((at) => Number((parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(4))),
  ...(alpha === 1 ? {} : { alpha }),
  hex,
})

/** Identidade → { files: { base, light, dark, density: { nome } }, lost }. Cada arquivo se resolve sozinho */
export function toDtcg(source) {
  const final = resolveIdentity(source)
  const lost = ['nome da identidade e relação entre os arquivos: quem recebe precisa saber qual é cada modo e cada densidade']
  const palette = { $type: 'color', ...Object.fromEntries(Object.entries(source.palette ?? {}).map(([name, value]) => [name, { $value: target(value) ? value : srgb(check('color', value).value) }])) }

  const file = (own, values, where, withPalette) => {
    const role = {}
    for (const name of Object.keys(ROLES).filter((item) => item in own)) {
      const { type } = ROLES[name]
      const path = `${where}.${name}`
      if (!TYPES[type]) { lost.push(`${path}: o formato não tem um tipo para isto`); continue }
      const to = target(own[name])
      // Apelido só vale se o destino está no mesmo arquivo; senão, vai o valor
      const reaches = (at) => (at.startsWith('palette.') ? withPalette : at in own)
      const alias = (at) => (ROLES[at] ? `{role.${at}}` : `{${at}}`)
      if (to && reaches(to)) { role[name] = { $type: TYPES[type], $value: alias(to) }; continue }
      if (to) lost.push(`${path}: o apelido para ${to}, que não está neste arquivo; foi o valor`)
      const value = to ? (type === 'fontFamily' ? values[name].split(', ').map((item) => item.replaceAll("'", '')) : values[name]) : check(type, own[name]).value
      role[name] = { $type: TYPES[type], $value: convert(type, value, { path, reaches, alias, values }) }
    }
    return { ...(withPalette && Object.keys(palette).length > 1 && { palette }), role }
  }
  const convert = (type, value, { path, reaches, alias, values }) => {
    if (type === 'color') return srgb(value)
    if (type === 'dimension' || type === 'duration') return unit(value)
    if (type === 'number') return Number(value)
    if (type !== 'shadow') return value
    const none = { x: '0px', y: '0px', blur: '0px', spread: '0px', color: '#000000', alpha: 0 }
    const layers = (value.length ? value : [none]).map(({ x, y, blur, spread, color, alpha, inset }) => {
      const to = target(color)
      if (to && (alpha !== 1 || !reaches(to))) lost.push(`${path}: o apelido da cor da sombra; foi o valor`)
      const hex = !to ? color : to.startsWith('palette.') ? toneOf(source, to) : values[to]
      return { color: to && alpha === 1 && reaches(to) ? alias(to) : srgb(hex, alpha), offsetX: unit(x), offsetY: unit(y), blur: unit(blur), spread: unit(spread), ...(inset && { inset }) }
    })
    return layers.length === 1 ? layers[0] : layers
  }

  const files = { base: file(source.base ?? {}, final.light, 'base', false) }
  for (const mode of MODES) if (source.modes[mode]) files[mode] = file(source.modes[mode], final[mode], `modes.${mode}`, true)
  if (source.density) files.density = Object.fromEntries(Object.entries(source.density).map(([name, own]) => [name, file(own, final.density[name], `density.${name}`, false)]))
  if (source.description) lost.push('description da identidade')
  return { files, lost }
}

function toneOf(source, path) {
  let value = `{${path}}`
  while (target(value)) value = source.palette[target(value).slice('palette.'.length)]
  return check('color', value).value
}

/**
 * Arquivos DTCG → { source, lost }. Quais tokens são papéis se diz em roles: { 'cor.texto.padrao': 'foreground' }; um token em
 * role.<papel> já vai sozinho. As outras cores entram na paleta. O resultado ainda passa por validateIdentity.
 */
export function fromDtcg({ name, base, light, dark, density = {}, roles = {} }) {
  const errors = []
  const lost = []
  const palette = {}
  const origin = {}
  for (const [path, role] of Object.entries(roles)) if (!ROLES[role]) errors.push(`roles["${path}"]: o papel "${role}" não existe${suggest(role, Object.keys(ROLES))}`)

  const load = (doc, where) => {
    if (!isObject(doc)) return errors.push(`${where}: esperado um objeto no formato DTCG`), {}
    const tokens = {}
    const walk = (node, path, inherited) => {
      const at = `${where}.${path.join('.')}`
      for (const key of ['$ref', '$extends']) if (key in node) errors.push(`${at}: ${key} não é aceito aqui; resolva as referências na ferramenta de origem antes de importar`)
      for (const key of ['$description', '$extensions', '$deprecated']) if (key in node) lost.push(`${at}.${key}`)
      const type = node.$type ?? inherited
      if ('$value' in node) { tokens[path.join('.')] = { type, value: node.$value, at }; return }
      for (const [key, child] of Object.entries(node)) {
        if (key === '$root') { errors.push(`${at}: $root não é aceito aqui; dê um nome ao token`); continue }
        if (key.startsWith('$')) continue
        if (/[{}.]/.test(key)) { errors.push(`${at}: o nome "${key}" tem ponto ou chave, que o formato proíbe`); continue }
        if (isObject(child)) walk(child, [...path, key], type)
      }
    }
    walk(doc, [], undefined)
    return tokens
  }
  const roleOf = (path) => roles[path] ?? (path.startsWith('role.') && ROLES[path.slice(5)] ? path.slice(5) : null)
  const toneName = (path) => path.replace(/^palette\./, '').replaceAll('.', '-')

  const convert = (doc, where) => {
    const tokens = load(doc, where)
    // Fim do apelido e tipo, que vem do destino quando o token não diz o seu
    const end = (path, seen = [path]) => {
      const token = tokens[path]
      const to = target(token.value)
      if (!to) return token
      if (seen.includes(to)) return { error: `o apelido dá a volta: ${[...seen, to].join(' → ')}` }
      if (!tokens[to]) return { error: `{${to}} não existe neste arquivo${suggest(to, Object.keys(tokens))}` }
      return end(to, [...seen, to])
    }
    const own = {}
    for (const [path, token] of Object.entries(tokens)) {
      const last = end(path)
      const type = token.type ?? last.type
      const role = roleOf(path)
      const fail = (message) => errors.push(`${token.at}: ${message}`)
      if (last.error) { fail(last.error); continue }
      if (!type) { fail('sem $type no token nem no grupo; o formato manda recusar'); continue }
      if (!role && type !== 'color') { lost.push(`${token.at}: ${type} sem papel; diga em roles qual é, se houver`); continue }
      if (role && TYPES[ROLES[role].type] !== type) { fail(`o papel ${role} pede ${TYPES[ROLES[role].type] ?? 'um valor sem tipo no formato'}, e o token é ${type}`); continue }
      const to = target(token.value)
      let value
      if (to && roleOf(to) && role) value = `{${roleOf(to)}}`
      else if (to && type === 'color' && !roleOf(to)) value = `{palette.${toneName(to)}}`
      else {
        if (to) lost.push(`${token.at}: o apelido para ${to}; entrou o valor`)
        const read = parse(type, last.value, { reference: (at) => (tokens[at] ? (roleOf(at) ? `{${roleOf(at)}}` : `{palette.${toneName(at)}}`) : null) })
        if (read.error) { fail(read.error); continue }
        if (read.note) lost.push(`${token.at}: ${read.note}`)
        value = read.value
      }
      if (role) { if (role in own) fail(`o papel ${role} já veio de outro token`); own[role] = value; continue }
      const tone = toneName(path)
      if (origin[tone] && origin[tone] !== path) fail(`vira palette.${tone}, o mesmo nome de ${origin[tone]}; renomeie um dos dois`)
      else if (tone in palette && palette[tone] !== value) fail(`palette.${tone} já tem outro valor em outro arquivo; a paleta é uma só, e o que muda com o modo é o papel`)
      origin[tone] = path
      palette[tone] = value
    }
    return own
  }

  const source = { name, palette, base: base ? convert(base, 'base') : {}, modes: { light: convert(light, 'light'), ...(dark && { dark: convert(dark, 'dark') }) } }
  const blocks = Object.entries(density)
  if (blocks.length) source.density = Object.fromEntries(blocks.map(([key, doc]) => [key, convert(doc, `density.${key}`)]))
  if (errors.length) throw new Error(`O arquivo DTCG não pôde ser importado:\n${errors.map((item) => `  - ${item}`).join('\n')}`)
  return { source, lost }
}

/** Valor do formato → valor da identidade */
function parse(type, value, { reference }) {
  if (type === 'color') {
    if (!isObject(value)) return { error: 'a cor precisa de colorSpace e components (2025.10); texto como "#1a2b3c" é de rascunhos antigos' }
    if (value.alpha !== undefined && value.alpha !== 1) return { error: `a cor tem alpha ${value.alpha}, e o papel só guarda cor opaca` }
    return tone(value)
  }
  if (type === 'dimension' || type === 'duration') return isObject(value) && typeof value.value === 'number' && typeof value.unit === 'string' ? { value: `${value.value}${value.unit}` } : { error: `${type} precisa de { "value": número, "unit": texto }` }
  if (type !== 'shadow') return { value }
  const layers = []
  let note
  for (const item of Array.isArray(value) ? value : [value]) {
    if (!isObject(item)) return { error: 'referência a outra sombra dentro da lista não é aceita aqui' }
    const layer = {}
    for (const [from, to] of [['offsetX', 'x'], ['offsetY', 'y'], ['blur', 'blur'], ['spread', 'spread']]) {
      const length = target(item[from]) ? { error: 'referência não é aceita aqui' } : parse('dimension', item[from], { reference })
      if (length.error) return { error: `em ${from} da sombra, ${length.error}` }
      layer[to] = length.value
    }
    const to = target(item.color)
    const color = to ? (reference(to) ? { value: reference(to) } : { error: `{${to}} não existe neste arquivo` }) : isObject(item.color) ? tone(item.color) : { error: 'a cor precisa de colorSpace e components' }
    if (color.error) return { error: `na cor da sombra, ${color.error}` }
    note ??= color.note
    layers.push({ ...layer, color: color.value, ...(!to && (item.color.alpha ?? 1) !== 1 && { alpha: item.color.alpha }), ...(item.inset && { inset: true }) })
  }
  const [first] = layers
  if (layers.length === 1 && first.alpha === 0) return { value: 'none' }
  return { value: layers.length === 1 ? first : layers, note }
}

function tone({ colorSpace, components, hex }) {
  if (colorSpace === 'srgb') {
    const good = Array.isArray(components) && components.length === 3 && components.every((item) => item === 'none' || (typeof item === 'number' && item >= 0 && item <= 1))
    if (!good) return { error: 'components de srgb são três números de 0 a 1' }
    return { value: `#${components.map((item) => Math.round((item === 'none' ? 0 : item) * 255).toString(16).padStart(2, '0')).join('')}` }
  }
  if (hex) return { value: hex, note: `cor em ${colorSpace}; entrou o hex de reserva, que pode ter menos gama` }
  return { error: `o espaço de cor ${colorSpace} não é aceito sem hex; exporte em srgb` }
}
