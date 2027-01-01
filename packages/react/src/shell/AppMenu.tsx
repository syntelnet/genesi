'use client'
import { useEffect, type ComponentType } from 'react'
import { ChevronDown, LayoutDashboard } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '../components/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '../components/tooltip'
import { createStore } from '../hooks/store'
import { cn } from '../lib/utils'
import { useMessages } from '../lib/messages'
import { useNavigation } from '../lib/navigation'

type Icon = ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' }>
export type MenuLink = { name: string; href: string; icon?: Icon; active?: boolean }
export type MenuGroup = { key?: string; name: string; icon?: Icon; children: MenuLink[] }
export type MenuItem = MenuLink | MenuGroup

// Grupos abertos e fechados, guardados neste navegador
const opened = createStore<Record<string, boolean>>('sidebar-groups', {})
const isGroup = (item: MenuItem): item is MenuGroup => 'children' in item && Array.isArray(item.children)
const groupKey = (item: MenuItem) => ('key' in item && item.key) || item.name
const groupActive = (group: MenuGroup) => group.children.some((child) => child.active)

const row = 'flex h-[52px] w-full items-center gap-4 whitespace-nowrap px-[22px] font-heading text-lg font-medium transition-colors duration-100 focus-visible:outline focus-visible:outline-2'
const idle = 'text-muted-foreground hover:bg-layer hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-ring'
// Sobre o fundo cheio do item atual, o contorno do foco usa a cor do texto: a do foco não teria contraste ali
const tone = (active?: boolean) => (active ? 'bg-primary text-primary-foreground focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground' : idle)

/**
 * Menu principal, o mesmo no computador e no celular. Só desenha: os itens chegam prontos do projeto, já filtrados
 * pelo que a pessoa pode abrir e com o ativo marcado.
 *
 *   items={[
 *     { name: 'Início', href: '/', icon: LayoutDashboard, active: true },
 *     { key: 'records', name: 'Cadastros', icon: FolderOpen, children: [{ name: 'Projetos', href: '/projetos', icon: Folder }] },
 *   ]}
 *
 * Grupo (children) abre e fecha no lugar, e a escolha fica guardada no navegador; o grupo da tela atual abre ao
 * chegar nela. Minimizado (collapsed), só os ícones: o nome aparece na dica, e o grupo abre a lista ao lado. Cada
 * item e cada grupo precisa de um ícone próprio, porque minimizado só ele aparece.
 */
export function AppMenu({ items = [], collapsed = false, label, className, onNavigate }: { items?: MenuItem[]; collapsed?: boolean; label?: string; className?: string; onNavigate?: () => void }) {
  const m = useMessages()
  const { link: Link } = useNavigation()
  const state = opened.use()
  const isOpen = (group: MenuGroup) => state[groupKey(group)] ?? groupActive(group)
  const toggle = (group: MenuGroup) => opened.set({ ...opened.get(), [groupKey(group)]: !isOpen(group) })
  // O grupo da tela atual abre ao chegar nela
  const active = items.filter((item) => isGroup(item) && groupActive(item)).map(groupKey).join('|')
  useEffect(() => {
    if (active) opened.set({ ...opened.get(), ...Object.fromEntries(active.split('|').map((key) => [key, true])) })
  }, [active])

  return (
    <nav aria-label={label ?? m.appShell.mainMenu} className={className}>
      <ul>
        {items.map((item) => {
          const Icon = item.icon ?? LayoutDashboard
          if (!isGroup(item)) {
            return (
              <li key={groupKey(item)}>
                <Tooltip delay={0} disabled={!collapsed} side="right" sideOffset={8}>
                  <TooltipTrigger asChild>
                    <Link href={item.href} aria-current={item.active ? 'page' : undefined} className={cn(row, tone(item.active))} onClick={onNavigate}>
                      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span className={cn(collapsed && 'sr-only')}>{item.name}</span>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>{item.name}</TooltipContent>
                </Tooltip>
              </li>
            )
          }
          if (collapsed) {
            // Grupo, com o menu minimizado: o ícone abre a lista dos itens ao lado, com o nome do grupo no alto
            return (
              <li key={groupKey(item)}>
                <DropdownMenu side="right" align="start" sideOffset={0}>
                  <DropdownMenuTrigger asChild>
                    <button type="button" className={cn(row, tone(groupActive(item)))} aria-label={item.name}>
                      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    <DropdownMenuLabel>{item.name}</DropdownMenuLabel>
                    {item.children.map((child) => {
                      const ChildIcon = child.icon
                      return (
                        <DropdownMenuItem key={child.name} asChild>
                          <Link href={child.href} aria-current={child.active ? 'page' : undefined} className={cn(child.active && 'font-semibold text-link')} onClick={onNavigate}>
                            {ChildIcon && <ChildIcon aria-hidden="true" />} {child.name}
                          </Link>
                        </DropdownMenuItem>
                      )
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            )
          }
          // Grupo, com o menu aberto: abre e fecha no lugar
          const open = isOpen(item)
          return (
            <li key={groupKey(item)}>
              <button
                type="button"
                className={cn(row, idle, groupActive(item) && !open && 'relative text-foreground before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-primary')}
                aria-expanded={open}
                aria-controls={`menu-${groupKey(item)}`}
                onClick={() => toggle(item)}
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="flex-1 text-left">{item.name}</span>
                <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform duration-150', open && 'rotate-180')} aria-hidden="true" />
              </button>
              <ul id={`menu-${groupKey(item)}`} style={open ? undefined : { display: 'none' }}>
                {item.children.map((child) => (
                  <li key={child.name}>
                    <Link
                      href={child.href}
                      aria-current={child.active ? 'page' : undefined}
                      className={cn('flex h-11 items-center whitespace-nowrap pl-[58px] pr-[22px] font-heading text-base font-medium transition-colors duration-100 focus-visible:outline focus-visible:outline-2', tone(child.active))}
                      onClick={onNavigate}
                    >
                      {child.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
