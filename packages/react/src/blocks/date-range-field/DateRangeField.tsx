'use client'
import { useId } from 'react'
import { DatePicker } from '../../components/date-picker'
import { useMessages } from '../../lib/messages'
import { useControllable } from '../../lib/controllable'

export type DatePreset = { label: string; from: string; to: string }

/**
 * Período de datas: "de" e "até", cada um limitando o outro. Filtros de lista, relatórios, exportações. Datas em
 * AAAA-MM-DD, no fuso configurado no GenesiProvider (timeZone); o servidor filtra no mesmo fuso.
 *   <DateRangeField from={filters.from} to={filters.to} onFromChange={…} onToChange={…} legend="Cadastro" />
 * presets: atalhos [{ label, from, to }] calculados pela tela (ex.: "Últimos 7 dias", "Este mês").
 */
export function DateRangeField({ from, to, defaultFrom = '', defaultTo = '', onFromChange, onToChange, legend, min = '', max = '', presets = [], error = '', disabled = false }: {
  from?: string
  to?: string
  defaultFrom?: string
  defaultTo?: string
  onFromChange?: (value: string) => void
  onToChange?: (value: string) => void
  legend?: string
  min?: string
  max?: string
  presets?: DatePreset[]
  error?: string
  disabled?: boolean
}) {
  const m = useMessages()
  const title = legend ?? m.dateRange.legend
  const id = useId()
  const [start, setStart] = useControllable(from, defaultFrom, onFromChange)
  const [end, setEnd] = useControllable(to, defaultTo, onToChange)
  const invalid = error ? 'true' : undefined
  const described = error ? `${id}-error` : undefined
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs text-muted-foreground">{title}</legend>
      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0">
          <label htmlFor={`${id}-from`} className="sr-only">{m.dateRange.from(title)}</label>
          <DatePicker id={`${id}-from`} value={start} onValueChange={setStart} min={min} max={end || max} disabled={disabled} aria-invalid={invalid} aria-describedby={described} />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${id}-to`} className="sr-only">{m.dateRange.to(title)}</label>
          <DatePicker id={`${id}-to`} value={end} onValueChange={setEnd} min={start || min} max={max} disabled={disabled} aria-invalid={invalid} aria-describedby={described} />
        </div>
      </div>
      {presets.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={disabled}
              aria-pressed={start === preset.from && end === preset.to}
              className="h-8 text-xs text-link hover:underline aria-pressed:font-semibold aria-pressed:underline disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => {
                setStart(preset.from)
                setEnd(preset.to)
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs text-error">{error}</p>}
    </fieldset>
  )
}
