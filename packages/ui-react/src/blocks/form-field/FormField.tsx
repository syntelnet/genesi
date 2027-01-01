'use client'
import { useId, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { structure } from '@syntelnet/recipes/experimental'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useRecipes } from '../../experimental/identity'

export type FieldProps = { id: string; 'aria-invalid'?: 'true'; 'aria-describedby'?: string }

/**
 * Rótulo, controle, ajuda e erro. children recebe field, para ligar tudo ao controle:
 *   <FormField label="Nome" error={errors.name}>
 *     {(field) => <Input {...field} value={name} onChange={...} />}
 *   </FormField>
 *
 * inline: rótulo ao lado do controle, para caixa de seleção e chave.
 * Marca-se o que é opcional; o que não tem marca é obrigatório.
 */
export function FormField({ label, description = '', error = '', optional = false, inline = false, id, count = null, limit = null, className, children }: {
  label: string
  description?: string
  error?: string
  optional?: boolean
  inline?: boolean
  id?: string
  /** Contador "12/200" ao lado do rótulo, para texto com limite */
  count?: number | null
  limit?: number | null
  className?: string
  children?: ReactNode | ((field: FieldProps) => ReactNode)
}) {
  const m = useMessages()
  const recipes = useRecipes('field')
  const generated = useId()
  const fieldId = id ?? generated
  const field: FieldProps = {
    id: fieldId,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': [(error || description) && `${fieldId}-help`, limit && `${fieldId}-count`].filter(Boolean).join(' ') || undefined,
  }
  return (
    <div className={cn(structure.field.box, className)}>
      <div className={recipes.root({ inline })}>
        <div className={recipes.header({ inline })}>
          <label htmlFor={fieldId} className={recipes.label({ inline })}>
            {label}{optional && <span className={recipes.optional()}>{' ' + m.common.optional}</span>}
          </label>
          {limit ? (
            <span id={`${fieldId}-count`} className={recipes.count({ over: (count ?? 0) > limit })}>
              {`${(count ?? 0).toLocaleString(m.locale)}/${limit.toLocaleString(m.locale)}`}<span className="sr-only"> caracteres</span>
            </span>
          ) : null}
        </div>
        <div className={recipes.control({ inline })}>{typeof children === 'function' ? children(field) : children}</div>
      </div>
      {error || description ? (
        <p id={`${fieldId}-help`} className={error ? recipes.error() : recipes.description()}>
          {error && <CircleAlert className={recipes.icon()} aria-hidden="true" />}
          {error || description}
        </p>
      ) : null}
    </div>
  )
}
