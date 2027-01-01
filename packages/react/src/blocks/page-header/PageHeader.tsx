import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

/**
 * Abertura da tela, logo abaixo do cabeçalho. O título e o caminho (breadcrumb) ficam no cabeçalho
 * (<AppLayout title="..." breadcrumbs={[...]}>); aqui vão a explicação, as etiquetas (meta) e as ações.
 *
 *   <PageHeader description="..." meta={<StatusIndicator status="success">Ativa</StatusIndicator>} actions={<Button>Editar</Button>} />
 *
 * Uma única ação principal (Button padrão) por tela; as outras em outline ou ghost. divider={false}: sem a linha
 * de baixo, quando o que vem logo depois já tem moldura (a faixa de resumo do detalhe).
 */
export function PageHeader({ description = '', divider = true, meta, actions, children }: { description?: string; divider?: boolean; meta?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-8 gap-y-4', divider && 'border-b border-border pb-6')}>
      <div className="min-w-0 flex-[1_1_20rem]">
        {meta && <div className="mb-2 flex flex-wrap items-center gap-2">{meta}</div>}
        {description && <p className="max-w-prose text-sm text-muted-foreground">{description}</p>}
        {children}
      </div>
      {actions && <div className="flex w-full flex-wrap gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">{actions}</div>}
    </div>
  )
}
