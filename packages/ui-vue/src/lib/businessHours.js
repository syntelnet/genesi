// Horário de funcionamento, no formato que o servidor grava:
// [{ day: 'monday', open: true, opens: '08:00', closes: '12:00' }], um item por intervalo; dia fechado não entra.
// O formato antigo, em português ({ dia: 'segunda', aberto, abertura, fechamento }), vale até a próxima versão:
// é lido do mesmo jeito, e o BusinessHoursField devolve a lista no formato em que a recebeu.

export const DAYS = [
  ['monday', 'Segunda-feira'], ['tuesday', 'Terça-feira'], ['wednesday', 'Quarta-feira'], ['thursday', 'Quinta-feira'],
  ['friday', 'Sexta-feira'], ['saturday', 'Sábado'], ['sunday', 'Domingo'],
]
const SHORT = { monday: 'segunda', tuesday: 'terça', wednesday: 'quarta', thursday: 'quinta', friday: 'sexta', saturday: 'sábado', sunday: 'domingo' }
const LEGACY_DAYS = { segunda: 'monday', terca: 'tuesday', quarta: 'wednesday', quinta: 'thursday', sexta: 'friday', sabado: 'saturday', domingo: 'sunday' }
const LEGACY_KEYS = Object.fromEntries(Object.entries(LEGACY_DAYS).map(([legacy, day]) => [day, legacy]))

/** Lista no formato antigo, em português? */
export const isLegacyHours = (list = []) => (list ?? []).some((entry) => entry && 'dia' in entry)

/** Lê os dois formatos e devolve o atual. */
export const normalizeHours = (list = []) =>
  (list ?? []).map((entry) =>
    entry && 'dia' in entry
      ? { day: LEGACY_DAYS[entry.dia] ?? entry.dia, open: entry.aberto, opens: entry.abertura, closes: entry.fechamento }
      : entry,
  )

/** Devolve ao formato antigo, para quem ainda grava em português. */
export const toLegacyHours = (list = []) =>
  list.map(({ day, open, opens, closes }) => ({ dia: LEGACY_KEYS[day] ?? day, aberto: open, abertura: opens, fechamento: closes }))

const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1)

const join = (parts) => (parts.length > 1 ? `${parts.slice(0, -1).join(', ')} e ${parts.at(-1)}` : parts[0] ?? '')

// Intervalos de um dia, em ordem: "08:00 às 12:00 e 14:00 às 18:00"; sem intervalo, "Fechado"
const hoursOf = (list, day) => {
  const periods = list
    .filter((entry) => entry.day === day && entry.open !== false && entry.opens && entry.closes)
    .sort((a, b) => a.opens.localeCompare(b.opens))
    .map((entry) => `${entry.opens} às ${entry.closes}`)
  return periods.length ? join(periods) : 'Fechado'
}

/**
 * Junta dias seguidos com o mesmo horário, de segunda a domingo:
 *   [{ days: 'Segunda a sexta', hours: '08:00 às 18:00' }, { days: 'Sábado', hours: '08:00 às 12:00' }, { days: 'Domingo', hours: 'Fechado' }]
 * Os sete iguais viram "Todos os dias". Lista vazia: [] (horário não informado).
 */
export const summarizeHours = (list = []) => {
  if (!list?.length) return []
  list = normalizeHours(list)
  const groups = []
  for (const [day] of DAYS) {
    const hours = hoursOf(list, day)
    const last = groups.at(-1)
    if (last && last.hours === hours) last.days.push(day)
    else groups.push({ days: [day], hours })
  }
  if (groups.length === 1) return [{ days: 'Todos os dias', hours: groups[0].hours }]
  return groups.map(({ days, hours }) => ({
    days: capital(days.length === 1 ? SHORT[days[0]] : days.length === 2 ? `${SHORT[days[0]]} e ${SHORT[days[1]]}` : `${SHORT[days[0]]} a ${SHORT[days.at(-1)]}`),
    hours,
  }))
}
