'use client'
import { useId, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

export type GroupFieldProps = { 'aria-invalid'?: 'true'; 'aria-describedby'?: string }

/**
 * Grupo de opções com um título só: escolha única (RadioGroup), várias caixas de seleção, os dias do horário de
 * funcionamento. É o FormField de quem tem mais de um controle. children recebe field (aria-invalid,
 * aria-describedby) para o grupo de controles:
 *   <FieldGroup legend="Tipo de conta" error={errors.accountType}>
 *     {(field) => <RadioGroup {...field} value={type} onValueChange={setType}>…</RadioGroup>}
 *   </FieldGroup>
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
  const id = useId()
  const field: GroupFieldProps = {
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error || description ? `${id}-help` : undefined,
  }
  return (
    <fieldset className={cn('min-w-0', className)}>
      <legend className="mb-3 text-xs text-muted-foreground">
        {legend}{optional && <span>{' ' + m.common.optional}</span>}
      </legend>
      {typeof children === 'function' ? children(field) : children}
      {error || description ? (
        <p id={`${id}-help`} className={cn('mt-2 flex items-start gap-1.5 text-xs', error ? 'text-error' : 'text-muted-foreground')}>
          {error && <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />}
          {error || description}
        </p>
      ) : null}
    </fieldset>
  )
}
