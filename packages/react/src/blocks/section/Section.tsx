import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

/**
 * Parte de uma tela: título, explicação, conteúdo e ações. Padrão: linha em cima, sem caixa.
 * bordered: com moldura, para painéis lado a lado.
 * split: título à esquerda e conteúdo à direita no computador, para configurações e formulários longos.
 * divider={false}: sem a linha em cima, para telas de vitrine em que o espaço já separa as partes.
 */
export function Section({ title, description = '', bordered = false, split = false, divider = true, actions, footer, className, children }: {
  title: string
  description?: string
  bordered?: boolean
  split?: boolean
  divider?: boolean
  actions?: ReactNode
  footer?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <section className={cn(bordered ? 'on-card border border-border bg-card p-4 sm:p-6' : divider && 'border-t border-border pt-6', split && 'lg:grid lg:grid-cols-3 lg:gap-8', className)}>
      <header className={cn('flex flex-wrap items-center justify-between gap-x-6 gap-y-3', split && 'lg:block')}>
        <div className="min-w-0">
          <h2 className="text-xl font-semibold leading-tight">{title}</h2>
          {description && <p className="mt-1.5 max-w-prose text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className={cn('flex flex-wrap gap-2', split && 'lg:mt-4')}>{actions}</div>}
      </header>
      <div className={cn('mt-6', split && 'lg:col-span-2 lg:mt-0')}>
        {children}
        {footer && <footer className="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</footer>}
      </div>
    </section>
  )
}
