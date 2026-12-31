'use client'
import { useId, type FocusEventHandler, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { RadioGroup as Ark } from '@ark-ui/react/radio-group'
import { structure } from '@syntelnet/recipes/experimental'
import { useRecipes } from '../../experimental/identity'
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
  ref?: Ref<HTMLDivElement>
  onBlur?: FocusEventHandler<HTMLDivElement>
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
}) {
  const invalid = aria['aria-invalid'] === true || aria['aria-invalid'] === 'true'
  const recipes = useRecipes('radioGroup')
  return (
    <Ark.Root
      {...aria}
      // Sem aria-labelledby, o Ark aponta para um rótulo próprio que não usamos: null tira a referência
      aria-labelledby={aria['aria-labelledby'] ?? (null as unknown as undefined)}
      value={value === undefined ? undefined : value || null}
      defaultValue={defaultValue}
      onValueChange={(details) => onValueChange?.(details.value ?? '')}
      disabled={disabled}
      required={required}
      name={name}
      invalid={invalid}
      orientation={orientation}
      className={cn(recipes.root({ orientation }), className)}
    >
      {children}
    </Ark.Root>
  )
}

/** Uma opção. className e os outros atributos vão para o rótulo, que envolve a opção inteira e mostra o estado em data-state */
export function RadioGroupItem({ value, label, description = '', disabled = false, className, children, ...rest }: Omit<HTMLAttributes<HTMLLabelElement>, 'onChange'> & { value: string; label: string; description?: string; disabled?: boolean }) {
  const id = useId()
  const recipes = useRecipes('radioGroup')
  return (
    <Ark.Item {...rest} value={value} disabled={disabled} className={cn(recipes.item(), className)}>
      <Ark.ItemControl className={cn(structure.radioGroup.control, recipes.control())}>
        <Ark.ItemContext>{({ checked }) => checked && <span className={recipes.indicator()} />}</Ark.ItemContext>
      </Ark.ItemControl>
      <span className={structure.radioGroup.text}>
        <Ark.ItemText className={recipes.label()}>{children ?? label}</Ark.ItemText>
        {description && <span id={`${id}-description`} className={recipes.description()}>{description}</span>}
      </span>
      <Ark.ItemHiddenInput aria-describedby={description ? `${id}-description` : undefined} />
    </Ark.Item>
  )
}
