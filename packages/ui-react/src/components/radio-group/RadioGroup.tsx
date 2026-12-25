'use client'
import { useId, type ReactNode } from 'react'
import { RadioGroup as Ark } from '@ark-ui/react/radio-group'
import { cn } from '../../lib/utils'

/**
 * Escolha de uma opção entre poucas (até umas seis), todas à vista. Mais que isso, ou opções longas: Select ou
 * Combobox.
 *
 *   <FieldGroup legend="Tipo de conta">
 *     {(field) => (
 *       <RadioGroup {...field} value={type} onValueChange={setType}>
 *         <RadioGroupItem value="team" label="Equipe" description="Até 20 pessoas" />
 *       </RadioGroup>
 *     )}
 *   </FieldGroup>
 *
 * As setas mudam a escolha; Tab sai do grupo.
 */
export function RadioGroup({ value, defaultValue, onValueChange, disabled, required, name, orientation = 'vertical', className, children, ...aria }: {
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  required?: boolean
  name?: string
  orientation?: 'vertical' | 'horizontal'
  className?: string
  children?: ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
}) {
  const invalid = aria['aria-invalid'] === true || aria['aria-invalid'] === 'true'
  return (
    <Ark.Root
      {...aria}
      value={value === undefined ? undefined : value || null}
      defaultValue={defaultValue}
      onValueChange={(details) => onValueChange?.(details.value ?? '')}
      disabled={disabled}
      required={required}
      name={name}
      invalid={invalid}
      orientation={orientation}
      className={cn('flex', orientation === 'horizontal' ? 'flex-wrap gap-x-6 gap-y-3' : 'flex-col gap-3', className)}
    >
      {children}
    </Ark.Root>
  )
}

export function RadioGroupItem({ value, label, description = '', disabled = false, children }: { value: string; label: string; description?: string; disabled?: boolean; children?: ReactNode }) {
  const id = useId()
  return (
    <Ark.Item value={value} disabled={disabled} className="flex cursor-pointer items-start gap-3 text-sm leading-5 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50">
      <Ark.ItemControl className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-foreground bg-transparent data-[focus-visible]:outline data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-ring data-[invalid]:border-error [&[data-state=checked]>span]:block">
        <span className="hidden h-2 w-2 rounded-full bg-foreground" />
      </Ark.ItemControl>
      <span className="min-w-0">
        <Ark.ItemText className="text-foreground">{children ?? label}</Ark.ItemText>
        {description && <span id={`${id}-description`} className="mt-0.5 block text-xs text-muted-foreground">{description}</span>}
      </span>
      <Ark.ItemHiddenInput aria-describedby={description ? `${id}-description` : undefined} />
    </Ark.Item>
  )
}
