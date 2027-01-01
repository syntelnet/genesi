// Datas e horas presas ao app. As regras ficam em @syntelnet/core/date
import { getCurrentInstance, inject, unref } from 'vue'
import { TIME_ZONE, createDates } from '@syntelnet/core/date'
import { useMessages } from './messages.js'

export const ZONE = Symbol('genesi-time-zone')

/** O fuso do app (timeZone do plugin genesi); sem ele, o padrão do módulo. Use no setup. @returns {string} */
export const useTimeZone = () => (getCurrentInstance() && unref(inject(ZONE, null))) || TIME_ZONE

/**
 * Datas e horas no idioma e no fuso do app, também no servidor. Use no setup:
 *   const { formatDate, todayIso } = useDates()
 *   formatDate(order.created_at)
 */
export const useDates = () => createDates({ locale: useMessages().locale, timeZone: useTimeZone() })
