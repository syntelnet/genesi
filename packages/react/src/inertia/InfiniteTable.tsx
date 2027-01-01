'use client'
import { useMemo, useRef, type ComponentProps } from 'react'
import { createPortal } from 'react-dom'
import { InfiniteScroll, usePage } from '@inertiajs/react'
import { DataTable, type DataTableHandle } from '../blocks/data-table'
import { Pagination } from '../blocks/pagination'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useMessages } from '../lib/messages'
import { cn } from '../lib/utils'

export type PaginatedPage = { data: Record<string, unknown>[]; total: number; per_page: number; last_page: number; current_page?: number }

/**
 * DataTable com rolagem infinita e paginação juntas, para listas que ocupam a tela (AppLayout flush). Rolar carrega
 * as páginas vizinhas; a barra de baixo mostra a página à vista e permite saltar. A página à vista fica no
 * endereço: recarregar ou voltar devolve o mesmo ponto da lista.
 *
 *   <InfiniteTable page={projects} data="projects" columns={columns} caption="Projetos" listKey={list.listKey}
 *     loading={list.loading} sort={list.sort} onSort={list.sortBy} onGo={list.goToPage} />
 *
 * page: a resposta paginada (no Laravel, Inertia::scroll(...->paginate())); data: o nome da prop que a traz.
 * listKey e loading vêm do useServerList. As demais propriedades (columns, cells, caption) seguem para o DataTable.
 */
export function InfiniteTable({ page, data, listKey = 0, loading = false, onGo, ...table }: Omit<ComponentProps<typeof DataTable>, 'rows' | 'loading' | 'rowsKey' | 'stickyHeader' | 'ref'> & {
  page: PaginatedPage
  data: string
  listKey?: number
  /** Uma lista nova está a caminho */
  loading?: boolean
  /** Salto para uma página ainda não carregada */
  onGo?: (page: number) => void
}) {
  const m = useMessages()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const inertia = usePage()
  const tableRef = useRef<DataTableHandle>(null)
  const start = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  // O corpo da tabela (ou a lista, no celular), onde as páginas novas entram
  const items = useMemo(() => ({ get current() { return tableRef.current?.itemsElement() ?? null } }), [])

  const query = (inertia.url ?? '').split('?')[1] ?? ''
  const inUrl = Number(new URLSearchParams(query).get('page') ?? 1)
  const current = Math.min(Math.max(inUrl || 1, 1), page.last_page || 1)

  // Página já carregada: basta rolar até ela
  const go = (target: number) => {
    const row = tableRef.current?.itemsElement()?.querySelector(`:scope > [data-infinite-scroll-page="${target}"]`)
    if (row) row.scrollIntoView({ block: 'start', behavior: 'smooth' })
    else onGo?.(target)
  }

  const loadingMore = <p className="py-4 text-center text-sm text-muted-foreground" role="status">{m.inertia.loadingMore}</p>

  return (
    <>
      <div className={cn('min-h-0 flex-1 lg:overflow-x-auto lg:overflow-y-scroll print:!overflow-visible', !page.data.length && 'flex flex-col')} scroll-region="">
        <div ref={start} />
        <DataTable ref={tableRef} {...table} rows={page.data} loading={loading} rowsKey={listKey} stickyHeader />
        {/*
          Fica fora da tabela para poder recomeçar a cada lista nova sem recriar os títulos das colunas. Suspensa
          (manual) enquanto a lista nova não chega: senão, rolar pede mais uma página da lista antiga, que chega
          depois e se mistura com a nova.
        */}
        {page.data.length > 0 && (
          <InfiniteScroll key={`${listKey}-${isDesktop}`} data={data} buffer={600} manual={loading} itemsElement={items} startElement={start} endElement={end}>
            {({ loadingPrevious, loadingNext }) => (
              <>
                {loadingPrevious && start.current && createPortal(loadingMore, start.current)}
                {loadingNext && loadingMore}
              </>
            )}
          </InfiniteScroll>
        )}
        <div ref={end} />
      </div>

      {page.total > 0 && (
        <Pagination className="sticky bottom-10 z-10 lg:static" page={current} last={page.last_page} perPage={page.per_page} total={page.total} onPageChange={go} />
      )}
    </>
  )
}
