'use client'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMessages } from '../../lib/messages'
import { cn } from '../../lib/utils'

/**
 * Posição na lista. Com rolagem infinita, a página acompanha a que está à vista. Sem total, mostra só as páginas.
 *   <Pagination page={page} onPageChange={setPage} last={22} perPage={30} total={647} />
 */
export function Pagination({ page = 1, onPageChange, last, perPage, total, className }: { page?: number; onPageChange?: (page: number) => void; last: number; perPage?: number; total?: number; className?: string }) {
  const m = useMessages()
  const number = new Intl.NumberFormat(m.locale)
  const range = () => {
    if (total === undefined || !perPage) return ''
    const from = Math.min((page - 1) * perPage + 1, total)
    const to = Math.min(page * perPage, total)
    return `${number.format(from)}–${number.format(to)} ${m.pagination.of(number.format(total))}`
  }
  const go = (next: number) => onPageChange?.(next)
  const arrow = 'flex h-12 w-12 items-center justify-center border-l border-border transition-colors duration-100 hover:bg-layer-hover disabled:pointer-events-none disabled:text-placeholder disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
  return (
    <nav className={cn('flex h-12 shrink-0 items-center border-t border-border bg-layer pl-[var(--gutter)] text-sm print:!hidden', className)} aria-label={m.pagination.label}>
      <span className="text-muted-foreground">{range()}</span>
      {last > 1 && (
        <div className="ml-auto flex h-full items-center">
          <span className="hidden pr-3 text-muted-foreground sm:block">{m.pagination.page}</span>
          {/* Seletor do próprio navegador: no celular abre a roda nativa e aguenta centenas de páginas */}
          <label className="relative flex h-full items-center">
            <span className="sr-only">{m.pagination.goTo}</span>
            <select
              value={page}
              className="h-full cursor-pointer border-0 bg-transparent bg-none py-0 pl-3 pr-8 text-sm text-foreground hover:bg-layer-hover focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0"
              onChange={(event) => go(Number(event.target.value))}
            >
              {Array.from({ length: last }, (_, index) => <option key={index + 1} value={index + 1} className="bg-popover">{index + 1}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4" aria-hidden="true" />
          </label>
          <span className="pl-1 pr-4 text-muted-foreground">{m.pagination.of(number.format(last))}</span>
          <button type="button" className={arrow} disabled={page <= 1} aria-label={m.pagination.previous} onClick={() => go(page - 1)}><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" className={arrow} disabled={page >= last} aria-label={m.pagination.next} onClick={() => go(page + 1)}><ChevronRight className="h-5 w-5" /></button>
        </div>
      )}
    </nav>
  )
}
