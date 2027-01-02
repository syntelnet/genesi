// Uma identidade em dados: conferência, valores finais e CSS. Sem arquivo, sem data e sem acaso: a mesma entrada dá a
// mesma saída, na ordem do contrato e não na ordem em que os papéis foram escritos.
import { CONTRAST, GROUPS, MODES, ROLES, fallbackOf } from './roles.js'
import { within } from './sheet.js'
import { check, channels, css, endsGeneric, follow, suggest, target } from './values.js'

const NAMES = Object.keys(ROLES)
const KEYS = ['name', 'description', 'palette', 'base', 'modes', 'density']
const SLUG = /^[a-z][a-z0-9-]*$/
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const PLACE = {
  mode: 'muda com o modo: declare em modes.light e modes.dark',
  base: 'não muda com o modo nem com a densidade: declare em base',
  measure: 'é medida: declare em base e, se variar, em density',
}

/** Confere tudo e monta os contextos já resolvidos. É a base das três funções públicas */
function read(source) {
  const errors = []
  const warnings = []
  const error = (where, message) => errors.push(`${where}: ${message}`)
  const done = (contexts = {}) => ({ errors: [...new Set(errors)], warnings: [...new Set(warnings)], contexts, modes: MODES.filter((mode) => contexts[mode]) })
  if (!isObject(source)) return error('identidade', 'esperado um objeto com name, palette, base, modes e density'), done()
  for (const key of Object.keys(source)) if (!KEYS.includes(key)) error(key, `chave desconhecida${suggest(key, KEYS)}; as aceitas são ${KEYS.join(', ')}`)
  if (!SLUG.test(source.name ?? '')) error('name', 'use minúsculas, números e hífen, começando por letra, como "norte"; é o valor de data-genesi-scope')
  for (const key of ['palette', 'base', 'modes', 'density']) if (source[key] !== undefined && !isObject(source[key])) error(key, 'esperado um objeto'), (source = { ...source, [key]: undefined })
  const { palette = {}, base = {}, modes = {}, density = {} } = source

  // Paleta: valores de referência, só da identidade. Não vira variável
  const tones = {}
  const seen = {}
  for (const [name, value] of Object.entries(palette)) {
    const where = `palette.${name}`
    if (!/^[a-z0-9-]+$/i.test(name)) error(where, 'use letras, números e hífen no nome')
    if (seen[name.toLowerCase()]) error(where, `repete palette.${seen[name.toLowerCase()]}, só com outra caixa; dê nomes diferentes`)
    seen[name.toLowerCase()] = name
    if (target(value) && !target(value).startsWith('palette.')) error(where, `a paleta não aponta para papel ({${target(value)}}); o papel é que aponta para ela`)
    tones[where] = { type: 'color', value, where }
  }

  // Cada declaração no lugar dela
  const declared = (list, where, accepts) => {
    if (!isObject(list)) return error(where, 'esperado um objeto de papéis'), {}
    return Object.fromEntries(Object.entries(list).filter(([name]) => {
      if (!ROLES[name]) return error(`${where}.${name}`, `papel desconhecido${suggest(name, NAMES)}`), false
      if (!accepts.includes(ROLES[name].per)) return error(`${where}.${name}`, PLACE[ROLES[name].per]), false
      return true
    }))
  }
  const shared = declared(base, 'base', ['base', 'measure'])
  for (const mode of Object.keys(modes)) if (!MODES.includes(mode)) error(`modes.${mode}`, `modo desconhecido${suggest(mode, MODES)}; os aceitos são ${MODES.join(' e ')}`)
  if (!isObject(modes.light)) error('modes.light', 'falta o modo claro: é também o do papel impresso')
  const list = Object.fromEntries(MODES.filter((mode) => modes[mode] !== undefined).map((mode) => [mode, declared(modes[mode], `modes.${mode}`, ['mode'])]))

  // O que falta. Um modo não completa o outro: valor do claro no escuro seria engano, e não herança
  for (const [mode, own] of Object.entries(list)) {
    for (const name of NAMES) {
      const role = ROLES[name]
      if (role.per !== 'mode' || name in own) continue
      if (!role.fallback && !role.group) error(`modes.${mode}.${name}`, `papel obrigatório ausente (${role.use})`)
      const other = MODES.find((item) => item !== mode && list[item] && name in list[item])
      if (other && (role.fallback || role.group)) error(`modes.${mode}.${name}`, `declarado só em modes.${other}; declare nos dois modos ou em nenhum`)
    }
    for (const [group, use] of Object.entries(GROUPS)) {
      const members = NAMES.filter((name) => ROLES[name].group === group)
      const missing = members.filter((name) => !(name in own))
      if (missing.length === members.length) warnings.push(`modes.${mode}: o grupo ${group} não foi declarado; ${use} ficam sem cor nesta identidade`)
      else for (const name of missing) error(`modes.${mode}.${name}`, `o grupo ${group} se declara inteiro: falta este`)
    }
  }

  // Valor de cada papel num contexto, já sem apelidos
  const resolve = (own, mode, label) => {
    const nodes = { ...tones }
    for (const name of NAMES) {
      const value = own[name] ?? fallbackOf(name, mode)
      if (value === undefined) continue
      nodes[name] = { type: ROLES[name].type, value, declared: name in own, where: name in own ? `${label(name)}.${name}` : `${name} (padrão do framework)` }
    }
    const out = {}
    const final = (at) => {
      const end = follow(nodes, at)
      if (end.error) return end
      if (end.type !== nodes[at].type) return { error: `é do tipo ${nodes[at].type} e aponta para ${end.path.at(-1)}, do tipo ${end.type}` }
      const checked = check(end.type, end.value)
      return checked.error && end.path.length > 1 ? { silent: true, error: checked.error } : checked
    }
    for (const [at, node] of Object.entries(nodes)) {
      const result = final(at)
      // Um padrão do framework só falha por causa de um papel que já foi apontado
      const report = (message, silent) => !silent && (ROLES[at] ? node.declared : true) && error(node.where, message)
      if (result.error) { report(result.error, result.silent); continue }
      let { value } = result
      if (node.type === 'shadow') {
        for (const layer of value) {
          const name = target(layer.color)
          if (!name) { layer.final = layer.color; continue }
          const tone = nodes[name] ? final(name) : { error: `{${name}} não existe${suggest(name, Object.keys(nodes))}` }
          if (nodes[name] && nodes[name].type !== 'color') tone.error = `aponta para ${name}, que não é cor`
          if (tone.error) report(`na cor da sombra, ${tone.error}`, tone.silent)
          else layer.final = tone.value
        }
        if (value.some((layer) => !layer.final)) continue
      }
      if (ROLES[at]) out[at] = { value, raw: node.value, declared: node.declared }
      else out[at] = { value }
    }
    return out
  }

  const contexts = {}
  for (const [mode, own] of Object.entries(list)) contexts[mode] = resolve({ ...shared, ...own }, mode, (name) => (ROLES[name].per === 'mode' ? `modes.${mode}` : 'base'))
  contexts.density = {}
  for (const [name, own] of Object.entries(density)) {
    if (!SLUG.test(name)) error(`density.${name}`, 'use minúsculas, números e hífen, começando por letra, como "compact"')
    const measures = declared(own, `density.${name}`, ['measure'])
    if (isObject(own) && !Object.keys(own).length) error(`density.${name}`, 'não troca nenhuma medida; declare ao menos uma ou retire')
    const all = resolve({ ...shared, ...list.light, ...measures }, 'light', (role) => (role in measures ? `density.${name}` : ROLES[role].per === 'mode' ? 'modes.light' : 'base'))
    contexts.density[name] = Object.fromEntries(Object.keys(measures).filter((role) => all[role]).map((role) => [role, all[role]]))
  }

  // Avisos: não impedem a geração, porque dependem de onde a identidade usa cada papel
  for (const mode of Object.keys(list)) {
    for (const [over, under, minimum] of CONTRAST) {
      const [a, b] = [contexts[mode][over], contexts[mode][under]]
      if (!a || !b || !(a.declared || b.declared)) continue
      const ratio = contrast(a.value, b.value)
      if (ratio < minimum) warnings.push(`modes.${mode}: contraste de ${over} sobre ${under} é ${comma(ratio)}, abaixo de ${comma(minimum)}`)
    }
  }
  for (const name of ['font-text', 'font-heading']) {
    const family = contexts.light?.[name]?.value
    if (family && !endsGeneric(family)) warnings.push(`base.${name}: a lista não termina numa família genérica, como sans-serif; sem a fonte, o navegador escolhe outra`)
  }
  return done(contexts)
}

