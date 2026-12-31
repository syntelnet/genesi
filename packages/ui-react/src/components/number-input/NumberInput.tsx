'use client'
import { NumberInput as Ark } from '@ark-ui/react/number-input'
import { Minus, Plus } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

/**
 * Número com botões de menos e mais. Aceita digitar, setas do teclado e PageUp/PageDown. O valor é número ou null
 * (vazio). Formato brasileiro: 1.234,5. Atributos (id, name, aria-*) vão para o campo.
 *
 *   <NumberInput value={order} onValueChange={setOrder} min={0} max={99} />
 *   <NumberInput value={discount} onValueChange={setDiscount} min={0} max={1} step={0.05} format={{ style: 'percent' }} />
 */
export function NumberInput({ value, defaultValue, onValueChange, min, max, step = 1, format, disabled = false, id, name, className, ...aria }: {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  format?: Intl.NumberFormatOptions
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  placeholder?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
}) {
  const m = useMessages()
  const text = (number: number | null | undefined) => (number == null ? '' : String(number))
  const { 'aria-invalid': invalid, ...input } = aria
  const button = 'flex h-10 w-10 shrink-0 items-center justify-center border-l border-border text-foreground transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
  return (
    <Ark.Root
      value={value === undefined ? undefined : text(value)}
      defaultValue={defaultValue === undefined ? undefined : text(defaultValue)}
      onValueChange={(details) => onValueChange?.(Number.isNaN(details.valueAsNumber) ? null : details.valueAsNumber)}
      min={min}
      max={max}
      step={step}
      formatOptions={format}
      disabled={disabled}
      invalid={invalid === true || invalid === 'true'}
      name={name}
      locale="pt-BR"
      ids={id ? { input: id } : undefined}
      className={cn(
        'group/number flex h-10 w-full border-b border-border-strong bg-field has-[[aria-invalid=true]]:outline has-[[aria-invalid=true]]:outline-2 has-[[aria-invalid=true]]:-outline-offset-2 has-[[aria-invalid=true]]:outline-error has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-ring has-[[aria-invalid=true]]:has-[:focus-visible]:outline-4 has-[[aria-invalid=true]]:has-[:focus-visible]:-outline-offset-4 has-[[aria-invalid=true]]:has-[:focus-visible]:outline-ring has-[input:disabled]:opacity-50',
        className,
      )}
    >
      <Ark.Input {...input} className="h-full min-w-0 flex-1 border-0 bg-transparent px-3 text-base sm:text-sm tabular-nums text-foreground placeholder:text-placeholder focus:outline-none focus:ring-0 disabled:cursor-not-allowed" />
      <Ark.DecrementTrigger className={button} aria-label={m.numberInput.decrement}><Minus className="h-4 w-4" aria-hidden="true" /></Ark.DecrementTrigger>
      <Ark.IncrementTrigger className={button} aria-label={m.numberInput.increment}><Plus className="h-4 w-4" aria-hidden="true" /></Ark.IncrementTrigger>
    </Ark.Root>
  )
}
