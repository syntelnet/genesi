'use client'
import type { ReactNode } from 'react'
import { Checkbox as Ark } from '@ark-ui/react/checkbox'
import { Check } from 'lucide-react'
import { cn } from '../../lib/utils'

export type CheckedState = boolean | 'indeterminate'

/**
 * Caixa de seleção: opção que vale ao salvar o formulário. Para o que vale na hora, Switch. Com FormField, o
 * rótulo fica ao lado (inline) e o id liga os dois:
 *   <FormField label="Receber avisos" inline>{(field) => <Checkbox {...field} checked={on} onCheckedChange={setOn} />}</FormField>
 */
export function Checkbox({ checked, defaultChecked, onCheckedChange, disabled, required, name, value, id, className, children, ...aria }: {
  checked?: CheckedState
  defaultChecked?: CheckedState
  onCheckedChange?: (checked: CheckedState) => void
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  id?: string
  className?: string
  /** Ícone no lugar do ✓ */
  children?: ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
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
        'peer inline-flex h-4 w-4 shrink-0 border border-foreground data-[focus-visible]:outline data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-ring data-[invalid]:border-error data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground',
        className,
      )}
    >
      <Ark.Control className="h-full w-full text-current">
        <Ark.Indicator indeterminate={checked === 'indeterminate' || undefined} className="flex h-full w-full items-center justify-center [&[hidden]]:hidden">{children ?? <Check className="h-4 w-4" />}</Ark.Indicator>
      </Ark.Control>
      <Ark.HiddenInput {...rest} />
    </Ark.Root>
  )
}
