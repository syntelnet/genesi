'use client'
import { useRef, useState, type ComponentType } from 'react'
import { ArrowRight, LogOut, Moon, Search } from 'lucide-react'
import { plain } from '@syntelnet/core/search'
import { Avatar, AvatarFallback, AvatarImage } from '../components/avatar'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '../components/sheet'
import { Switch } from '../components/switch'
import { useTheme } from '../hooks/useTheme'
import { cn } from '../lib/utils'
import { useMessages } from '../lib/messages'
import { useNavigation } from '../lib/navigation'
import { waiting } from '../lib/waiting'

export type AccountUser = { name: string; email: string; photo?: string }
export type AccountContext = { name: string; detail?: string }
export type AccountLink = { label: string; href: string; icon?: ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' }> }
export type AccountOption = { id: string | number; name: string; detail?: string }

const row = 'flex min-h-[52px] w-full items-center gap-4 px-6 py-2 text-left text-foreground transition-colors duration-100 hover:bg-layer aria-busy:cursor-default aria-busy:opacity-50 aria-busy:focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
const icon = 'h-5 w-5 shrink-0 text-muted-foreground'

/**
 * Menu da conta, no canto do cabeçalho: abre um painel com a pessoa, a organização em que está, os links da conta,
 * o tema escuro, a troca de organização e o Sair. Só desenha: o que cada perfil vê chega pronto do projeto.
 *
 *   <AccountMenu user={{ name: 'Ana Souza', email: 'ana@example.com' }} context={{ name: 'Acme Co.', detail: 'Administradora' }}
 *     links={[{ label: 'Meu perfil', icon: User, href: '/perfil' }]} switchTo={[{ id: 2, name: 'Acme Norte' }]}
 *     onSwitch={(organizacao) => …} onLogout={…} />
 *
 * Com mais de searchFrom organizações, aparece a busca (ignora acento e maiúscula). busy desliga a troca e o Sair
 * enquanto um deles está em andamento.
 */
export function AccountMenu({ user, context = null, links = [], switchTo = [], searchFrom = 8, theme = true, busy = false, onSwitch, onLogout }: {
  user: AccountUser
  context?: AccountContext | null
  links?: AccountLink[]
  switchTo?: AccountOption[]
  searchFrom?: number
  theme?: boolean
  busy?: boolean
  onSwitch?: (option: AccountOption) => void
  onLogout?: () => void
}) {
  const m = useMessages()
  const { link: Link } = useNavigation()
  const { theme: current, toggleTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const options = switchTo.filter((item) => plain(item.name).includes(plain(search)))
  const initials = user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase()

  return (
    // O foco vai para o painel, não para a busca: no celular, o teclado abriria sozinho
    <Sheet open={open} onOpenChange={(value) => { setOpen(value); setSearch('') }} initialFocusEl={() => panel.current}>
      <SheetTrigger className="flex h-20 items-center gap-3 px-3 text-left transition-colors hover:bg-layer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-layer lg:px-6">
        {/* O nome anunciado começa pelo que está à vista (o nome da pessoa, no computador) */}
        <span className="hidden text-right xl:block">
          <span className="block text-sm font-medium text-foreground">{user.name}</span>
          {context && <span className="block text-xs text-muted-foreground">{context.name}</span>}
        </span>
        <span className="sr-only">{m.account.open}</span>
        <span aria-hidden="true" className="contents"><Avatar size="sm">{user.photo && <AvatarImage src={user.photo} alt="" />}<AvatarFallback>{initials}</AvatarFallback></Avatar></span>
      </SheetTrigger>

      <SheetContent ref={panel} side="right" className="flex w-[22rem] max-w-[88vw] flex-col gap-0 p-0 focus:outline-none">
        <div className="shrink-0 border-b border-border p-6">
          <Avatar size="md">{user.photo && <AvatarImage src={user.photo} alt="" />}<AvatarFallback>{initials}</AvatarFallback></Avatar>
          <SheetTitle className="mt-4 break-words font-heading text-2xl font-semibold leading-tight">{user.name}</SheetTitle>
          <SheetDescription className="mt-1 break-all text-sm text-muted-foreground">{user.email}</SheetDescription>
          {context && (
            <div className="mt-4 border-l-2 border-primary pl-3 text-sm">
              <p className="break-words font-medium text-foreground">{context.name}</p>
              {context.detail && <p className="text-muted-foreground">{context.detail}</p>}
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto py-2">
          {links.length > 0 && (
            <nav aria-label={m.account.label}>
              {links.map((link) => {
                const Icon = link.icon
                return <Link key={link.label} href={link.href} className={row} onClick={() => setOpen(false)}>{Icon && <Icon className={icon} strokeWidth={1.75} aria-hidden="true" />} {link.label}</Link>
              })}
            </nav>
          )}

          {theme && (
            <label className={cn(row, 'cursor-pointer')}>
              <Moon className={icon} strokeWidth={1.75} aria-hidden="true" />
              <span className="flex-1">{m.account.darkTheme}</span>
              <Switch checked={current === 'dark'} onCheckedChange={toggleTheme} />
            </label>
          )}

          {switchTo.length > 0 && (
            <section className="mt-2 border-t border-border pt-4" aria-labelledby="account-switch">
              <p id="account-switch" className="px-6 pb-2 text-sm text-muted-foreground">{m.account.switchTo}</p>
              {switchTo.length > searchFrom && (
                <label className="on-layer relative mx-6 mb-2 flex h-10 items-center bg-layer">
                  <span className="sr-only">{m.account.search}</span>
                  <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    type="text"
                    autoComplete="off"
                    placeholder={m.account.search}
                    className="h-full w-full border-0 bg-transparent pl-10 text-base text-foreground placeholder:text-placeholder focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0 sm:text-sm"
                  />
                </label>
              )}
              <ul>
                {options.map((item) => (
                  <li key={item.id}>
                    <button type="button" className={cn(row, 'group')} onClick={() => onSwitch?.(item)} {...waiting(busy)}>
                      <span className="min-w-0 flex-1">
                        <span className="block break-words">{item.name}</span>
                        {item.detail && <span className="block text-xs text-muted-foreground">{item.detail}</span>}
                      </span>
                      <ArrowRight className={cn(icon, 'group-hover:text-foreground')} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              {!options.length && <p className="px-6 py-4 text-sm text-muted-foreground" role="status">{m.account.none}</p>}
            </section>
          )}
        </div>

        <button type="button" className={cn(row, 'shrink-0 border-t border-border')} onClick={onLogout} {...waiting(busy)}>
          <LogOut className={icon} strokeWidth={1.75} aria-hidden="true" /> {m.account.logout}
        </button>
      </SheetContent>
    </Sheet>
  )
}
