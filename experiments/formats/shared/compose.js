// O que cada formato diz, e quanto. Uma apresentação mostra pouco e em frases; um memorando explica e lista tudo. Os valores, as datas e as
// unidades chegam prontos de describe() (planning/shared/content.js): aqui não se calcula, não se formata e não se escreve número.
import { wrapLabel } from '@syntelnet/core/chart'

/** @typedef {ReturnType<typeof import('../../planning/shared/content.js').describe>} View */
/** @typedef {View['lines'][number]} Line */

/** Quantos itens cabem em cada lugar. O que fica de fora é dito, e está no memorando */
export const LIMITS = { slideBars: 5, slideActions: 2, memoBars: 6 }

export const WORDS = {
  'pt-BR': {
    deck: 'apresentação', slide: 'slide', position: (at, total) => `${at} de ${total}`, previous: 'Slide anterior', next: 'Próximo slide', all: 'Ver todos', one: 'Ver um por vez', full: 'Tela cheia', keys: 'Setas, Page Up, Page Down, Home e End trocam de slide.',
    headline: { none: (line) => `${line.item} ainda não tem nova previsão`, same: (line) => `${line.item} mantém o prazo de ${line.due}`, moved: (line) => `${line.item} passa para ${line.forecast}` },
    from: (line) => `Prazo original: ${line.due}`,
    evidence: { late: (line) => `O maior atraso é de ${line.deviation.replace('+', '')}`, onTime: 'Nenhum item está atrasado', none: 'Ainda não há desvio a mostrar' },
    missing: (names) => `Sem previsão: ${names}.`, left: (total) => `Fora deste slide: ${total}. A lista completa está no memorando.`,
    decision: 'O que precisa de decisão', noDecision: 'Nenhuma decisão pendente',
    memo: 'Memorando', to: 'Para', toWhom: 'Coordenação', from_: 'De', fromWhom: 'Planejamento', measured: 'Dados', why: 'Motivo', request: 'Pedido', figure: 'Desvio por item, em dias corridos', noFigure: 'Sem gráfico: nenhum item tem previsão.', leftOut: (total) => `Fora do gráfico: ${total}.`, table: 'Todos os itens',
    lead: { none: (line) => `O prazo original era ${line.due}. Ainda não há nova previsão.`, same: (line) => `A previsão continua em ${line.due}. Desvio: ${line.deviation}.`, moved: (line) => `O prazo passou de ${line.due} para ${line.forecast}. Desvio: ${line.deviation}.` },
  },
  'en-US': {
    deck: 'presentation', slide: 'slide', position: (at, total) => `${at} of ${total}`, previous: 'Previous slide', next: 'Next slide', all: 'See all', one: 'See one at a time', full: 'Full screen', keys: 'Arrows, Page Up, Page Down, Home and End change slides.',
    headline: { none: (line) => `${line.item} has no new forecast yet`, same: (line) => `${line.item} keeps its date, ${line.due}`, moved: (line) => `${line.item} moves to ${line.forecast}` },
    from: (line) => `Original due date: ${line.due}`,
    evidence: { late: (line) => `The longest delay is ${line.deviation.replace('+', '')}`, onTime: 'No item is late', none: 'There is no deviation to show yet' },
    missing: (names) => `No forecast: ${names}.`, left: (total) => `Not on this slide: ${total}. The memo has the full list.`,
    decision: 'What needs a decision', noDecision: 'No decision pending',
    memo: 'Memo', to: 'To', toWhom: 'Coordination', from_: 'From', fromWhom: 'Planning', measured: 'Data', why: 'Reason', request: 'Request', figure: 'Deviation per item, in calendar days', noFigure: 'No chart: no item has a forecast.', leftOut: (total) => `Not in the chart: ${total}.`, table: 'All items',
    lead: { none: (line) => `The original due date was ${line.due}. There is no new forecast yet.`, same: (line) => `The forecast is still ${line.due}. Deviation: ${line.deviation}.`, moved: (line) => `The date moved from ${line.due} to ${line.forecast}. Deviation: ${line.deviation}.` },
  },
}

