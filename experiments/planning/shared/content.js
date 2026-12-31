// O conteúdo do exemplo, a conta e a escrita, num lugar só. Gráfico, tabela, cena, folha e leitor de tela recebem os textos prontos
// de describe(): nenhum deles calcula nem formata. Tudo fictício e com datas fixas, para dar sempre o mesmo resultado.

/**
 * @typedef {{ item: string, reason?: string, action: string }} Texts
 * @typedef {{ id: string, due: string, forecast: string | null, by?: string }} Entry datas em AAAA-MM-DD
 * @typedef {{ at: string, timeZone: string, unit: 'day', tolerance: number, changed: string, entries: Entry[] }} Plan
 * @typedef {'none' | 'attention' | 'critical' | 'unknown'} RiskLevel
 * @typedef {{ id: string, item: string, due: string, forecast: string, value: number | null, deviation: string, risk: { level: RiskLevel, label: string }, reason: string, action: string, by: string, dates: { due: number, forecast: number | null, by: number } }} Line
 */

/** @type {Plan} */
export const PLAN = {
  // O instante da medição leva hora e fuso; prazo é só o dia, sem fuso
  at: '2027-03-05T17:30:00Z', timeZone: 'America/Sao_Paulo', unit: 'day', tolerance: 3, changed: 'manual',
  entries: [
    { id: 'roteiro', due: '2027-03-08', forecast: '2027-03-08' },
    { id: 'manual', due: '2027-03-12', forecast: '2027-03-19', by: '2027-03-10' },
    { id: 'treino', due: '2027-03-15', forecast: '2027-03-12' },
    { id: 'estoque', due: '2027-03-22', forecast: null, by: '2027-03-09' },
    { id: 'abertura', due: '2027-03-27', forecast: '2027-03-29' },
  ],
}

export const LOCALES = {
  'pt-BR': {
    title: 'Conferência de prazos', measured: (at) => `Medido em ${at}`, change: 'O que mudou', table: 'Todos os itens', explanation: 'Por que mudou',
    item: 'Item', due: 'Prazo original', forecast: 'Nova previsão', deviation: 'Desvio', risk: 'Situação', action: 'Ação sugerida', by: (day) => `até ${day}`, checked: 'Conferido',
    check: (item) => `${item}: conferido`, noForecast: 'Sem previsão', none: 'Nenhum item tem previsão. Não há desvio a mostrar.', chart: 'Desvio por item',
    note: 'Desvio em dias corridos: nova previsão menos prazo original. O sinal de menos é adiantamento.',
    frames: 'Ver quadro a quadro', player: 'Ver a animação', video: (item) => `Por que mudou o prazo: ${item}`,
    risks: { none: 'No prazo', attention: 'Atenção', critical: 'Crítico', unknown: 'Sem previsão' },
    chapters: ['Prazo original', 'O que houve', 'Nova previsão', 'O que fazer'],
    story: {
      due: (line) => `${line.item}: o prazo original era ${line.due}.`,
      reason: (line) => line.reason || 'Nada mudou desde o planejado.',
      forecast: (line) => (line.value === null ? 'Ainda não há nova previsão.' : `A nova previsão é ${line.forecast}. Desvio: ${line.deviation}.`),
      action: (line) => `Ação sugerida: ${line.action}${line.by ? `, ${line.by}` : ''}.`,
    },
    entries: {
      roteiro: { item: 'Roteiro de testes', action: 'manter o combinado' },
      manual: { item: 'Manual de montagem', reason: 'O papel chegou depois do combinado, e a impressão começou mais tarde.', action: 'revisar o texto enquanto a impressão não termina' },
      treino: { item: 'Treinamento da equipe de atendimento, com simulação das dúvidas mais frequentes e registro de cada resposta', action: 'usar a folga para repetir a simulação' },
      estoque: { item: 'Contagem do estoque', action: 'pedir uma data a quem faz a contagem' },
      abertura: { item: 'Abertura ao público', action: 'avisar quem já reservou a data' },
    },
  },
  'en-US': {
    title: 'Schedule check', measured: (at) => `Measured on ${at}`, change: 'What changed', table: 'All items', explanation: 'Why it changed',
    item: 'Item', due: 'Original due date', forecast: 'New forecast', deviation: 'Deviation', risk: 'Status', action: 'Suggested action', by: (day) => `by ${day}`, checked: 'Checked',
    check: (item) => `${item}: checked`, noForecast: 'No forecast', none: 'No item has a forecast. There is no deviation to show.', chart: 'Deviation per item',
    note: 'Deviation in calendar days: new forecast minus original due date. A minus sign means early.',
    frames: 'See still frames', player: 'See the animation', video: (item) => `Why the date changed: ${item}`,
    risks: { none: 'On time', attention: 'Attention', critical: 'Critical', unknown: 'No forecast' },
    chapters: ['Original date', 'What happened', 'New forecast', 'What to do'],
    story: {
      due: (line) => `${line.item}: the original due date was ${line.due}.`,
      reason: (line) => line.reason || 'Nothing changed since the plan.',
      forecast: (line) => (line.value === null ? 'There is no new forecast yet.' : `The new forecast is ${line.forecast}. Deviation: ${line.deviation}.`),
      action: (line) => `Suggested action: ${line.action}${line.by ? `, ${line.by}` : ''}.`,
    },
    entries: {
      roteiro: { item: 'Test script', action: 'keep the plan' },
      manual: { item: 'Assembly manual', reason: 'The paper arrived later than agreed, and printing started late.', action: 'review the text while printing is under way' },
      treino: { item: 'Support team training, with a rehearsal of the most frequent questions and a record of each answer', action: 'use the slack to rehearse again' },
      estoque: { item: 'Stock count', action: 'ask whoever counts the stock for a date' },
      abertura: { item: 'Opening day', action: 'tell everyone who booked the date' },
    },
  },
}