const comma = (number) => (Math.floor(number * 100) / 100).toLocaleString('pt-BR')
const luminance = (hex) => channels(hex).split(' ').map((item) => item / 255).map((item) => (item <= 0.04045 ? item / 12.92 : ((item + 0.055) / 1.055) ** 2.4)).reduce((sum, item, at) => sum + item * [0.2126, 0.7152, 0.0722][at], 0)
/** Razão de contraste entre duas cores opacas, de 1 a 21 */
export function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** O que está errado (impede a geração) e o que merece atenção. Cada frase começa pelo caminho do valor */
export function validateIdentity(source) {
  const { errors, warnings } = read(source)
  return { errors, warnings }
}

function valid(source) {
  const result = read(source)
  if (result.errors.length) throw new Error(`A identidade ${source?.name ? `"${source.name}" ` : ''}tem ${result.errors.length === 1 ? '1 erro' : `${result.errors.length} erros`}:\n${result.errors.map((item) => `  - ${item}`).join('\n')}`)
  return result
}

/** Valores finais de cada modo, sem apelidos, para quem não usa CSS (gráfico em canvas, aplicativo nativo) */
export function resolveIdentity(source) {
  const { contexts, modes } = valid(source)
  const text = (list) => Object.fromEntries(NAMES.filter((name) => list[name]).map((name) => {
    const { value } = list[name]
    if (ROLES[name].type === 'color') return [name, value]
    return [name, css(ROLES[name].type, ROLES[name].type === 'shadow' ? value.map((layer) => ({ ...layer, color: layer.final })) : value)]
  }))
  return { ...Object.fromEntries(modes.map((mode) => [mode, text(contexts[mode])])), density: Object.fromEntries(Object.entries(contexts.density).map(([name, list]) => [name, text(list)])) }
}

