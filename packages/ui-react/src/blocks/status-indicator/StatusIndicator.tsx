import type { ComponentType, ReactNode } from 'react'
import { CircleAlert, CircleCheck, CircleMinus, Clock, Info } from 'lucide-react'
import { statusColor } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

export type Status = 'success' | 'warning' | 'error' | 'info' | 'neutral'
const icons = { success: CircleCheck, warning: Clock, error: CircleAlert, info: Info, neutral: CircleMinus }

/**
 * Situação com ícone e texto: a cor nunca é a única pista. icon: outro ícone na mesma cor, quando o da situação
 * não diz a coisa certa (a bandeira da prioridade).
 */
export function StatusIndicator({ status = 'neutral', icon, className, children }: {
  status?: Status
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }> | null
  className?: string
  children?: ReactNode
}) {
  const Icon = icon ?? icons[status]
  return (
    <span className={cn('inline-flex items-center gap-2 whitespace-nowrap text-sm', className)}>
      <Icon className={cn('h-4 w-4 shrink-0', statusColor({ status }))} aria-hidden="true" />
      {children}
    </span>
  )
}
