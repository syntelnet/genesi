'use client'
import { forwardRef, Fragment, useEffect, useImperativeHandle, useRef, type ReactNode } from 'react'
import { getCoreRowModel, useReactTable, type SortingState, type Updater } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { reducedMotion } from '@genesi/core/motion'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/select'
import { Skeleton } from '../../components/skeleton'
import { TableCell, TableHead, TableHeader, TableRow } from '../../components/table'
import { useListMotion } from '../../hooks/useListMotion'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

type Key = string | number
type Row = Record<string, unknown>
export type DataColumn = {
  id: string
  label?: string
  sortable?: boolean
  /** Nomes das duas ordens no celular. Padrão: 'A a Z' e 'Z a A' */
  sortLabels?: { asc?: string; desc?: string }
  className?: string
  /** title: abre o cartão no celular; actions: ações da linha (RowActions) */
  role?: 'title' | 'actions'
  /** false: a coluna fica só na tabela; no cartão do celular, o dado vai no título */
  card?: boolean
}
export type DataSort = { id: string; direction: 'asc' | 'desc' } | null
export type DataTableHandle = { itemsElement: () => HTMLElement | null }

// O Select não aceita valor vazio: a ordem natural da lista tem um nome próprio
const DEFAULT_SORT = 'default'
const SORT_ICONS = { none: ChevronsUpDown, ascending: ArrowUp, descending: ArrowDown }

/**
 * Tabela padrão das listas. No celular, cada linha vira um cartão.
 *
 *   <DataTable caption="Clientes" columns={columns} rows={rows} sort={sort} onSort={setSort}
 *     cells={{ name: (row) => <Identity … />, actions: (row, { mobile }) => <RowActions mobile={mobile} … /> }} />
 *
 * sortable: cada clique no título passa por crescente, decrescente e nenhuma ordem (feita no servidor: onSort).
 * cells: o conteúdo de cada coluna, pela chave; sem ele, mostra row[id]. A de role actions recebe mobile, para virar
 * menu nos cartões. Linha que sai da lista (excluída) esmaece e desliza, e as de baixo sobem. Lista nova (busca,
 * ordem) troca de uma vez: as linhas são recriadas pelo rowsKey, e só animam até três saídas juntas. highlight (a
 * chave da linha, com useHighlight) acende em verde a linha recém-salva e a traz para a vista.
 */
