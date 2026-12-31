'use client'
import { useId, type HTMLAttributes } from 'react'
import { Check } from 'lucide-react'
import { useControllable } from '../../lib/controllable'

export type SwatchOption = { value: string; label: string; hex: string }

/**
 * Escolha de uma cor numa paleta fixa, por nome: a cor da categoria. Para uma cor livre em #RRGGBB (destaque,
 * marca), use ColorPicker.
 *
 *   <FieldGroup legend="Cor" error={errors.color}>
 *     {(field) => <SwatchPicker {...field} value={color} onValueChange={setColor} options={PALETTE} />}
 *   </FieldGroup>
 *
 * É um grupo de opções de verdade: Tab entra no grupo, as setas trocam a cor, e o leitor de tela ouve o nome de
 * cada uma. O nome da escolhida aparece ao lado.
 */
export function SwatchPicker({ options, value, defaultValue = '', onValueChange, disabled = false, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> & {
  options: SwatchOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
}) {
  const name = useId()
  const [model, setModel] = useControllable(value, defaultValue, onValueChange)
  const chosen = options.find((option) => option.value === model)
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div {...rest} role="radiogroup" className="flex flex-wrap gap-1">
        {options.map((option) => (
          <label key={option.value} title={option.label} className="cursor-pointer has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
            <input type="radio" name={name} value={option.value} checked={model === option.value} disabled={disabled} className="peer sr-only" onChange={() => setModel(option.value)} />
            <span
              className="flex h-8 w-8 items-center justify-center outline-offset-2 transition-shadow duration-100 peer-checked:ring-2 peer-checked:ring-foreground peer-checked:ring-offset-2 peer-checked:ring-offset-background peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-checked:peer-focus-visible:outline-offset-4"
              style={{ backgroundColor: option.hex }}
            >
              {option.value === model && <Check className="h-4 w-4 animate-pop text-on-color" aria-hidden="true" />}
            </span>
            <span className="sr-only">{option.label}</span>
          </label>
        ))}
      </div>
      {chosen && <span className="text-sm text-muted-foreground" aria-hidden="true">{chosen.label}</span>}
    </div>
  )
}
