'use client'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { addDays } from '@genesi/core/date'
import { useDates } from '../../lib/dates'
import { useMessages } from '../../lib/messages'

// Datas em AAAA-MM-DD, sem fuso: as contas usam meio-dia em UTC, como addDays
const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number]
const dayIso = (year: number, month: number, day: number) => new Date(Date.UTC(year, month - 1, day, 12)).toISOString().slice(0, 10)
const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay()
const firstOf = (iso: string) => `${iso.slice(0, 7)}-01`
const addMonths = (iso: string, months: number) => {
  const [year, month, day] = parts(iso)
  const last = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate()
  return dayIso(year, month + months, Math.min(day, last))
}

/**
 * Mês com escolha de um dia. Valores em AAAA-MM-DD, como no servidor; vazio é ''. Em formulário e filtro use
 * DatePicker, que junta este calendário a um campo digitável.
 */
export function Calendar({ value = '', onValueChange, min = '', max = '', initialFocus = false }: {
  value?: string
  onValueChange?: (value: string) => void
  min?: string
  max?: string
  initialFocus?: boolean
}) {
  const m = useMessages()
  const today = useDates().todayIso()
  const clamp = (iso: string) => (min && iso < min ? min : max && iso > max ? max : iso)
  // Dia com o foco do teclado; o mês à vista é o dele
  const [focused, setFocused] = useState(() => clamp(value || today))
  const [moved, setMoved] = useState(initialFocus)
  const grid = useRef<HTMLTableElement>(null)
  useEffect(() => {
    if (value) setFocused(value)
  }, [value])
  useEffect(() => {
    if (moved) grid.current?.querySelector<HTMLElement>(`[data-value="${focused}"]`)?.focus({ preventScroll: true })
  }, [focused, moved])

  const month = firstOf(focused)
  const [year, monthNumber] = parts(month)
  const days = useMemo(() => {
    const start = addDays(month, -weekday(month))
    return Array.from({ length: 42 }, (_, index) => addDays(start, index))
  }, [month])

  // Nomes dos meses e dos dias no idioma dos textos
  const months = useMemo(() => {
    const format = new Intl.DateTimeFormat(m.locale, { month: 'long', timeZone: 'UTC' })
    return Array.from({ length: 12 }, (_, index) => {
      const name = format.format(Date.UTC(2027, index, 1))
      return name[0].toLocaleUpperCase(m.locale) + name.slice(1)
    })
  }, [m.locale])
  const weekDays = useMemo(() => {
    const format = new Intl.DateTimeFormat(m.locale, { weekday: 'short', timeZone: 'UTC' })
    // 3 de janeiro de 2027 é um domingo
    return Array.from({ length: 7 }, (_, index) => format.format(Date.UTC(2027, 0, 3 + index, 12)))
  }, [m.locale])
  const longDate = new Intl.DateTimeFormat(m.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  const [thisYear] = parts(today)
  const first = Math.min(min ? parts(min)[0] : thisYear - 10, year)
  const last = Math.max(max ? parts(max)[0] : thisYear + 5, year)
  const years = Array.from({ length: last - first + 1 }, (_, index) => first + index)

  const disabled = (iso: string) => (!!min && iso < min) || (!!max && iso > max)
  const go = (iso: string) => {
    setFocused(clamp(iso))
    setMoved(true)
  }
  // Dia 1: trocar de mês pelo seletor não depende do dia que estava em foco
  const show = (next: { year?: number; month?: number }) => setFocused(clamp(dayIso(next.year ?? year, next.month ?? monthNumber, 1)))
  const keys: Record<string, (iso: string) => string> = {
    ArrowLeft: (iso) => addDays(iso, -1),
    ArrowRight: (iso) => addDays(iso, 1),
    ArrowUp: (iso) => addDays(iso, -7),
    ArrowDown: (iso) => addDays(iso, 7),
    PageUp: (iso) => addMonths(iso, -1),
    PageDown: (iso) => addMonths(iso, 1),
    Home: (iso) => addDays(iso, -weekday(iso)),
    End: (iso) => addDays(iso, 6 - weekday(iso)),
  }
  const onKeyDown = (event: KeyboardEvent, iso: string) => {
    if (keys[event.key]) {
      event.preventDefault()
      go(keys[event.key](iso))
    } else if ((event.key === 'Enter' || event.key === ' ') && !disabled(iso)) {
      event.preventDefault()
      onValueChange?.(iso)
    }
  }

  const arrow = 'flex h-10 w-10 shrink-0 items-center justify-center text-foreground transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
  const select = 'h-10 cursor-pointer border-0 bg-transparent bg-none py-0 pl-2 pr-6 text-sm font-medium text-foreground hover:bg-layer-hover focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0'
  const title = new Intl.DateTimeFormat(m.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(year, monthNumber - 1, 1))

  return (
    <div role="application" aria-label={`${m.calendar.label}, ${title}`} className="w-[17.5rem]">
      <div className="flex items-center">
        <button type="button" className={arrow} aria-label={m.calendar.previousMonth} disabled={!!min && month <= firstOf(min)} onClick={() => setFocused(clamp(addMonths(focused, -1)))}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="flex flex-1 justify-center">
          <label className="relative flex items-center">
            <span className="sr-only">{m.calendar.month}</span>
            <select value={monthNumber} className={select} onChange={(event) => show({ month: Number(event.target.value) })}>
              {months.map((name, index) => <option key={name} value={index + 1} className="bg-popover">{name}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-1.5 h-3.5 w-3.5" aria-hidden="true" />
          </label>
          <label className="relative flex items-center">
            <span className="sr-only">{m.calendar.year}</span>
            <select value={year} className={select} onChange={(event) => show({ year: Number(event.target.value) })}>
              {years.map((item) => <option key={item} value={item} className="bg-popover">{item}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-1.5 h-3.5 w-3.5" aria-hidden="true" />
          </label>
        </div>
        <button type="button" className={arrow} aria-label={m.calendar.nextMonth} disabled={!!max && month >= firstOf(max)} onClick={() => setFocused(clamp(addMonths(focused, 1)))}>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <table ref={grid} role="grid" aria-label={title} className="w-full border-collapse">
        <thead aria-hidden="true">
          <tr className="flex">{weekDays.map((day) => <th key={day} className="flex h-8 w-10 items-center justify-center text-xs font-normal text-muted-foreground">{day.replace('.', '')}</th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, row) => (
            <tr key={row} className="flex">
              {days.slice(row * 7, row * 7 + 7).map((iso) => {
                const off = disabled(iso)
                const chosen = iso === value
                return (
                  <td key={iso} role="gridcell" aria-selected={chosen || undefined} aria-disabled={off || undefined} className="p-0">
                    <div
                      role="button"
                      tabIndex={iso === focused ? 0 : -1}
                      aria-label={longDate.format(new Date(`${iso}T12:00:00Z`))}
                      aria-disabled={off || undefined}
                      data-value={iso}
                      data-today={iso === today ? '' : undefined}
                      data-selected={chosen ? '' : undefined}
                      data-outside-view={iso.slice(0, 7) !== month.slice(0, 7) ? '' : undefined}
                      data-disabled={off ? '' : undefined}
                      className="relative flex h-10 w-10 cursor-pointer select-none items-center justify-center text-sm tabular-nums text-foreground transition-colors duration-100 hover:bg-layer-hover focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[outside-view]:text-placeholder data-[today]:font-semibold data-[today]:text-link data-[today]:after:absolute data-[today]:after:bottom-1.5 data-[today]:after:h-1 data-[today]:after:w-1 data-[today]:after:bg-current data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:focus-visible:-outline-offset-4 data-[selected]:focus-visible:outline-primary-foreground data-[selected]:data-[today]:text-primary-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-40"
                      onClick={() => {
                        if (off) return
                        setFocused(iso)
                        onValueChange?.(iso)
                      }}
                      onKeyDown={(event) => onKeyDown(event, iso)}
                    >
                      {Number(iso.slice(8))}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
