'use client'
import { useId, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { structure } from '@genesi/recipes'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useRecipes } from '../../scope/scope'

export type GroupFieldProps = { 'aria-invalid'?: 'true'; 'aria-describedby'?: string }

/**
 * Grupo de opções com um título só: escolha única (RadioGroup), várias caixas de seleção, os dias do horário de
 * funcionamento. É o FormField de quem tem mais de um controle. children recebe field (aria-invalid,
 * aria-describedby) para o grupo de controles:
 *   <FieldGroup legend="Tipo de conta" error={errors.accountType}>
 *     {(field) => <RadioGroup {...field} value={type} onValueChange={setType}>…</RadioGroup>}
 *   </FieldGroup>
 * A forma do título, da ajuda e do erro é a do FormField: vem da mesma receita, field.
 */
export function FieldGroup({ legend, description = '', error = '', optional = false, className, children }: {
  legend: string
  description?: string
  error?: string
  optional?: boolean
  className?: string
  children?: ReactNode | ((field: GroupFieldProps) => ReactNode)
}) {
  const m = useMessages()
  const recipes = useRecipes('field')
  const id = useId()
  const field: GroupFieldProps = {
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error || description ? `${id}-help` : undefined,
  }
  return (
    <fieldset className={cn(structure.field.box, className)}>
      {/* O gap não alcança uma legenda: a distância até as opções é dela, e a receita pode trocar */}
      <legend className={cn('mb-3', recipes.label())}>
        {legend}{optional && <span className={recipes.optional()}>{' ' + m.common.optional}</span>}
      </legend>
      {typeof children === 'function' ? children(field) : children}
      {error || description ? (
        <p id={`${id}-help`} className={error ? recipes.error() : recipes.description()}>
          {error && <CircleAlert className={recipes.icon()} aria-hidden="true" />}
          {error || description}
        </p>
      ) : null}
    </fieldset>
  )
}
