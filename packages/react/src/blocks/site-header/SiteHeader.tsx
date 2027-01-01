'use client'
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react'
import { Menu, X } from 'lucide-react'
import { Button } from '../../components/button'
import { Container, type ContainerProps } from '../../components/container'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useNavigation } from '../../lib/navigation'

export type SiteLink = { label: string; href: string; current?: boolean }

const positions = { sticky: 'sticky top-0', fixed: 'fixed inset-x-0 top-0', static: 'relative' }
// Âncora na própria página e endereço de outro site são links comuns; o resto passa pelo link do app
const plain = (href: string) => href.startsWith('#') || /^(https?:|mailto:|tel:)/.test(href)

function useScrolled(threshold: number) {
  const subscribe = useCallback((listener: () => void) => {
    window.addEventListener('scroll', listener, { passive: true })
    return () => window.removeEventListener('scroll', listener)
  }, [])
  return useSyncExternalStore(subscribe, () => window.scrollY > threshold, () => false)
}

/**
 * Cabeçalho de site (institucional, vitrine, catálogo): marca, navegação principal e ações. No computador, os links
 * ficam na barra; abaixo de 1024 px, num painel que o botão de menu abre logo abaixo da barra.
 *
 *   <SiteHeader items={links} material="frosted" position="fixed"
 *     brand={<a href="/" aria-label="Início"><img src="/logo.svg" alt="" /></a>} actions={<Button size="sm">Fale conosco</Button>} />
 *
 * O link atual (current) leva aria-current e a linha embaixo, como as abas. material: solid (fundo do tema) ou
 * frosted (vidro fosco). position: sticky (padrão), fixed (sobre a abertura da página) ou static. A linha de baixo
 * aparece quando a página rola ou com bordered; no vidro, fica sempre. As ações vão na barra a partir de 640 px;
 * abaixo disso, no fim do painel do menu. top: faixa estreita acima da navegação (contato, idioma), só a partir de
 * 1024 px. panel: conteúdo extra no fim do painel do menu. surfaceClassName: fundo da marca na barra e no painel. Telas de sistema usam o cabeçalho do layout do app.
 */
export function SiteHeader({ items, label, material = 'solid', position = 'sticky', size = 'default', bordered = false, threshold = 8, openLabel, closeLabel, brand, actions, top, panel, surfaceClassName }: {
  items: SiteLink[]
  label?: string
  material?: 'solid' | 'frosted'
  position?: 'sticky' | 'fixed' | 'static'
  size?: ContainerProps['size']
  bordered?: boolean
  /** Quantos pixels de rolagem até a linha de baixo aparecer */
  threshold?: number
  openLabel?: string
  closeLabel?: string
  brand?: ReactNode
  actions?: ReactNode
  top?: ReactNode
  panel?: ReactNode
  /** Fundo da marca (gradiente, textura) na barra e no painel do menu */
  surfaceClassName?: string
}) {
  const m = useMessages()
  const { link: Link } = useNavigation()
  const name = label ?? m.siteHeader.label
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const scrolled = useScrolled(threshold)
  const desktop = useMediaQuery('(min-width: 1024px)')
  useEffect(() => {
    if (desktop) setOpen(false)
  }, [desktop])

  const surface = cn(material === 'frosted' ? 'material-frosted' : 'bg-background', surfaceClassName)
  // No vidro, a linha fica sempre: é a borda da placa, com a página passando por trás desde o alto
  const line = bordered || material === 'frosted' || scrolled || open
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggle.current?.focus()
    }
  }
  const link = (item: SiteLink, className: string, onClick?: () => void) => {
    const props = { href: item.href, 'aria-current': item.current ? ('page' as const) : undefined, className, onClick }
    return plain(item.href) ? <a {...props}>{item.label}</a> : <Link {...props}>{item.label}</Link>
  }

  return (
    <header className={cn(positions[position], 'z-40 w-full text-foreground print:!static')} data-scrolled={scrolled || undefined} data-material={material} onKeyDown={onKeyDown}>
      <div className={cn(surface, 'border-b transition-colors duration-200', line ? 'border-border' : 'border-transparent')}>
        {top && (
          <div className="hidden border-b border-border lg:block" data-top>
            <Container size={size} className="flex h-9 items-center justify-between gap-6 text-xs text-muted-foreground">{top}</Container>
          </div>
        )}
        <Container size={size} className="flex h-16 items-center gap-4 xl:gap-8">
          <div className="flex shrink-0 items-center">{brand}</div>

          <nav aria-label={name} className="hidden h-full min-w-0 flex-1 lg:block print:!hidden">
            <ul className="flex h-full items-stretch">
              {items.map((item) => (
                <li key={item.href} className="flex">
                  {link(item, cn(
                    'inline-flex items-center whitespace-nowrap border-b-2 px-2 pt-0.5 xl:px-3 text-sm transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                    item.current ? 'border-link font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground',
                  ))}
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 print:!hidden">
            {actions && <div className="hidden items-center gap-2 sm:flex">{actions}</div>}
            <Button ref={toggle} variant="ghost" iconOnly className="lg:hidden" aria-expanded={open} aria-controls={panelId} aria-label={open ? closeLabel ?? m.siteHeader.close : openLabel ?? m.siteHeader.open} onClick={() => setOpen(!open)}>
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
          </div>
        </Container>
      </div>

      <div id={panelId} className={cn(surface, 'border-b border-border lg:hidden print:!hidden')} style={open ? undefined : { display: 'none' }} data-panel>
        <Container size={size} className="max-h-[calc(100dvh-4rem)] overflow-y-auto py-3">
          <nav aria-label={name}>
            <ul className="flex flex-col">
              {items.map((item) => (
                <li key={item.href}>
                  {link(item, cn(
                    'flex min-h-12 items-center border-l-2 px-3 text-base transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                    item.current ? 'border-link font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                  ), () => setOpen(false))}
                </li>
              ))}
            </ul>
          </nav>
          {actions && <div className="mt-3 flex flex-col gap-2 pb-1 sm:hidden [&>*]:w-full">{actions}</div>}
          {panel && <div className="mt-3 border-t border-border pt-3">{panel}</div>}
        </Container>
      </div>
    </header>
  )
}
