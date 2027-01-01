'use client'
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Ellipsis, Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '../../components/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../../components/dropdown-menu'
import { useControllable } from '../../lib/controllable'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

export type ToolbarFilter = { key: string; label: string }
export type ToolbarAction = { label: string; icon: ComponentType; onSelect: () => void }

/**
 * Barra acima da tabela: busca, filtros, ações secundárias e uma única ação principal (primary). controls fica ao
 * lado da busca, para o que muda a lista inteira (a ordem, o aviso de salvo); abaixo de 1280 px, desce para a linha
 * de baixo, para a busca não ficar estreita (no celular, presa com ela).
 *
 *   <ListToolbar search={search} onSearchChange={setSearch} activeFilters={active} onReset={reset}
 *     filters={<>…campos…</>} primary={<Button>Novo cliente</Button>} />
 *
 * No celular, onde a página inteira rola, a busca, os filtros e a ordem da tabela ficam presos sob o cabeçalho. A
 * ação principal fica de fora (ocupa a linha toda) e rola com a página. A altura da parte presa vai para
 * --toolbar-height no elemento pai, de onde o AppLayout (flush) tira a distância dos títulos da tabela.
 */
export function ListToolbar({ searchLabel, search, defaultSearch = '', onSearchChange, activeFilters = [], actions = [], onReset, primary, controls, filters }: {
  searchLabel?: string
  search?: string
  defaultSearch?: string
  onSearchChange?: (search: string) => void
  activeFilters?: ToolbarFilter[]
  actions?: ToolbarAction[]
  /** Com a chave, tira um filtro; sem ela, todos */
  onReset?: (key?: string) => void
  primary?: ReactNode
  controls?: ReactNode
  filters?: ReactNode
}) {
  const m = useMessages()
  const label = searchLabel ?? m.common.search
  const [value, setValue] = useControllable(search, defaultSearch, onSearchChange)
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  // A raiz não tem caixa própria (fragmento): o pai de verdade é quem contém a barra e a tabela
  const sticky = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = sticky.current
    const host = element?.parentElement
    if (!element || !host) return
    const observer = new ResizeObserver(() => host.style.setProperty('--toolbar-height', `${element.offsetHeight}px`))
    observer.observe(element)
    return () => {
      observer.disconnect()
      host.style.removeProperty('--toolbar-height')
    }
  }, [])

  const clear = () => {
    setValue('')
    input.current?.focus()
  }

  return (
    <>
      {primary && <div className="shrink-0 bg-layer sm:hidden print:!hidden [&>*]:w-full">{primary}</div>}
      <div ref={sticky} className="shrink-0 bg-layer max-lg:sticky max-lg:top-20 max-lg:z-20 print:!hidden">
        <div className="flex flex-wrap items-stretch">
          <label className="relative flex h-12 min-w-0 flex-[1_1_9rem] items-center">
            <span className="sr-only">{label}</span>
            <Search className="pointer-events-none absolute left-[var(--gutter)] h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <input
              ref={input}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              type="text"
              enterKeyHint="search"
              autoComplete="off"
              placeholder={label}
              className="h-full w-full border-0 bg-transparent pl-[calc(var(--gutter)+1.75rem)] pr-11 text-base text-foreground placeholder:text-placeholder focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0 sm:text-sm"
            />
            {value && (
              <button type="button" className="absolute right-0 flex h-12 w-11 items-center justify-center text-muted-foreground hover:text-foreground" aria-label={m.common.clearSearch} onClick={clear}>
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          {controls && <div className="flex items-center gap-4 pl-6 pr-4 max-xl:order-last max-xl:w-full max-xl:px-[var(--gutter)] max-xl:pb-3 max-xl:pt-1">{controls}</div>}

          {filters && (
            <Button variant="ghost" size="lg" className={cn('px-4', open && 'bg-layer-accent')} aria-expanded={open} aria-controls="list-filters" onClick={() => setOpen(!open)}>
              <SlidersHorizontal />
              {` ${m.listToolbar.filters} `}
              {activeFilters.length > 0 && <span className="min-w-5 bg-primary px-1.5 text-xs leading-5 text-primary-foreground">{activeFilters.length}</span>}
            </Button>
          )}

          {actions.length > 0 && (
            <>
              {actions.map((action) => <Button key={action.label} variant="ghost" size="lg" className="hidden px-4 xl:inline-flex" onClick={action.onSelect}><action.icon /> {action.label}</Button>)}
              <DropdownMenu align="end">
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="lg" className="w-12 px-0 xl:hidden" aria-label={m.common.moreActions}><Ellipsis /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {actions.map((action) => <DropdownMenuItem key={action.label} onSelect={action.onSelect}><action.icon /> {action.label}</DropdownMenuItem>)}
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}

          {primary && <div className="hidden sm:block">{primary}</div>}
        </div>

        {/* Presa no celular: o painel rola por dentro para nunca passar da tela */}
        {open && (
          <div id="list-filters" className="on-layer border-t border-border px-[var(--gutter)] py-4 max-lg:max-h-[50dvh] max-lg:overflow-y-auto">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{filters}</div>
          </div>
        )}

        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border px-[var(--gutter)] py-2">
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className="inline-flex h-8 max-w-full items-center gap-2 bg-accent pl-3 pr-2 text-xs text-accent-foreground transition-colors duration-100 hover:bg-layer-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                aria-label={m.listToolbar.removeFilter(filter.label)}
                onClick={() => onReset?.(filter.key)}
              >
                <span className="truncate">{filter.label}</span>
                <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            ))}
            <button type="button" className="h-8 px-2 text-xs text-link hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" onClick={() => onReset?.()}>{m.listToolbar.clearAll}</button>
          </div>
        )}
      </div>
    </>
  )
}
