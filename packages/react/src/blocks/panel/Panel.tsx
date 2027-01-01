import { useId, type ComponentType, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

/**
 * Área de uma tela de detalhe com começo e fim claros: moldura fina, cabeçalho com título (e ícone, contagem e
 * ações) e rodapé opcional, separados por linhas. Uma conversa, os dados ao lado.
 *
 *   <Panel title="Conversa" icon={MessagesSquare} count="3 mensagens" footer={<MessageComposer … />}>
 *     <MessageThread … />
 *   </Panel>
 *
 * flush: sem espaço interno, para listas que vão de borda a borda. fill: numa coluna de altura fixa (flex), ocupa
 * a altura que sobra e rola só o conteúdo; o cabeçalho e o rodapé ficam à vista. Para partes de uma tela de
 * formulário ou configuração, use Section; para itens lado a lado, Card.
 */
export function Panel({ title, icon: Icon, count = null, flush = false, fill = false, actions, footer, className, children }: {
  title: string
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }> | null
  count?: string | number | null
  flush?: boolean
  fill?: boolean
  actions?: ReactNode
  footer?: ReactNode
  className?: string
  children?: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn('on-card min-w-0 break-inside-avoid border border-border bg-card text-card-foreground', fill && 'flex min-h-0 flex-1 flex-col', className)}>
      <header className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border px-4 py-2.5">
        <h2 id={id} className="flex min-w-0 items-center gap-2 font-heading text-base font-semibold leading-tight text-foreground">
          {Icon && <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
          <span className="truncate">{title}</span>
          {count !== null && count !== '' && <span className="shrink-0 font-sans text-sm font-normal text-muted-foreground">{count}</span>}
        </h2>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {/* Com fill, a área rola sozinha: entra no Tab para quem rola pelo teclado */}
      <div
        className={cn(!flush && 'p-4', fill && 'min-h-0 flex-1 overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring')}
        tabIndex={fill ? 0 : undefined}
        aria-labelledby={fill ? id : undefined}
        role={fill ? 'region' : undefined}
      >
        {children}
      </div>
      {footer && <footer className="border-t border-border p-4">{footer}</footer>}
    </section>
  )
}
