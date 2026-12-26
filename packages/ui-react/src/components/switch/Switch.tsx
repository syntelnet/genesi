'use client'
import type { ReactNode } from 'react'
import { Switch as Ark } from '@ark-ui/react/switch'
import { cn } from '../../lib/utils'

/**
 * Chave: vale na hora, sem botão de salvar. Para opção que vale ao salvar o formulário, Checkbox.
 *   <FormField label="Inscrições abertas" inline>{(field) => <Switch {...field} checked={open} onCheckedChange={save} />}</FormField>
 */
export function Switch({ checked, defaultChecked, onCheckedChange, disabled, required, name, value, id, className, thumb, ...aria }: {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  id?: string
  className?: string
  /** Conteúdo dentro da bolinha, como um ícone */
  thumb?: ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-busy'?: boolean
}) {
  const { 'aria-invalid': invalid, ...rest } = aria
  return (
    <Ark.Root
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(details) => onCheckedChange?.(details.checked)}
      disabled={disabled}
      required={required}
      name={name}
      value={value}
      invalid={invalid === true || invalid === 'true'}
      ids={id ? { hiddenInput: id } : undefined}
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors data-[focus-visible]:outline data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-ring data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input',
        className,
      )}
    >
      <Ark.Control className="flex h-full w-full items-center">
        <Ark.Thumb className="pointer-events-none block h-5 w-5 rounded-full bg-on-color ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-foreground">{thumb}</Ark.Thumb>
      </Ark.Control>
      {/* Sem aria-labelledby, o Ark aponta para um rótulo próprio que não usamos: null tira a referência, e vale o
          <label> em volta ou o do campo */}
      <Ark.HiddenInput {...rest} aria-labelledby={rest['aria-labelledby'] ?? (null as unknown as undefined)} />
    </Ark.Root>
  )
}
