'use client'
import { cn } from '../../lib/utils'
import { useControllable } from '../../lib/controllable'
import { useMessages } from '../../lib/messages'

export type CountOption<T = string | number> = { value: T; label: string; count?: number | null }

/**
 * Faixa de números que filtram, no alto de uma tela de lista (entre o título e a ListToolbar). Cada número diz
 * quantos itens a lista mostraria escolhendo aquela opção; clicar escolhe. A opção escolhida fica com o fundo da
 * barra de busca, como uma aba ligada à lista.
 *
 * options: [{ value, label, count }]. Os números vêm do servidor, com a mesma regra do filtro.
 * value: o valor escolhido; null quando a lista está com outra combinação (nenhum aceso).
 * unit: o que se conta, dito ao leitor de tela depois do número ("clientes"). No celular, a faixa rola na horizontal.
 */
export function CountFilter<T extends string | number>({ options, label, unit = '', value, defaultValue = null, onValueChange }: {
  options: CountOption<T>[]
  label: string
  unit?: string
  value?: T | null
  defaultValue?: T | null
  onValueChange?: (value: T) => void
}) {
  const number = new Intl.NumberFormat(useMessages().locale)
  const [model, setModel] = useControllable<T | null>(value, defaultValue, onValueChange as (value: T | null) => void)
  return (
    <div role="group" aria-label={label} className="relative flex shrink-0 overflow-x-auto pl-[calc(var(--gutter)-1rem)]">
      {options.map((option) => {
        const on = model === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            className={cn(
              'flex min-w-[8.5rem] shrink-0 flex-col items-start border-t-2 px-4 pb-3 pt-2.5 text-left transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
              on ? 'border-primary bg-layer' : 'border-transparent hover:bg-layer-hover',
            )}
            onClick={() => setModel(option.value)}
          >
            <span className={cn('text-sm', on ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{option.label}</span>
            <span className="font-heading text-2xl font-semibold leading-tight tabular-nums text-foreground">
              {option.count == null ? '–' : number.format(option.count)}{unit && <span className="sr-only">{` ${unit}`}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
