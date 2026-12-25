'use client'
import type { CSSProperties, ReactNode } from 'react'
import { SyntelCredit } from '../components/syntel-credit'
import { Toaster } from '../components/toast'
import { useSidebar } from '../hooks/useSidebar'
import { cn } from '../lib/utils'
import { useMessages } from '../lib/messages'
import { AppHeader, type AppHeaderProps } from './AppHeader'
import { AppSidebar } from './AppSidebar'

/**
 * Casca do app: cabeçalho preso ao alto, menu lateral (no celular, no botão de menu), conteúdo e rodapé fixo.
 *
 *   <AppLayout title="Projetos" menu={menu} breadcrumbs={[{ label: 'Início', href: '/' }]}
 *     logo={(collapsed) => <MeuLogo symbol={collapsed} />} account={<AccountMenu user={user} onLogout={sair} />}
 *     footer="Acme Co.">
 *     …conteúdo…
 *   </AppLayout>
 *
 * breadcrumbs: o caminho até a tela, sem ela. Sem ele, aparece só "Início" (homeHref); na própria tela inicial,
 * passe []. flush: lista de ponta a ponta, da altura da janela no computador (InfiniteTable, SortableList); sem
 * ele, o conteúdo fica sobre o fundo bg-page, com margem, e os painéis em branco por cima. hero: abertura de ponta
 * a ponta antes do conteúdo com margem. credit: o nome do projeto, para o crédito da Syntel no rodapé. O título da
 * aba (document.title) fica com o projeto.
 */
export function AppLayout({ title, menu = [], breadcrumbs, homeHref = '/', flush = false, credit = '', logo, titleContent, actions, account, footer, hero, children }: Omit<AppHeaderProps, 'breadcrumbs'> & {
  breadcrumbs?: AppHeaderProps['breadcrumbs'] | null
  flush?: boolean
  /** Nome do projeto no crédito da Syntel, à direita do rodapé; vazio, sem crédito */
  credit?: string
  footer?: ReactNode
  hero?: ReactNode
  children?: ReactNode
}) {
  const m = useMessages()
  const { collapsed } = useSidebar()
  const crumbs = breadcrumbs ?? [{ label: m.appShell.homeCrumb, href: homeHref }]
  const sidebar = menu.length ? (collapsed ? '4rem' : '16rem') : '0px'
  return (
    <div className="min-h-screen bg-background" style={{ '--sidebar': sidebar } as CSSProperties}>
      <AppHeader title={title} breadcrumbs={crumbs} menu={menu} homeHref={homeHref} logo={logo} titleContent={titleContent} actions={actions} account={account} />
      {menu.length > 0 && <AppSidebar items={menu} />}

      <main className={cn('pb-10 pt-20 transition-[margin] duration-200 lg:ml-[var(--sidebar)] print:!m-0 print:!min-h-0 print:!bg-background print:!p-0', !flush && 'on-page min-h-[100dvh] bg-page')}>
        {flush ? (
          <div className="flex min-h-[calc(100dvh-7.5rem)] flex-col [--sticky-top:calc(5rem+var(--toolbar-height,0px))] lg:h-[calc(100dvh-7.5rem)] lg:[--gutter:2rem] lg:[--sticky-top:0px] print:!h-auto print:!min-h-0">{children}</div>
        ) : (
          <>
            {hero}
            <div className="p-4 sm:p-6 lg:p-8 print:!p-0">{children}</div>
          </>
        )}
      </main>

      {(footer || credit) && (
        <footer className="fixed inset-x-0 bottom-0 z-20 flex h-10 items-center justify-between gap-6 whitespace-nowrap border-t border-border bg-background px-4 text-xs text-muted-foreground transition-[left] duration-200 sm:px-6 lg:left-[var(--sidebar)] lg:px-8 print:!hidden">
          <span className="flex min-w-0 items-center gap-2 truncate">{footer}</span>
          {credit && <span className="flex shrink-0 items-center"><SyntelCredit source={credit} campaign="rodape" /></span>}
        </footer>
      )}

      <Toaster />
    </div>
  )
}
