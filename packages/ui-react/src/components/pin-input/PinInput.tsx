'use client'
import { PinInput as Ark } from '@ark-ui/react/pin-input'
import { useMessage } from '../../lib/messages'
import { useControllable } from '../../lib/controllable'

/**
 * Código de verificação (autenticação em dois fatores, confirmação por e-mail). Colar o código inteiro preenche
 * todas as casas; o celular oferece o código recebido por SMS. value é o texto do código; onComplete avisa quando
 * todas as casas estão preenchidas.
 */
export function PinInput({ value, defaultValue = '', onValueChange, onComplete, length = 6, label, disabled = false, invalid = false }: {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onComplete?: (value: string) => void
  length?: number
  label?: string
  disabled?: boolean
  invalid?: boolean
}) {
  const fallback = useMessage('pinInput.label')
  const name = label ?? fallback
  const [model, setModel] = useControllable(value, defaultValue, onValueChange)
  return (
    <Ark.Root
      value={Array.from({ length }, (_, index) => model[index] ?? '')}
      onValueChange={(details) => setModel(details.valueAsString)}
      onValueComplete={(details) => onComplete?.(details.valueAsString)}
      count={length}
      otp
      placeholder=""
      type="numeric"
      disabled={disabled}
      invalid={invalid}
      translations={{ inputLabel: (index, total) => `${name}, número ${index + 1} de ${total}` }}
    >
      <Ark.Control role="group" aria-label={name} className="flex gap-2">
        {Array.from({ length }, (_, index) => (
          <Ark.Input
            key={index}
            index={index}
            className="h-12 w-10 border-0 border-b border-border-strong bg-field text-center font-heading text-2xl tabular-nums text-foreground focus:border-border-strong focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0 aria-[invalid=true]:outline aria-[invalid=true]:outline-2 aria-[invalid=true]:-outline-offset-2 aria-[invalid=true]:outline-error aria-[invalid=true]:focus:outline-4 aria-[invalid=true]:focus:-outline-offset-4 aria-[invalid=true]:focus:outline-ring disabled:opacity-50"
          />
        ))}
      </Ark.Control>
      <Ark.HiddenInput />
    </Ark.Root>
  )
}
