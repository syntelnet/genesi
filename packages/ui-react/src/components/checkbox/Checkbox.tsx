'use client'
import { useEffect, useImperativeHandle, useRef, type FocusEventHandler, type ReactNode, type Ref } from 'react'
import { Checkbox as Ark } from '@ark-ui/react/checkbox'
import { Check, Minus } from 'lucide-react'
import { structure } from '@syntelnet/recipes/experimental'
import { useRecipes } from '../../experimental/identity'
import { cn } from '../../lib/utils'

export type CheckedState = boolean | 'indeterminate'

/**
 * Caixa de seleção: opção que vale ao salvar o formulário. Para o que vale na hora, Switch. Com FormField, o
 * rótulo fica ao lado (inline) e o id liga os dois:
 *   <FormField label="Receber avisos" inline>{(field) => <Checkbox {...field} checked={on} onCheckedChange={setOn} />}</FormField>
 * checked="indeterminate" (parte dos itens marcada) mostra um traço; um clique marca tudo. ref é o do campo, que recebe o foco.
 */
export function Checkbox({ checked, defaultChecked, onCheckedChange, disabled, required, name, value, id, className, children, ref, ...aria }: {
  checked?: CheckedState
  defaultChecked?: CheckedState
  onCheckedChange?: (checked: CheckedState) => void
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  id?: string
  className?: string
  /** Ícone no lugar do ✓ e do traço */
  children?: ReactNode
  ref?: Ref<HTMLInputElement>
  onFocus?: FocusEventHandler<HTMLInputElement>
  onBlur?: FocusEventHandler<HTMLInputElement>
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
}) {
  const { 'aria-invalid': invalid, ...rest } = aria
  const recipes = useRecipes('checkbox')
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  // O Ark só avisa o campo quando o estado muda: já parcial ao abrir, o leitor de tela ouviria "não marcada"
  const mixed = (checked ?? defaultChecked) === 'indeterminate'
  useEffect(() => { if (mixed) input.current!.indeterminate = true }, [mixed])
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
      className={cn(structure.checkbox.root, 'inline-flex', recipes.root(), className)}
    >
      <Ark.Context>
        {({ indeterminate }) => (
          <Ark.Control className="h-full w-full">
            <Ark.Indicator indeterminate={indeterminate || undefined} className={cn(structure.checkbox.indicator, '[&[hidden]]:hidden')}>
              {children ?? (indeterminate ? <Minus className={recipes.icon()} /> : <Check className={recipes.icon()} />)}
            </Ark.Indicator>
          </Ark.Control>
        )}
      </Ark.Context>
      {/* Sem aria-labelledby, o Ark aponta para um rótulo próprio que não usamos: null tira a referência */}
      <Ark.HiddenInput ref={input} {...rest} aria-labelledby={rest['aria-labelledby'] ?? (null as unknown as undefined)} />
    </Ark.Root>
  )
}