const sentence = (/** @type {string} */ text) => text.charAt(0).toUpperCase() + text.slice(1)
/** Nome comprido, no slide: duas linhas. O nome inteiro está no memorando */
const short = (/** @type {string} */ text) => wrapLabel(text, 26, 2).join(' ')
const kindOf = (/** @type {Line} */ line) => (line.value === null ? 'none' : line.value === 0 ? 'same' : 'moved')
/** O número da abertura não quebra de linha; mais comprido, sai menor, para caber na coluna */
export const valueSize = (/** @type {string} */ text) => (text.length <= 7 ? 'l' : text.length <= 9 ? 'm' : 's')

/** O título inteiro sempre aparece: comprido, ele muda de corpo, e não de texto */
export const titleSize = (/** @type {string} */ text) => (text.length <= 48 ? 'l' : text.length <= 90 ? 'm' : 's')

/** Barras em porcentagem da faixa, com o zero dentro dela */
function barsOf(/** @type {Line[]} */ lines) {
  const values = lines.map((line) => line.value ?? 0)
  const [low, high] = [Math.min(0, ...values), Math.max(0, ...values)]
  const place = (/** @type {number} */ value) => (high === low ? 0 : ((value - low) / (high - low)) * 100)
  return { zero: place(0), items: lines.map((line) => { const value = line.value ?? 0; return { id: line.id, item: line.item, short: short(line.item), deviation: line.deviation, start: place(Math.min(0, value)), size: place(Math.max(0, value)) - place(Math.min(0, value)) } }) }
}

/** As três telas e o memorando, em texto pronto */
export function compose(/** @type {View} */ view) {
  const words = WORDS[view.locale]
  const number = new Intl.NumberFormat(view.locale)
  const { changed, lines } = view
  const kind = kindOf(changed)
  // Maior desvio primeiro, para os dois lados; no empate, a ordem do plano
  const measured = lines.filter((line) => line.value !== null).sort((one, other) => Math.abs(other.value ?? 0) - Math.abs(one.value ?? 0))
  const unknown = lines.filter((line) => line.value === null)
  const latest = measured.reduce((/** @type {Line | null} */ worst, line) => ((line.value ?? 0) > (worst?.value ?? 0) ? line : worst), null)
  const actions = lines.filter((line) => line.by).sort((one, other) => one.dates.by - other.dates.by).map((line) => ({ id: line.id, by: line.by, action: sentence(line.action), item: line.item, short: short(line.item) }))
  // No slide, o item que mudou entra sempre; os demais, pela data. A ordem mostrada é a das datas
  const picked = [...actions].sort((one, other) => Number(other.id === changed.id) - Number(one.id === changed.id)).slice(0, LIMITS.slideActions)
  const urgent = actions.filter((item) => picked.includes(item))
  const chart = (/** @type {number} */ limit) => (measured.length ? barsOf(measured.slice(0, limit)) : null)
  const names = unknown.slice(0, 2).map((line) => short(line.item)).join(', ') + (unknown.length > 2 ? ` (+${number.format(unknown.length - 2)})` : '')
  const missing = unknown.length && measured.length ? words.missing(names) : ''
  const beyond = (/** @type {number} */ total, /** @type {number} */ limit, /** @type {(total: string) => string} */ write) => (total > limit ? write(number.format(total - limit)) : '')
  return {
    words, measured: view.measured,
    opening: { kicker: view.title, title: words.headline[kind](changed), value: changed.deviation, note: words.from(changed) },
    evidence: { title: latest ? words.evidence.late(latest) : measured.length ? words.evidence.onTime : words.evidence.none, item: latest ? latest.item : '', chart: chart(LIMITS.slideBars), empty: view.words.none, notes: [missing, beyond(measured.length, LIMITS.slideBars, words.left)].filter(Boolean) },
    decision: { title: actions.length ? words.decision : words.noDecision, actions: urgent, notes: [beyond(actions.length, LIMITS.slideActions, words.left)].filter(Boolean) },
    memo: {
      title: words.headline[kind](changed), lead: words.lead[kind](changed), reason: changed.reason, actions,
      meta: [[words.to, words.toWhom], [words.from_, words.fromWhom], [words.measured, view.measured]],
      chart: chart(LIMITS.memoBars), left: beyond(measured.length, LIMITS.memoBars, words.leftOut), missing,
      columns: [view.words.item, view.words.due, view.words.forecast, view.words.deviation, view.words.risk], lines, note: view.words.note,
    },
  }
}
