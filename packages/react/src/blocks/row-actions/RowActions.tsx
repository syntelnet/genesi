'use client'
import type { ComponentType } from 'react'
import { EllipsisVertical } from 'lucide-react'
import { Button } from '../../components/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../../components/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../components/tooltip'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useNavigation } from '../../lib/navigation'

export type RowAction = {
  label: string
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>
  href?: string
  /** O link sai do app e abre numa aba nova (o nome lido ganha "(abre em nova aba)") */
  external?: boolean
  onClick?: () => void
  danger?: boolean
  hidden?: boolean
}

/**
 * Ações de uma linha da lista. Na tabela, a partir de 1280 px, um botão por ação, com o nome ao passar o mouse.
 * Abaixo disso (tabela apertada pelo menu lateral) e nos cartões do celular, o menu ⋯ com os nomes escritos,
 * porque ícone solto é ambíguo no toque.
 *
 *   <RowActions subject={row.name} mobile={mobile} actions={[
 *     { label: 'Ver', icon: Eye, href: `/clientes/${row.id}` },
 *     { label: 'Editar', icon: Pencil, href: `/clientes/${row.id}/editar`, hidden: !canEdit },
 *     { label: 'Remover', icon: Trash2, onClick: () => askDelete(row), danger: true, hidden: !canDelete },
 *   ]} />
 *
 * Sempre na mesma ordem: ver, editar, as outras, remover por último. subject: nome da linha, para o leitor de
 * tela ("Editar Acme Co.").
 */
export function RowActions({ actions, subject, mobile = false }: { actions: RowAction[]; subject: string; mobile?: boolean }) {
  const m = useMessages()
  const { link: Link, visit } = useNavigation()
  const visible = actions.filter((action) => !action.hidden)
  if (!visible.length) return null
  const run = (action: RowAction) => {
    if (action.external && action.href) window.open(action.href, '_blank', 'noopener')
    else if (action.href) visit(action.href)
    else action.onClick?.()
  }
  const spoken = (action: RowAction) => `${action.label} ${subject}${action.external ? ` ${m.common.newTab}` : ''}`
  return (
    <>
      <DropdownMenu align="end">
        <DropdownMenuTrigger asChild>
          <Button variant="outline" iconOnly className={cn('rounded-none text-muted-foreground hover:text-foreground print:!hidden', !mobile && '-my-2 xl:hidden')} aria-label={m.rowActions.label(subject)}><EllipsisVertical /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-48">
          {visible.map((action) => {
            const Icon = action.icon
            return <DropdownMenuItem key={action.label} className={cn(action.danger && 'text-error')} onSelect={() => run(action)}><Icon /> {action.label}</DropdownMenuItem>
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {!mobile && (
        <div className="-my-2 hidden items-center justify-end xl:flex print:!hidden">
          {visible.map((action) => {
            const Icon = action.icon
            const className = cn(
              'relative rounded-none [&:not(:first-child)]:-ml-px hover:z-10 focus-visible:z-20',
              action.danger ? 'text-muted-foreground hover:border-destructive hover:bg-destructive hover:text-destructive-foreground' : 'text-muted-foreground hover:text-foreground',
            )
            const icon = <Icon aria-hidden="true" />
            return (
              <Tooltip key={action.label} delay={300} side="top">
                <TooltipTrigger asChild>
                  {action.external ? (
                    <Button asChild variant="outline" iconOnly className={className}><a href={action.href} target="_blank" rel="noopener noreferrer" aria-label={spoken(action)}>{icon}</a></Button>
                  ) : action.href ? (
                    <Button asChild variant="outline" iconOnly className={className}><Link href={action.href} aria-label={spoken(action)}>{icon}</Link></Button>
                  ) : (
                    <Button type="button" variant="outline" iconOnly className={className} aria-label={spoken(action)} onClick={action.onClick}>{icon}</Button>
                  )}
                </TooltipTrigger>
                <TooltipContent>{action.label}</TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      )}
    </>
  )
}
