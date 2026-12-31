'use client'
import type { FocusEventHandler, ReactNode, Ref } from 'react'
import { Switch as Ark } from '@ark-ui/react/switch'
import { structure } from '@syntelnet/recipes/experimental'
import { useRecipes } from '../../experimental/identity'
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
  ref?: Ref<HTMLInputElement>
  onFocus?: FocusEventHandler<HTMLInputElement>
  onBlur?: FocusEventHandler<HTMLInputElement>
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-busy'?: boolean
}) {
  const { 'aria-invalid': invalid, ...rest } = aria
  const recipes = useRecipes('switch')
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
      className={cn(structure.switch.root, recipes.root(), className)}
    >
      <Ark.Control className="flex h-full w-full items-center">
        <Ark.Thumb className={cn(structure.switch.thumb, recipes.thumb())}>{thumb}</Ark.Thumb>
      </Ark.Control>
      {/* O Ark usa uma caixa de seleção: com role, o leitor de tela diz que é uma chave.
          Sem aria-labelledby, o Ark aponta para um rótulo próprio que não usamos: null tira a referência, e vale o
          <label> em volta ou o do campo */}
      <Ark.HiddenInput role="switch" {...rest} aria-labelledby={rest['aria-labelledby'] ?? (null as unknown as undefined)} />
    </Ark.Root>
  )
}
