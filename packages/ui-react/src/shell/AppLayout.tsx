'use client'
import { useContext, type CSSProperties, type ReactNode } from 'react'
import { Toaster } from '../components/toast'
import { useSidebar } from '../hooks/useSidebar'
import { cn } from '../lib/utils'
import { useMessages } from '../lib/messages'
import { AppHeader, type AppHeaderProps } from './AppHeader'
import { AppSidebar } from './AppSidebar'
import { KeepSpace, filled } from './content'

export type AppLayoutProps = Omit<AppHeaderProps, 'breadcrumbs'> & {
  breadcrumbs?: AppHeaderProps['breadcrumbs'] | null
  flush?: boolean
  footer?: ReactNode
  /** Assinatura ou crédito do projeto, à direita do rodapé */
  brand?: ReactNode
  hero?: ReactNode
  children?: ReactNode
}

/**
 * Casca do app: cabeçalho preso ao alto, menu lateral (no celular, no botão de menu), conteúdo e rodapé fixo.
 *
 *   <AppLayout title="Projetos" menu={menu} breadcrumbs={[{ label: 'Início', href: '/' }]}
 *     logo={(collapsed) => <MeuLogo symbol={collapsed} />} account={<AccountMenu user={user} onLogout={sair} />}
 *     footer="Acme Co." brand={<MinhaAssinatura />}>
 *     …conteúdo…
 *   </AppLayout>
 *
 * breadcrumbs: o caminho até a tela, sem ela. Sem ele, aparece só "Início" (homeHref); na própria tela inicial,
 * passe []. flush: lista de ponta a ponta, da altura da janela no computador (InfiniteTable, SortableList); sem
 * ele, o conteúdo fica sobre o fundo bg-page, com margem, e os painéis em branco por cima. hero: abertura de ponta
 * a ponta antes do conteúdo com margem. footer fica à esquerda do rodapé e brand (assinatura, crédito),
 * à direita. Nada vem pronto: sem logotipo, o cabeçalho começa no título; sem os dois do rodapé, ele não existe e o
 * conteúdo vai até o fim da janela. O título da aba (document.title) fica com o projeto.
 */
export function AppLayout({ title, menu = [], breadcrumbs, homeHref = '/', flush = false, logo, titleContent, actions, account, footer, brand, hero, children }: AppLayoutProps) {
  const m = useMessages()
  const { collapsed } = useSidebar()
  const crumbs = breadcrumbs ?? [{ label: m.appShell.homeCrumb, href: homeHref }]
  const keepSpace = useContext(KeepSpace)
  const shows = (node: ReactNode) => (keepSpace ? !!node : filled(node))
  const hasFooter = shows(footer) || shows(brand)
  const endsInFooter = keepSpace || hasFooter
  const sidebar = menu.length ? (collapsed ? '4rem' : '16rem') : '0px'
  return (
    <div className="min-h-screen bg-background" style={{ '--sidebar': sidebar } as CSSProperties}>
      <AppHeader title={title} breadcrumbs={crumbs} menu={menu} homeHref={homeHref} logo={logo} titleContent={titleContent} actions={actions} account={account} />
      {menu.length > 0 && <AppSidebar items={menu} />}

      <main className={cn('[&_:focus]:scroll-mt-[calc(var(--sticky-top,5rem)+1rem)] pt-20 transition-[margin] duration-200 lg:ml-[var(--sidebar)] print:!m-0 print:!min-h-0 print:!bg-background print:!p-0', endsInFooter && 'pb-10 [&_:focus]:scroll-mb-14', !flush && 'on-page min-h-[100dvh] bg-page')}>
        {flush ? (
          <div className={cn('flex flex-col [--sticky-top:calc(5rem+var(--toolbar-height,0px))] lg:[--gutter:2rem] lg:[--sticky-top:0px] print:!h-auto print:!min-h-0', endsInFooter ? 'min-h-[calc(100dvh-7.5rem)] lg:h-[calc(100dvh-7.5rem)]' : 'min-h-[calc(100dvh-5rem)] lg:h-[calc(100dvh-5rem)]')}>{children}</div>
        ) : (
          <>
            {hero}
            <div className="p-4 sm:p-6 lg:p-8 print:!p-0">{children}</div>
          </>
        )}
      </main>

      {hasFooter && (
        <footer className="fixed inset-x-0 bottom-0 z-20 flex h-10 items-center justify-between gap-6 whitespace-nowrap border-t border-border bg-background px-4 text-xs text-muted-foreground transition-[left] duration-200 sm:px-6 lg:left-[var(--sidebar)] lg:px-8 print:!hidden">
          {(keepSpace || shows(footer)) && <span className="flex min-w-0 items-center gap-2 truncate">{footer}</span>}
          {shows(brand) && <span className="ml-auto flex shrink-0 items-center">{brand}</span>}
        </footer>
      )}

      <Toaster />
    </div>
  )
}
