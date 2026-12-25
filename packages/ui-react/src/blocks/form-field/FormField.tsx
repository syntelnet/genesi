'use client'
import { useId, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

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
  const generated = useId()
  const fieldId = id ?? generated
  const field: FieldProps = {
    id: fieldId,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': [(error || description) && `${fieldId}-help`, limit && `${fieldId}-count`].filter(Boolean).join(' ') || undefined,
  }
  return (
    <div className={cn('min-w-0', className)}>
      <div className={inline ? 'flex items-start gap-3' : 'flex flex-col gap-2'}>
        <div className={inline ? 'order-last' : 'flex items-baseline justify-between gap-4'}>
          <label htmlFor={fieldId} className={inline ? 'block cursor-pointer text-sm leading-5 text-foreground' : 'text-xs text-muted-foreground'}>
            {label}{optional && <span className="text-muted-foreground">{' ' + m.common.optional}</span>}
          </label>
          {limit ? (
            <span id={`${fieldId}-count`} className={cn('text-xs tabular-nums', (count ?? 0) > limit ? 'text-error' : 'text-muted-foreground')}>
              {`${(count ?? 0).toLocaleString('pt-BR')}/${limit.toLocaleString('pt-BR')}`}<span className="sr-only"> caracteres</span>
            </span>
          ) : null}
        </div>
        <div className={inline ? 'flex min-h-5 shrink-0 items-center' : 'min-w-0'}>{typeof children === 'function' ? children(field) : children}</div>
      </div>
      {error || description ? (
        <p id={`${fieldId}-help`} className={cn('mt-1.5 flex items-start gap-1.5 text-xs', error ? 'text-error' : 'text-muted-foreground')}>
          {error && <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />}
          {error || description}
        </p>
      ) : null}
    </div>
  )
}