const DAY = 86400000
/** O dia em milissegundos, contado em UTC: mudança de horário de verão não tira nem põe um dia */
export function dayOf(/** @type {string} */ iso) {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? Date.parse(`${iso}T00:00:00Z`) : NaN
  // 30/02 não pode virar 02/03
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== iso) throw new RangeError(`Data inválida: "${iso}". Use AAAA-MM-DD`)
  return time
}
/** Nova previsão menos prazo original, em dias corridos; null sem previsão */
export const deviationOf = (/** @type {Entry} */ { due, forecast }) => (forecast === null ? null : (dayOf(forecast) - dayOf(due)) / DAY)
/** A situação vem do desvio e da tolerância, nunca de uma cor. @returns {RiskLevel} */
export const riskOf = (/** @type {number | null} */ value, /** @type {number} */ tolerance) => (value === null ? 'unknown' : value <= 0 ? 'none' : value <= tolerance ? 'attention' : 'critical')

/** Erros de um plano, antes de ele virar gráfico ou papel */
export function validatePlan(/** @type {Plan} */ plan) {
  const errors = []
  const attempt = (/** @type {string} */ where, /** @type {() => unknown} */ read) => { try { read() } catch (error) { errors.push(`${where}: ${/** @type {Error} */ (error).message}`) } }
  if (!/(Z|[+-]\d{2}:\d{2})$/.test(plan.at) || Number.isNaN(Date.parse(plan.at))) errors.push(`at: "${plan.at}" precisa de hora e fuso`)
  if (plan.unit !== 'day') errors.push(`unit: "${plan.unit}" não é conhecida. Use "day"`)
  for (const entry of plan.entries) {
    attempt(`${entry.id}.due`, () => dayOf(entry.due))
    if (entry.forecast !== null) attempt(`${entry.id}.forecast`, () => dayOf(entry.forecast))
    if (entry.by) attempt(`${entry.id}.by`, () => dayOf(entry.by))
  }
  if (!plan.entries.some(({ id }) => id === plan.changed)) errors.push(`changed: "${plan.changed}" não está em entries`)
  return errors
}