/** Papel → texto da variável: tom da paleta vira valor; papel vira var(), para seguir quem mandar nele */
function variable(name, item, context) {
  const to = target(item.raw)
  if (to && ROLES[to]) return `var(--${to})`
  return css(ROLES[name].type, item.value, (at) => (ROLES[at] ? `var(--${at})` : channels(context[at].value)))
}

/** O CSS de uma ou mais identidades. Importar depois da folha do framework (scope.css) */
export function identityCss(sources) {
  const list = Array.isArray(sources) ? sources : [sources]
  const names = list.map((source) => source?.name)
  const repeated = names.find((name, at) => names.indexOf(name) !== at)
  if (repeated) throw new Error(`Duas identidades se chamam "${repeated}": a segunda apagaria a primeira. Dê nomes diferentes`)
  return `/* Gerado por identityCss. Não editar à mão: mude os dados da identidade. */\n${list.map((source) => {
    const { contexts, modes } = valid(source)
    const scope = `[data-genesi-scope='${source.name}']`
    const lines = (context, pick, indent) => NAMES.filter((name) => context[name]?.declared && pick(name)).map((name) => `${indent}--${name}: ${variable(name, context[name], context)};\n`).join('')
    const darkened = within(source.name, 'data-genesi-mode', 'dark')
    const dark = modes.includes('dark')
      ? `/* Só na tela: no papel, a identidade fica clara */\n@media screen {\n  ${darkened.replaceAll('\n', '\n  ')} {\n${lines(contexts.dark, (name) => ROLES[name].per === 'mode', '    ')}  }\n}\n`
      : `/* Sem modo escuro: pedido, continua claro */\n${darkened} {\n  color-scheme: light;\n}\n`
    const densities = Object.keys(contexts.density).sort().map((name) => `${within(source.name, 'data-genesi-density', name)} {\n${lines(contexts.density[name], () => true, '  ')}}\n`).join('')
    return `${scope},\n:root${scope} [data-genesi-mode]:not([data-genesi-scope]) {\n${lines(contexts.light, () => true, '  ')}}\n${dark}${densities}`
  }).join('\n')}`
}