export const DataTable = forwardRef<DataTableHandle, {
  columns: DataColumn[]
  rows: Row[]
  caption: string
  /** Texto da lista vazia; para um aviso completo (EmptyState), use empty */
  emptyText?: string
  empty?: ReactNode
  rowKey?: string
  /** Ordenação feita no servidor; null quando não há coluna escolhida */
  sort?: DataSort
  onSort?: (sort: DataSort) => void
  /** Com linhas, elas ficam enquanto a lista nova vem; sem linhas, mostra a espera, nunca o aviso de vazio */
  loading?: boolean
  /** Títulos das colunas (no celular, a barra de ordem) presos no topo de quem rola, a --sticky-top */
  stickyHeader?: boolean
  /** Mudar este valor recria só as linhas. A tabela fica: recriar os títulos perderia o clique e o foco de quem ordena */
  rowsKey?: Key
  highlight?: Key | null
  cells?: Record<string, (row: Row, context: { mobile: boolean }) => ReactNode>
}>(function DataTable({ columns, rows, caption, emptyText, empty, rowKey = 'id', sort = null, onSort, loading = false, stickyHeader = false, rowsKey = 0, highlight = null, cells = {} }, ref) {
  const m = useMessages()
  const desktop = useMediaQuery('(min-width: 1024px)')
  const body = useRef<HTMLElement>(null)
  useImperativeHandle(ref, () => ({ itemsElement: () => body.current }), [])

  // Uma ou outra linha saiu (exclusão): anima. Muitas de uma vez, ou rowsKey novo, é lista nova: troca sem movimento
  const keyOf = (row: Row) => row[rowKey] as Key
  const previous = useRef({ rows, rowsKey })
  const kept = new Set(rows.map(keyOf))
  const fewLeaving = previous.current.rowsKey === rowsKey && previous.current.rows.filter((row) => !kept.has(keyOf(row))).length <= 3
  useEffect(() => {
    previous.current = { rows, rowsKey }
  })
  const { items: shown } = useListMotion(rows, keyOf, { container: body, animate: fewLeaving, move: false })

  const lit = (row: Row) => highlight != null && keyOf(row) === highlight && 'animate-saved'
  useEffect(() => {
    if (highlight == null) return
    let cancelled = false
    ;(async () => {
      // A janela ou o painel que salvou pode estar fechando, com a rolagem da página travada
      for (let tries = 0; document.body.style.overflow === 'hidden' && tries < 20; tries++) await new Promise((resolve) => setTimeout(resolve, 50))
      if (!cancelled) body.current?.querySelector(`[data-key="${highlight}"]`)?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
    })()
    return () => {
      cancelled = true
    }
  }, [highlight])

  const sorting: SortingState = sort ? [{ id: sort.id, desc: sort.direction === 'desc' }] : []
  const table = useReactTable({
    data: rows,
    columns: columns.map((column) => ({ id: column.id, accessorFn: (row: Row) => row[column.id], enableSorting: Boolean(column.sortable), sortDescFirst: false, meta: column })),
    getRowId: (row) => String(keyOf(row)),
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    enableSortingRemoval: true,
    state: { sorting },
    onSortingChange: (updater: Updater<SortingState>) => {
      const [next] = typeof updater === 'function' ? updater(sorting) : updater
      onSort?.(next ? { id: next.id, direction: next.desc ? 'desc' : 'asc' } : null)
    },
  })

  const byRole = (role: DataColumn['role']) => columns.find((column) => column.role === role)
  const details = columns.filter((column) => !column.role && column.card !== false)
  const cell = (column: DataColumn, row: Row, mobile = false) => (cells[column.id] ? cells[column.id](row, { mobile }) : ((row[column.id] as ReactNode) ?? '–'))
  const title = byRole('title')
  const actions = byRole('actions')

  // No celular não há títulos de coluna para tocar: a ordem é escolhida num seletor
  const sortOptions = columns.filter((column) => column.sortable).flatMap((column) =>
    (['asc', 'desc'] as const).map((direction) => ({
      value: `${column.id}:${direction}`,
      label: `${column.label}: ${column.sortLabels?.[direction] ?? { asc: 'A a Z', desc: 'Z a A' }[direction]}`,
    })),
  )
  const sortValue = sort ? `${sort.id}:${sort.direction}` : DEFAULT_SORT
  const chooseSort = (value: string) => {
    const [id, direction] = value.split(':')
    onSort?.(value === DEFAULT_SORT ? null : { id, direction: direction as 'asc' | 'desc' })
  }
  const ariaSort = (id: string) => (sort?.id !== id ? 'none' : sort.direction === 'desc' ? 'descending' : 'ascending')

  return (
    <div className={cn('relative', !rows.length && 'flex flex-1 flex-col')} aria-busy={loading}>
      {loading && <div className="sticky top-[var(--sticky-top,0px)] z-20 h-0"><div className="loading-bar h-0.5" /></div>}

      {/* Ainda não se sabe se há linhas: dizer que a lista está vazia seria mentira. Depois, o aviso (EmptyState) ocupa a altura que sobra */}
      {loading && !rows.length ? (
        <div className="px-[var(--gutter)] py-4">
          <Skeleton lines={6} />
          <p className="sr-only" role="status">{m.common.loading}</p>
        </div>
      ) : !rows.length ? (
        <div className="flex flex-1 flex-col">
          {empty ?? <p className="px-[var(--gutter)] py-12 text-center text-sm text-muted-foreground">{emptyText ?? m.dataTable.empty}</p>}
        </div>
      ) : desktop ? (
        <table className="w-full text-sm">
          <caption className="sr-only">{caption}</caption>
          <TableHeader className={cn(stickyHeader && 'sticky top-[var(--sticky-top,0px)] z-10')}>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => {
                  const meta = header.column.columnDef.meta as DataColumn
                  const canSort = header.column.getCanSort()
                  const state = ariaSort(header.column.id)
                  const Icon = SORT_ICONS[state]
                  return (
                    <TableHead key={header.id} className={cn('group/head first:pl-[var(--gutter)]', meta.className, canSort && 'p-0 first:pl-0')} aria-sort={canSort ? state : undefined}>
                      {meta.role === 'actions' ? (
                        <span className={cn('block text-right', !meta.label && 'sr-only')}>{meta.label || m.dataTable.actions}</span>
                      ) : canSort ? (
                        <button
                          type="button"
                          className="group flex h-12 w-full items-center gap-2 px-4 group-first/head:pl-[var(--gutter)] transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                          onClick={() => header.column.toggleSorting()}
                        >
                          {meta.label}
                          <Icon className={cn('h-4 w-4 shrink-0', state === 'none' && 'text-placeholder group-hover:text-foreground')} aria-hidden="true" />
                        </button>
                      ) : meta.label}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <tbody key={rowsKey} ref={body as React.RefObject<HTMLTableSectionElement>} className="[&_tr:last-child]:border-b">
            {shown.map((row) => (
              <TableRow key={keyOf(row)} data-key={keyOf(row)} className={cn(lit(row))}>
                {columns.map((column) => <TableCell key={column.id} className={cn('px-4 py-3 first:pl-[var(--gutter)]', column.className)}>{cell(column, row)}</TableCell>)}
              </TableRow>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          {/* A barra inteira é o botão: o nome vem do aria-label, e a ordem escolhida é o valor */}
          {sortOptions.length > 0 && (
            <Select value={sortValue} onValueChange={chooseSort} sideOffset={-4} collisionPadding={0}>
              <SelectTrigger
                aria-label={m.dataTable.order}
                className={cn('h-12 gap-3 rounded-none border-0 border-b border-border bg-background py-0 pl-[var(--gutter)] pr-4 text-sm focus:border-border print:!hidden', stickyHeader && 'sticky top-[var(--sticky-top,0px)] z-10')}
              >
                <span className="shrink-0 text-muted-foreground">{m.dataTable.order}</span>
                <span className="min-w-0 flex-1 truncate text-start"><SelectValue /></span>
              </SelectTrigger>
              {/* A barra ocupa a largura toda: a lista abre colada embaixo */}
              <SelectContent>
                <SelectItem value={DEFAULT_SORT} className="py-3 pl-[var(--gutter)]">{m.dataTable.defaultOrder}</SelectItem>
                {sortOptions.map((option) => <SelectItem key={option.value} value={option.value} className="py-3 pl-[var(--gutter)]">{option.label}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          {/* scroll-mt: ao saltar de página, a linha não fica escondida atrás do cabeçalho e da barra de ordem */}
          <ul key={rowsKey} ref={body as React.RefObject<HTMLUListElement>} aria-label={caption} className="[&>li]:scroll-mt-[calc(var(--sticky-top,0px)+3rem)]">
            {shown.map((row) => (
              <li key={keyOf(row)} data-key={keyOf(row)} className={cn('border-b border-border px-[var(--gutter)] py-4', lit(row))}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">{title && (cells[title.id] ? cells[title.id](row, { mobile: true }) : (row[title.id] as ReactNode))}</div>
                  {actions && cells[actions.id]?.(row, { mobile: true })}
                </div>
                <dl className="mt-3 grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
                  {details.map((column) => (
                    <Fragment key={column.id}>
                      <dt className="text-muted-foreground">{column.label}</dt>
                      <dd className="min-w-0">{cell(column, row, true)}</dd>
                    </Fragment>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
})
