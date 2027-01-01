// Datas sem hora: o servidor usa AAAA-MM-DD e a tela mostra a data no formato do idioma do projeto
// (dd/mm/aaaa em pt-BR, mm/dd/yyyy em en-US, TT.MM.JJJJ em de-DE, aaaa/mm/dd em ja-JP).
// Nada aqui passa por Date com fuso, que faria o dia virar o anterior.

// Cada função recebe o idioma e o fuso. Sem eles, vale o padrão do módulo: pt-BR e horário de Brasília, ou o que configureDates disse, e
// nada mais o muda. Os componentes não usam esse padrão quando o app diz o seu (plugin genesi, GenesiProvider): ele fica preso à árvore.
// Dentro dela, use useDates(); num servidor ou numa rotina, createDates({ locale, timeZone }).
export let LOCALE = 'pt-BR'

const patterns = new Map()

/**
 * Ordem das partes e separador da data curta no idioma, lidos do Intl:
 * dayPattern('pt-BR') → { order: ['day', 'month', 'year'], separator: '/' }
 * @param {string} [locale]
 * @returns {{ order: Array<'day' | 'month' | 'year'>, separator: string }}
 */
export const dayPattern = (locale = LOCALE) => {
  if (!patterns.has(locale)) {
    const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
      .formatToParts(new Date(Date.UTC(2027, 10, 22)))
    const order = parts.filter((part) => ['day', 'month', 'year'].includes(part.type)).map((part) => part.type)
    const separator = parts.find((part, index) => part.type === 'literal' && index > 0 && index < parts.length - 1)?.value.trim() || '/'
    patterns.set(locale, order.length === 3 ? { order, separator } : { order: ['day', 'month', 'year'], separator: '/' })
  }
  return patterns.get(locale)
}

const SIZE = { day: 2, month: 2, year: 4 }
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Exemplo do formato, com as letras do idioma: dayPlaceholder({ day: 'dd', month: 'mm', year: 'aaaa' }) → 'dd/mm/aaaa'
 * @param {{ day: string, month: string, year: string }} letters
 * @param {string} [locale]
 */
export const dayPlaceholder = (letters, locale = LOCALE) => {
  const { order, separator } = dayPattern(locale)
  return order.map((part) => letters[part]).join(separator)
}

/** AAAA-MM-DD para a data curta do idioma (22/11/2027 em pt-BR); '' quando não é AAAA-MM-DD. */
export const formatDay = (iso, locale = LOCALE) => {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso ?? '')) return ''
  const [year, month, day] = iso.slice(0, 10).split('-')
  const { order, separator } = dayPattern(locale)
  return order.map((part) => ({ day, month, year })[part]).join(separator)
}

/**
 * Formata enquanto se digita, no formato do idioma.
 * deleting: quem apaga um número no meio não quer ver um zero no lugar
 */
export const maskDay = (value, { deleting = false, locale = LOCALE } = {}) => {
  const text = (value ?? '').trim()
  // Data colada no formato do servidor ou de outro sistema
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return formatDay(text, locale)
  const { order, separator } = dayPattern(locale)
  // 1/2/2027 vira 01/02/2027 (qualquer separador digitado conta)
  const digits = (deleting ? text : text.replace(/\b(\d)(?=[/.\-\s])/g, '0$1')).replace(/\D/g, '').slice(0, 8)
  const parts = []
  let at = 0
  for (const part of order) {
    if (at >= digits.length) break
    parts.push(digits.slice(at, at + SIZE[part]))
    at += SIZE[part]
  }
  return parts.join(separator)
}

/**
 * Data curta do idioma para AAAA-MM-DD; '' quando não é uma data que existe.
 * Dia e mês podem ter um algarismo (5/3/2027); ano com dois algarismos só quando vem no fim (05/03/27).
 */
export const parseDay = (text, locale = LOCALE) => {
  const { order, separator } = dayPattern(locale)
  const groups = order.map((part, index) => (part === 'year' ? (index === 2 ? '(\\d{4}|\\d{2})' : '(\\d{4})') : '(\\d{1,2})'))
  const match = new RegExp(`^${groups.join(escape(separator))}$`).exec((text ?? '').trim())
  if (!match) return ''
  const value = Object.fromEntries(order.map((part, index) => [part, match[index + 1]]))
  const year = value.year.length === 2 ? 2000 + Number(value.year) : Number(value.year)
  const month = Number(value.month)
  const day = Number(value.day)
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > daysInMonth) return ''
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

// Data e hora vindas do servidor (ISO em UTC) aparecem no fuso do projeto, o mesmo dos filtros, gráficos e
// planilhas, de onde quer que se acesse.
export let TIME_ZONE = 'America/Sao_Paulo'
/**
 * O padrão do processo inteiro, para quem chama estas funções sem dizer o idioma nem o fuso. Uma vez, no início de um app só no navegador:
 *   configureDates({ timeZone: 'America/Manaus', locale: 'en-US' })
 * Nunca durante um pedido no servidor, que responde a mais gente: lá, createDates ou o contexto.
 * @param {{ timeZone?: string, locale?: string }} [options]
 */
export const configureDates = ({ timeZone, locale } = {}) => {
  if (timeZone) TIME_ZONE = timeZone
  if (locale) LOCALE = locale
}

const toDate = (value) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** 21/12/2026 (no idioma e no fuso do módulo, ou nos que vierem) */
export const formatDate = (value, locale = LOCALE, timeZone = TIME_ZONE) => toDate(value)?.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone }) ?? ''

/** 22:53 (no idioma e no fuso do módulo, ou nos que vierem) */
export const formatTime = (value, locale = LOCALE, timeZone = TIME_ZONE) => toDate(value)?.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', timeZone }) ?? ''

/** Hoje no fuso do módulo, ou no que vier, em AAAA-MM-DD (para max de filtro e atalhos de período) */
export const todayIso = (timeZone = TIME_ZONE) => new Date().toLocaleDateString('en-CA', { timeZone })

/**
 * As funções daqui com o idioma e o fuso já ditos, sem tocar no padrão do módulo nem depender dele depois:
 *   const dates = createDates({ locale: 'en-US', timeZone: 'UTC' })
 *   dates.formatDate('2026-12-31T02:00:00Z') // 12/31/2026
 * @param {{ locale?: string, timeZone?: string }} [options]
 */
export const createDates = ({ locale = LOCALE, timeZone = TIME_ZONE } = {}) => ({
  locale,
  timeZone,
  /** @param {string | Date | null | undefined} value */
  formatDate: (value) => formatDate(value, locale, timeZone),
  /** @param {string | Date | null | undefined} value */
  formatTime: (value) => formatTime(value, locale, timeZone),
  /** @param {string | null | undefined} iso */
  formatDay: (iso) => formatDay(iso, locale),
  /** @param {string | null | undefined} text */
  parseDay: (text) => parseDay(text, locale),
  /** @param {string} value @param {{ deleting?: boolean }} [options] */
  maskDay: (value, { deleting = false } = {}) => maskDay(value, { deleting, locale }),
  /** @param {{ day: string, month: string, year: string }} letters */
  dayPlaceholder: (letters) => dayPlaceholder(letters, locale),
  todayIso: () => todayIso(timeZone),
})

// Soma dias a uma data AAAA-MM-DD, sem passar pelo fuso: addDays('2027-01-31', 1) → '2027-02-01'
export const addDays = (iso, days) => {
  const date = new Date(`${iso}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
