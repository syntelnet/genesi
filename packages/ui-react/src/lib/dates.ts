'use client'
import { createContext, useContext, useMemo } from 'react'
import { TIME_ZONE, createDates } from '@syntelnet/core/date'
import { useMessages } from './messages'

export const TimeZoneContext = createContext<string | null>(null)

/** O fuso do app (timeZone do GenesiProvider); sem ele, o padrão do módulo */
export const useTimeZone = (): string => useContext(TimeZoneContext) ?? TIME_ZONE

/**
 * Datas e horas no idioma e no fuso do app, presas à árvore, também no servidor:
 *   const { formatDate, todayIso } = useDates()
 *   formatDate(order.created_at)
 */
export function useDates() {
  const { locale } = useMessages()
  const timeZone = useTimeZone()
  return useMemo(() => createDates({ locale, timeZone }), [locale, timeZone])
}
