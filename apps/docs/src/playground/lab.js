// O estado do Framework Playground, sem framework: o painel em Vue e o em React só desenham o que sai daqui.
// Os controles nascem do contrato (ROLES): papel novo aparece sozinho, e lab.test.mjs pede a seção dele.
import { classesOf, validateRecipes } from '@genesi/recipes/check'
import { GROUPS, ROLES, fromDtcg, identityCss, resolveIdentity, toDtcg, validateIdentity } from '@genesi/tokens'

export const SECTIONS = [
  { label: 'Superfícies', roles: ['background', 'layer', 'layer-hover', 'layer-accent', 'page', 'card', 'popover', 'field', 'field-on-layer', 'field-on-page', 'field-on-card', 'overlay'] },
  { label: 'Texto', roles: ['foreground', 'muted-foreground', 'placeholder', 'link', 'card-foreground', 'popover-foreground', 'on-color'] },
  { label: 'Ação', roles: ['primary', 'primary-hover', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'brand'] },
  { label: 'Linha e foco', roles: ['border', 'border-strong', 'input', 'ring'] },
  { label: 'Situação', roles: ['error', 'success', 'warning', 'info'], group: 'status' },
  { label: 'Fundo suave de situação', note: 'Opcional: sem declarar, é a camada com os textos de sempre. Veja no aviso, no fim da coluna.', roles: ['error', 'success', 'warning', 'info'].flatMap((status) => ['', '-foreground', '-muted-foreground'].map((end) => `${status}-soft${end}`)) },
  { label: 'Tipografia', note: 'O tamanho do texto ainda não é papel do framework.', roles: ['font-text', 'font-heading', 'font-heading-variation', 'font-heading-word-spacing'] },
  { label: 'Geometria', roles: ['corner-control', 'corner-surface', 'corner-window', 'radius', 'field-outline'] },
  { label: 'Espaço e altura', note: 'São as medidas que a densidade troca.', roles: ['gutter', 'control-height'] },
  { label: 'Elevação', roles: ['shadow-float', 'shadow-line'] },
  { label: 'Movimento', note: 'Passe o ponteiro num botão ou abra a janela para ver.', roles: ['duration-fast', 'duration-normal', 'curve-standard', 'curve-entrance', 'curve-exit'] },
  { label: 'Vidro', roles: ['glass', 'glass-alpha', 'glass-blur', 'glass-muted-foreground', 'glass-link'] },
  { label: 'Gráfico', roles: ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'], group: 'chart' },
  { label: 'Código', roles: ['syntax-keyword', 'syntax-string', 'syntax-tag', 'syntax-attr', 'syntax-number', 'syntax-comment', 'syntax-function', 'syntax-meta'] },
]
const placed = new Set(SECTIONS.flatMap((section) => section.roles))
/** Papéis do contrato que ainda não têm seção: aparecem no fim do painel */
export const unplaced = Object.keys(ROLES).filter((name) => !placed.has(name))

const FONTS = [['Arial', ['Arial', 'Helvetica', 'sans-serif']], ['Verdana', ['Verdana', 'sans-serif']], ['Georgia', ['Georgia', 'serif']], ['Do sistema', ['system-ui', 'sans-serif']], ['Monoespaçada', ['ui-monospace', 'Menlo', 'monospace']]]
const CURVES = [['Linear', [0, 0, 1, 1]], ['Suave', [0.2, 0, 0.38, 0.9]], ['Chega devagar', [0, 0, 0.2, 1]], ['Parte devagar', [0.4, 0, 1, 1]], ['Passa do ponto', [0.3, 0, 0.3, 1.6]]]
const PRESETS = { fontFamily: FONTS, curve: CURVES }

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
export const pretty = (value) => JSON.stringify(value, null, 2)

/** Valor dos dados → texto do campo, e a volta. Texto vazio retira a declaração */
export const toText = (type, value) => (value === undefined ? '' : typeof value === 'string' ? value : type === 'fontFamily' && Array.isArray(value) ? value.join(', ') : JSON.stringify(value))
export function fromText(type, text) {
  const clean = text.trim()
  if (!clean) return undefined
  if (/^\{[^{}":]+\}$/.test(clean)) return clean // apelido, como {primary}
  if (type === 'fontFamily') return clean.split(',').map((name) => name.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
  if (['number', 'curve', 'shadow', 'fontVariation'].includes(type)) try { return JSON.parse(clean) } catch { return clean }
  return clean
}

const RANGES = { px: { max: 40, step: 1 }, rem: { max: 4, step: 0.125 }, em: { max: 0.5, step: 0.01 }, ms: { max: 1000, step: 10 }, s: { max: 1, step: 0.05 } }
const split = (value) => { const [, number, unit] = (typeof value === 'string' && value.match(/^(-?[\d.]+)([a-z]+)$/)) || []; return RANGES[unit] ? { number: Number(number), unit } : null }
const slider = (label, value, apply, low = 0) => {
  const now = split(value)
  if (!now) return []
  const { max, step } = RANGES[now.unit]
  return [{ label, min: low && -max, max: Math.max(max, now.number), step, value: now.number, text: value, apply: (number) => apply(`${number}${now.unit}`) }]
}
const unitSlider = (label, value, apply) => [{ label, min: 0, max: 1, step: 0.05, value: Number(value), text: String(value), apply }]

/** Os controles deslizantes de um valor já resolvido. apply(número) devolve o valor para os dados */
function sliders(type, name, raw, final) {
  if (['dimension', 'duration', 'wordSpacing'].includes(type)) return slider(name, final === 'normal' ? '0em' : final, (value) => value)
  if (type === 'number') return unitSlider(name, final, (value) => value)
  if (type !== 'shadow' || !isObject(raw)) return []
  const layer = { x: '0px', y: '0px', blur: '0px', spread: '0px', alpha: 1, ...raw }
  const part = (key, label, low) => slider(label, layer[key], (value) => ({ ...layer, [key]: value }), low)
  return [...part('x', 'Horizontal', 1), ...part('y', 'Vertical', 1), ...part('blur', 'Desfoque'), ...part('spread', 'Expansão', 1), ...unitSlider('Opacidade', layer.alpha, (alpha) => ({ ...layer, alpha }))]
}

const fallbackOf = (name, mode) => { const { fallback } = ROLES[name]; return isObject(fallback) && 'light' in fallback ? fallback[mode] : fallback }
const HEX = /^#[0-9a-f]{6}$/i

/** O que a conferência das receitas diz: quantas combinações foram lidas e o que está errado */
export const checkForm = (name, recipes) => { const { errors, warnings } = validateRecipes({ name, recipes }); return { total: classesOf({ name, recipes }).length, problems: [...errors, ...warnings] } }

/** Nomes que um arquivo importa dos pacotes do Genesi, para comparar composições pelo código de verdade */
export const primitivesOf = (code) => [...code.matchAll(/import\s*\{([^}]+)\}\s*from\s*'@genesi\/(?:vue|react)(?:\/(?:scope|parts))?'/g)].flatMap((match) => match[1].split(',').map((name) => name.trim())).filter(Boolean)

/**
 * slots: { norte: { label, source }, sul: … }. forms: { padrao: { label, recipes }, … }. examples: identidade de onde vêm os
 * valores de um grupo que a outra ainda não declara (situação, gráfico).
 */
export function createLab({ slots, forms, examples }) {
  const ids = Object.keys(slots)
  const listeners = new Set()
  const page = () => (typeof document !== 'undefined' && document.documentElement.dataset.genesiMode === 'dark' ? 'dark' : 'light')

  // Com erro, vale o último CSS bom: a tela nunca fica sem identidade no meio de uma digitação
  function evaluate(id, slot) {
    const { errors, warnings } = validateIdentity(slot.source)
    const good = errors.length ? {} : { valid: slot.source, css: identityCss(slot.source), final: resolveIdentity(slot.source) }
    const next = { ...slot, errors, warnings, ...good, changed: !same(slot.source, slots[id].source), identity: slot.identity && slot.identity.recipes === forms[slot.form].recipes ? slot.identity : { name: id, recipes: forms[slot.form].recipes } }
    if (typeof document !== 'undefined') {
      let style = document.querySelector(`style[data-playground="${id}"]`)
      if (!style) document.head.append(style = Object.assign(document.createElement('style'), {})), style.setAttribute('data-playground', id)
      if (style.textContent !== next.css) style.textContent = next.css
    }
    return next
  }
  const start = (id) => ({ label: slots[id].label, source: { ...slots[id].source, name: id }, mode: 'page', density: '', form: id, structure: id })
  let state = { editing: ids[0], compare: false, page: page(), slots: Object.fromEntries(ids.map((id) => [id, evaluate(id, start(id))])) }

  const emit = (next) => { state = next; for (const listener of listeners) listener() }
  const patch = (id, change) => emit({ ...state, slots: { ...state.slots, [id]: evaluate(id, { ...state.slots[id], ...change }) } })
  const edit = (id, change) => { const source = structuredClone(state.slots[id].source); change(source); patch(id, { source }) }
  if (typeof document !== 'undefined') new MutationObserver(() => page() !== state.page && emit({ ...state, page: page() })).observe(document.documentElement, { attributeFilter: ['data-genesi-mode'] })

  const modeOf = (id) => { const slot = state.slots[id]; const mode = slot.mode === 'page' ? state.page : slot.mode; return slot.source.modes?.[mode] ? mode : 'light' }
  /** Onde um papel se escreve agora: no modo à vista, na densidade escolhida ou na base */
  const place = (id, name) => {
    const { density } = state.slots[id]
    if (ROLES[name].per === 'mode') return ['modes', modeOf(id)]
    return ROLES[name].per === 'measure' && density ? ['density', density] : ['base']
  }
  const at = (source, path) => path.reduce((node, key) => node?.[key], source)

  function setRole(id, name, value) {
    const path = place(id, name)
    const { final } = state.slots[id]
    edit(id, (source) => {
      const list = path.reduce((node, key) => (node[key] ??= {}), source)
      if (value === undefined) delete list[name]
      else list[name] = value
      // Papel opcional vale nos dois modos ou em nenhum: o outro modo entra com a cor que já mostrava
      if (path[0] !== 'modes' || ROLES[name].fallback === undefined) return
      for (const [mode, other] of Object.entries(source.modes)) {
        if (other === list) continue
        if (value === undefined) delete other[name]
        else if (!(name in other)) other[name] = ROLES[name].type === 'color' ? final[mode][name] : fallbackOf(name, mode)
      }
    })
  }

  function field(id, name) {
    const slot = state.slots[id]
    const { type, use } = ROLES[name]
    const path = place(id, name)
    const raw = at(slot.source, path)?.[name]
    const mode = modeOf(id)
    const inherited = path[0] === 'density' ? slot.source.base?.[name] ?? fallbackOf(name, mode) : fallbackOf(name, mode)
    const current = raw ?? inherited
    const final = (path[0] === 'density' ? slot.final.density[path[1]]?.[name] : undefined) ?? slot.final[mode]?.[name]
    const where = [...path, name].join('.')
    const color = type === 'color' ? final : type === 'shadow' && isObject(current) && HEX.test(current.color) ? current.color : undefined
    return {
      name, type, use, where, text: toText(type, raw), placeholder: inherited === undefined ? 'Obrigatório' : toText(type, inherited), declared: raw !== undefined, color: HEX.test(color) ? color : undefined,
      sliders: final === undefined ? [] : sliders(type, name, current, final),
      presets: (PRESETS[type] ?? []).map(([label, value]) => ({ label, value: JSON.stringify(value), on: same(value, current) })),
      changed: !same(raw, at(slots[id].source, path)?.[name]),
      error: slot.errors.find((message) => message.startsWith(`${where}: `))?.slice(where.length + 2),
      set: (value) => setRole(id, name, value),
      setText: (text) => setRole(id, name, fromText(type, text)),
      setColor: (hex) => setRole(id, name, type === 'shadow' ? { ...current, color: hex } : hex),
      restore: () => setRole(id, name, at(slots[id].source, path)?.[name]),
    }
  }

  return {
    ids, forms,
    structures: ids.map((id) => ({ value: id, label: slots[id].label })),
    get: () => state,
    subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener) },
    modeOf,
    view: (change) => emit({ ...state, ...change }),
    /** Modo, densidade, forma e composição de uma coluna */
    set: patch,
    reset: (id) => patch(id, start(id)),
    /** O nome é o da coluna: dois trechos com o mesmo nome apagariam um ao outro */
    setSource: (id, source) => patch(id, { source: isObject(source) ? { ...source, name: id } : source, density: isObject(source) && source.density?.[state.slots[id].density] ? state.slots[id].density : '' }),
    densities: (id) => Object.keys(state.slots[id].source.density ?? {}),
    palette: (id) => Object.entries(state.slots[id].source.palette ?? {}).map(([name, value]) => ({
      name, value, color: HEX.test(value) ? value : undefined, changed: value !== slots[id].source.palette?.[name],
      error: state.slots[id].errors.find((message) => message.startsWith(`palette.${name}: `))?.slice(`palette.${name}: `.length),
      set: (next) => edit(id, (source) => { source.palette[name] = next.trim() }),
      restore: () => edit(id, (source) => { source.palette[name] = slots[id].source.palette[name] }),
    })),
    sections: (id) => [...SECTIONS, ...(unplaced.length ? [{ label: 'Outros papéis', roles: unplaced }] : [])].map(({ label, note, roles, group }) => {
      const missing = group && !(Object.keys(ROLES).find((name) => ROLES[name].group === group) in (state.slots[id].source.modes?.light ?? {}))
      const fields = roles.filter((name) => !(missing && ROLES[name].group === group)).map((name) => field(id, name))
      return { label, note, fields, changed: fields.filter((item) => item.changed).length, missing: missing ? { group, use: GROUPS[group], declare: () => declareGroup(id, group) } : null }
    }),
    dtcg: (id) => { const { files, lost } = toDtcg(state.slots[id].valid); return { text: pretty(files), lost } },
    /** Devolve o que se perdeu; com arquivo inválido, dá erro com a lista */
    importDtcg: (id, text) => { const { source, lost } = fromDtcg({ name: id, ...JSON.parse(text) }); patch(id, { source, density: '' }); return lost },
  }

  function declareGroup(id, group) {
    edit(id, (source) => {
      for (const [mode, list] of Object.entries(source.modes)) for (const name of Object.keys(ROLES)) if (ROLES[name].group === group) list[name] = examples[mode][name]
    })
  }
}