/** O plano escrito num idioma: tudo o que qualquer saída mostra */
export function describe(/** @type {Plan} */ plan, /** @type {keyof typeof LOCALES} */ locale = 'pt-BR') {
  const errors = validatePlan(plan)
  if (errors.length) throw new Error(`Plano inválido:\n${errors.join('\n')}`)
  const words = LOCALES[locale]
  const date = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
  const instant = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: plan.timeZone })
  // O Intl conhece o plural e a unidade de cada idioma: 1 dia, 7 dias, 7 days. O sinal é o de menos (−), e não o hífen
  const amount = new Intl.NumberFormat(locale, { style: 'unit', unit: plan.unit, unitDisplay: 'long', signDisplay: 'exceptZero' })
  const day = (/** @type {string} */ iso) => date.format(dayOf(iso))
  const format = (/** @type {number | null} */ value) => (value === null ? words.noForecast : amount.format(value).replace('-', '−'))
  /** @type {Line[]} */
  const lines = plan.entries.map((entry) => {
    const value = deviationOf(entry)
    const level = riskOf(value, plan.tolerance)
    // Linha repetida ("roteiro-2") usa os textos da original
    const { item, reason = '', action } = /** @type {Record<string, Texts>} */ (words.entries)[entry.id.replace(/-\d+$/, '')]
    return {
      id: entry.id, item, reason, action, value, due: day(entry.due), forecast: entry.forecast === null ? words.noForecast : day(entry.forecast), deviation: format(value),
      by: entry.by ? words.by(day(entry.by)) : '', risk: { level, label: words.risks[level] }, dates: { due: dayOf(entry.due), forecast: entry.forecast === null ? null : dayOf(entry.forecast), by: entry.by ? dayOf(entry.by) : 0 },
    }
  })
  const changed = lines[plan.entries.findIndex(({ id }) => id === plan.changed)]
  const { due, reason, forecast, action } = words.story
  return {
    locale, words, format, lines, changed, title: words.title, measured: words.measured(instant.format(new Date(plan.at))),
    chart: { categories: lines.map((line) => line.item), series: [{ name: words.deviation, data: lines.map((line) => line.value) }], summary: `${words.chart}. ${lines.map((line) => `${line.item}: ${line.deviation}`).join('; ')}.` },
    story: [due, reason, forecast, action].map((write) => write(changed)),
  }
}

/** O plano com outra previsão num item; vazio ou null: sem previsão. É o único lugar que muda: as saídas se refazem a partir daqui */
export const withForecast = (/** @type {Plan} */ plan, /** @type {string} */ id, /** @type {string | null} */ forecast) => ({ ...plan, entries: plan.entries.map((entry) => (entry.id === id ? { ...entry, forecast: forecast || null } : entry)) })

const every = (/** @type {(entry: Entry) => Partial<Entry>} */ change) => ({ ...PLAN, entries: PLAN.entries.map((entry) => ({ ...entry, ...change(entry) })) })
/** Os casos que costumam quebrar uma tela. "longa" enche mais de uma folha */
export const CASES = {
  exemplo: PLAN,
  'no-prazo': every(({ due }) => ({ forecast: due })),
  'sem-previsao': every(() => ({ forecast: null })),
  'titulo-longo': { ...PLAN, changed: 'treino' },
  longa: { ...PLAN, entries: Array.from({ length: 40 }, (_, index) => { const entry = PLAN.entries[index % PLAN.entries.length]; return index < PLAN.entries.length ? entry : { ...entry, id: `${entry.id}-${index}` } }) },
}

/** Várias séries juntas: cinco, uma por cor da identidade, com semanas sem medição. Para ver o que as distingue sem a cor */
export const WEEKS = {
  title: 'Itens conferidos por semana', unit: 'itens', categories: ['01/02', '08/02', '15/02', '22/02', '01/03', '08/03'],
  series: [
    { name: 'Recepção', data: [12, 15, 14, 18, 21, 24] },
    { name: 'Montagem', data: [9, 7, 11, 10, 13, 12] },
    { name: 'Transporte', data: [4, 6, null, null, 8, 9] },
    { name: 'Alimentação', data: [0, 2, 3, 3, 5, 4] },
    { name: 'Limpeza', data: [16, 13, 12, 8, 6, 3] },
  ],
}
