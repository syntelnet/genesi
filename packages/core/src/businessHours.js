// Horário de funcionamento, no formato que o servidor grava:
// [{ day: 'monday', open: true, opens: '08:00', closes: '12:00' }], um item por intervalo; dia fechado não entra.
import { defaultMessages } from './messages.js'

export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

/** @typedef {{ day: string, open?: boolean, opens: string, closes: string }} HoursEntry */
/** @typedef {{ days: string, hours: string, closed: boolean }} HoursGroup */

const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1)

const periodsOf = (list, day) =>
  list
    .filter((entry) => entry.day === day && entry.open !== false && entry.opens && entry.closes)
    .sort((a, b) => a.opens.localeCompare(b.opens))

/**
 * Junta dias seguidos com o mesmo horário, de segunda a domingo:
 *   [{ days: 'Segunda a sexta', hours: '08:00 às 18:00', closed: false }, { days: 'Domingo', hours: 'Fechado', closed: true }]
 * Os sete iguais viram "Todos os dias". Lista vazia: [] (horário não informado). messages: os textos do app, para outro idioma.
 * @param {HoursEntry[]} [list]
 * @param {import('./messages.js').DefaultMessages} [messages]
 * @returns {HoursGroup[]}
 */
export const summarizeHours = (list = [], messages = defaultMessages) => {
  if (!list?.length) return []
  const text = messages.businessHours
  const join = (parts) => new Intl.ListFormat(messages.locale, { type: 'conjunction' }).format(parts)
  const groups = []
  for (const day of DAYS) {
    const periods = periodsOf(list, day)
    const closed = !periods.length
    const hours = closed ? text.closed : join(periods.map((entry) => text.period(entry.opens, entry.closes)))
    const last = groups.at(-1)
    if (last && last.hours === hours) last.days.push(day)
    else groups.push({ days: [day], hours, closed })
  }
  const named = (days) => {
    const names = days.map((day) => text.shortDays[day])
    return days.length === DAYS.length ? text.everyDay : capital(days.length > 2 ? text.dayRange(names[0], names.at(-1)) : join(names))
  }
  return groups.map(({ days, hours, closed }) => ({ days: named(days), hours, closed }))
}
