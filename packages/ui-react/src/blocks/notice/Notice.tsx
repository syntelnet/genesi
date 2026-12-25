import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { noticeVariants, statusColor } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleAlert }

/** Aviso que faz parte da tela e fica até a situação mudar. Para confirmar uma ação ("Contato salvo"), use toast(). */
export function Notice({ status = 'info', title = '', action, className, children }: { status?: 'info' | 'success' | 'warning' | 'error'; title?: string; action?: ReactNode; className?: string; children?: ReactNode }) {
  const Icon = icons[status]
  return (
    <div className={cn(noticeVariants({ status }), className)} role={status === 'error' ? 'alert' : 'status'}>
      {/* Sem título, o ícone fica no meio do texto, mesmo em várias linhas; com título, na altura dele */}
      <div className={cn('flex min-w-0 flex-[1_1_16rem] gap-3', title ? 'items-start' : 'items-center')}>
        <Icon className={cn('h-5 w-5 shrink-0', statusColor({ status }))} aria-hidden="true" />
        <div className="min-w-0">
          {title && <p className="font-semibold">{title}</p>}
          {children && <div className={cn(title && 'mt-0.5 text-muted-foreground')}>{children}</div>}
        </div>
      </div>
      {action && <div className="flex gap-2 pl-8 sm:pl-0">{action}</div>}
    </div>
  )
}
