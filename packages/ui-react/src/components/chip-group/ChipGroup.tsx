'use client'
import type { HTMLAttributes } from 'react'
import { Check } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useControllable } from '../../lib/controllable'

export type ChipOption<T = string | number> = { value: T; label: string }

/**
 * Várias opções curtas à vista, em chips que quebram linha: assuntos, etiquetas. Ocupa menos altura que uma coluna
 * de caixas de seleção, sobretudo no celular.
 *
 *   <FieldGroup legend="Assuntos de interesse" error={errors.topics}>
 *     {(field) => <ChipGroup {...field} value={topics} onValueChange={setTopics} options={categories} />}
 *   </FieldGroup>
 *
 * value é a lista dos valores escolhidos, na ordem em que foram marcados (o primeiro pode valer como principal).
 * Cada chip é uma caixa de seleção de verdade: Tab passa por eles e Espaço marca. grid: colunas iguais (2 no
 * celular, 3 a partir de 640 px), para listas maiores. Sem ele, os chips quebram linha no tamanho do texto.
 */
export function ChipGroup<T extends string | number>({ options, value, defaultValue = [], onValueChange, disabled = false, grid = false, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> & {
  options: ChipOption<T>[]
  value?: T[]
  defaultValue?: T[]
  onValueChange?: (value: T[]) => void
  disabled?: boolean
  grid?: boolean
}) {
  const [selected, setSelected] = useControllable(value, defaultValue, onValueChange)
  const toggle = (item: T) => setSelected(selected.includes(item) ? selected.filter((other) => other !== item) : [...selected, item])
  return (
    <div role="group" className={cn(grid ? 'grid grid-cols-2 gap-2 sm:grid-cols-3' : 'flex flex-wrap gap-2', className)} {...rest}>
      {options.map((option) => {
        const on = selected.includes(option.value)
        return (
          <label
            key={String(option.value)}
            className={cn(
              'relative flex min-h-11 select-none items-center gap-1.5 border px-3.5 py-2 text-sm leading-tight transition-colors duration-100 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring',
              on ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong bg-field text-foreground',
              disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
              !disabled && !on && 'hover:bg-layer-hover',
            )}
          >
            <input type="checkbox" className="sr-only" value={String(option.value)} checked={on} disabled={disabled} onChange={() => toggle(option.value)} />
            {on && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {option.label}
          </label>
        )
      })}
    </div>
  )
}
