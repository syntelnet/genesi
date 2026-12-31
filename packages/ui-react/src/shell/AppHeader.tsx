'use client'
import { useContext, useState, type ReactNode } from 'react'
import { Menu } from 'lucide-react'
import { Breadcrumb, type BreadcrumbItem } from '../components/breadcrumb'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '../components/sheet'
import { useSidebar } from '../hooks/useSidebar'
import { cn } from '../lib/utils'
import { useMessages } from '../lib/messages'
import { useNavigation } from '../lib/navigation'
import { AppMenu, type MenuItem } from './AppMenu'
import { KeepSpace, filled } from './content'

export type AppHeaderProps = {
  title: string
  breadcrumbs?: BreadcrumbItem[]
  menu?: MenuItem[]
  homeHref?: string
  /** Recebe collapsed: com o menu minimizado, o projeto mostra só o símbolo */
  logo?: (collapsed: boolean) => ReactNode
  /** No lugar do título em texto */
  titleContent?: ReactNode
  /** Antes da conta: avisos, voltar à organização anterior */
  actions?: ReactNode
  /** O AccountMenu */
  account?: ReactNode
}

/**
 * Cabeçalho do app, preso ao alto: o logotipo (que leva ao início), o caminho e o título da tela, as ações do
 * projeto e a conta. No celular, o botão de menu abre o AppMenu num painel à esquerda. Sem logotipo, não há link vazio
 * nem lugar guardado, e o painel do celular mostra o título dele.
 */
export function AppHeader({ title, breadcrumbs = [], menu = [], homeHref = '/', logo, titleContent, actions, account }: AppHeaderProps) {
  const m = useMessages()
  const { link: Link } = useNavigation()
  const { collapsed } = useSidebar()
  const [mobileOpen, setMobileOpen] = useState(false)
  const keepSpace = useContext(KeepSpace)
  const [mark, wide] = [logo?.(collapsed), logo?.(false)]
  const inPanel = keepSpace || filled(wide)
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-20 items-center border-b border-border bg-background print:static print:h-auto print:border-b-0 print:pb-4">
      {menu.length > 0 && (
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger className="flex h-12 w-12 shrink-0 items-center justify-center text-foreground hover:bg-layer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:hidden print:!hidden" aria-label={m.appShell.openMenu}>
            <Menu className="h-6 w-6" aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="left" className="flex w-72 max-w-[85vw] flex-col p-0">
            <SheetTitle className={inPanel ? 'sr-only' : 'flex h-20 shrink-0 items-center border-b border-border px-6'}>{m.appShell.menu}</SheetTitle>
            <SheetDescription className="sr-only">{m.appShell.menuDescription}</SheetDescription>
            {inPanel && <div className="flex h-20 shrink-0 items-center border-b border-border px-6">{wide}</div>}
            <AppMenu items={menu} className="flex-1 overflow-y-auto py-2" onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
      )}

      {(keepSpace || filled(mark)) && (
        <Link
          href={homeHref}
          className={cn('hidden h-full w-[var(--sidebar)] shrink-0 items-center overflow-hidden transition-[width] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:flex print:!hidden', collapsed ? 'justify-center' : 'px-6')}
        >
          {mark}
          <span className="sr-only">{m.appShell.home}</span>
        </Link>
      )}

      <div className="flex min-w-0 flex-1 flex-col justify-center px-2 lg:px-8 print:px-0">
        <Breadcrumb items={breadcrumbs} className="print:hidden" />
        <h1 className="truncate text-2xl font-semibold leading-tight text-foreground lg:text-[28px]">{titleContent ?? title}</h1>
      </div>

      <div className="contents print:!hidden">{actions}{account}</div>
    </header>
  )
}
