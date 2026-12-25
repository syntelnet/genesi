'use client'
import { Copy, Plus, X } from 'lucide-react'
import { DAYS } from '@syntelnet/core/businessHours'
import { Button } from '../../components/button'
import { Switch } from '../../components/switch'
import { TimeInput } from '../../components/time-input'
import { useControllable } from '../../lib/controllable'

export type HoursEntry = { day: string; open: boolean; opens: string; closes: string }
type Period = { opens: string; closes: string }

const MAX_PERIODS = 3
const linkButton = 'inline-flex h-8 items-center gap-1.5 text-sm text-link hover:underline disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring'

/**
 * Horário de funcionamento, dia a dia, com até três intervalos por dia (ex.: 08:00 às 12:00 e 14:00 às 18:00). O
 * valor segue o que o servidor grava: [{ day: 'monday', open: true, opens: 'HH:MM', closes: 'HH:MM' }], um item por
 * intervalo; dia fechado não entra na lista. errors: os erros do formulário; as chaves "hours.N.opens" aparecem no
 * intervalo certo (errorKey muda "hours").
 */
export function BusinessHoursField({ value, defaultValue = [], onValueChange, errors = {}, errorKey = 'hours', disabled = false }: {
  value?: HoursEntry[]
  defaultValue?: HoursEntry[]
  onValueChange?: (value: HoursEntry[]) => void
  errors?: Record<string, string | undefined>
  errorKey?: string
  disabled?: boolean
}) {
  const [entries, setEntries] = useControllable(value, defaultValue, onValueChange)
  const byDay = Object.fromEntries(DAYS.map(([day]) => [day, entries.filter((entry) => entry.day === day && entry.open !== false)])) as Record<string, HoursEntry[]>
  // Posição de cada intervalo na lista enviada, para achar o erro dele
  const errorOf = (entry: HoursEntry) => {
    const i = entries.indexOf(entry)
    return errors[`${errorKey}.${i}.opens`] || errors[`${errorKey}.${i}.closes`] || ''
  }
  const current = () => Object.fromEntries(DAYS.map(([day]) => [day, byDay[day].map(({ opens, closes }) => ({ opens, closes }))])) as Record<string, Period[]>
  const save = (days: Record<string, Period[]>) => setEntries(DAYS.flatMap(([day]) => (days[day] ?? []).map(({ opens, closes }) => ({ day, open: true, opens, closes }))))
  const edit = (change: (days: Record<string, Period[]>) => void) => {
    const days = current()
    change(days)
    save(days)
  }

  return (
    <div>
      <ul className="border-t border-border">
        {DAYS.map(([day, name]) => {
          const periods = byDay[day]
          return (
            <li key={day} className="grid gap-3 border-b border-border py-3 sm:grid-cols-[9rem_7rem_minmax(0,1fr)] sm:items-start">
              <span id={`${day}-name`} className="pt-0 text-sm text-foreground sm:pt-2.5">{name}</span>
              {/* A chave do Ark já é um <label>: o texto ao lado a nomeia pelo htmlFor, sem um rótulo dentro do outro */}
              <div className="flex h-10 items-center gap-3 text-sm text-muted-foreground">
                <Switch id={`${day}-open`} checked={periods.length > 0} disabled={disabled} aria-describedby={`${day}-name`} onCheckedChange={(on) => edit((days) => { days[day] = on ? [{ opens: '08:00', closes: '18:00' }] : [] })} />
                <label htmlFor={`${day}-open`}>{periods.length ? 'Aberto' : 'Fechado'}</label>
              </div>
              {periods.length > 0 && (
                <div className="grid gap-2">
                  {periods.map((period, index) => {
                    const error = errorOf(period)
                    const which = periods.length > 1 ? `, intervalo ${index + 1}` : ''
                    return (
                      <div key={index}>
                        <div className="flex flex-wrap items-start gap-2">
                          <TimeInput value={period.opens} disabled={disabled} aria-label={`${name}, abre às${which}`} aria-invalid={error ? 'true' : undefined} onValueChange={(time) => edit((days) => { days[day][index].opens = time })} />
                          <span className="pt-2.5 text-sm text-muted-foreground">às</span>
                          <TimeInput value={period.closes} min={period.opens} disabled={disabled} aria-label={`${name}, fecha às${which}`} aria-invalid={error ? 'true' : undefined} onValueChange={(time) => edit((days) => { days[day][index].closes = time })} />
                          {periods.length > 1 && (
                            <Button type="button" variant="ghost" iconOnly disabled={disabled} aria-label={`Remover intervalo ${index + 1} de ${name}`} onClick={() => edit((days) => { days[day].splice(index, 1) })}>
                              <X />
                            </Button>
                          )}
                        </div>
                        {error && <p className="mt-1 text-xs text-error">{error}</p>}
                      </div>
                    )
                  })}
                  <div className="flex flex-wrap gap-x-4">
                    {periods.length < MAX_PERIODS && (
                      <button type="button" disabled={disabled} className={linkButton} onClick={() => edit((days) => { days[day].push({ opens: days[day].at(-1)?.closes ?? '08:00', closes: '' }) })}>
                        <Plus className="h-4 w-4" aria-hidden="true" /> Adicionar intervalo<span className="sr-only">{` em ${name}`}</span>
                      </button>
                    )}
                    {day === 'monday' && (
                      <button type="button" disabled={disabled} className={linkButton} onClick={() => edit((days) => { for (const other of ['tuesday', 'wednesday', 'thursday', 'friday']) days[other] = days.monday.map((p) => ({ ...p })) })}>
                        <Copy className="h-4 w-4" aria-hidden="true" /> Usar o mesmo horário até sexta
                      </button>
                    )}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
