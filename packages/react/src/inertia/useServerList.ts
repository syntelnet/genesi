'use client'
import { useEffect, useRef, useState } from 'react'
import { router } from '@inertiajs/react'
import type { DataSort } from '../blocks/data-table'
import { toast } from '../components/toast'
import { useMessages } from '../lib/messages'

const TYPING_PAUSE_MS = 300

type Value = string | number | boolean
type Order = { sort: string; direction: string }
// Vazio é "nenhuma coluna": vale a ordem natural da lista, definida no servidor
const NO_ORDER: Order = { sort: '', direction: '' }

/** Os valores que o servidor usou, no tipo de cada padrão; o que falta fica no padrão */
const read = <T extends Record<string, Value>>(base: T, applied: Record<string, unknown> | null | undefined): T =>
  Object.fromEntries(
    Object.entries(base).map(([key, fallback]) => {
      const value = applied?.[key]
      if (value === undefined || value === null || value === '') return [key, fallback]
      if (typeof fallback === 'boolean') return [key, value === true || value === '1' || value === 1]
      if (typeof fallback === 'number') return [key, Number(value)]
      return [key, String(value)]
    }),
  ) as T

// Sem os espaços das pontas: o espaço de quem ainda vai digitar a próxima palavra não é uma busca nova
const changed = (values: Record<string, Value>, base: Record<string, Value>) =>
  Object.fromEntries(
    Object.entries(values)
      .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value] as const)
      .filter(([key, value]) => value !== base[key] && value !== '')
      .map(([key, value]) => [key, value === true ? 1 : value]),
  ) as Record<string, string | number | false>
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Lista filtrada, ordenada e paginada no servidor, pelas visitas do Inertia.
 *
 *   const list = useServerList({
 *     url: '/projetos',                         // ou () => route('projects.index')
 *     defaults: { search: '', status: 'all' }, // valor de cada filtro quando não está em uso
 *     applied: filters,                        // filtros e ordem que o servidor usou (prop da página)
 *     list: 'projects',                        // prop com a lista paginada (Inertia::scroll)
 *     only: ['counts'],                        // outras props que a busca atualiza
 *   })
 *   <SearchInput value={list.filters.search} onValueChange={(value) => list.setFilter('search', value)} />
 *   <InfiniteTable page={projects} data="projects" sort={list.sort} loading={list.loading}
 *     listKey={list.listKey} onSort={list.sortBy} onGo={list.goToPage} />
 *
 * Digitar espera uma pausa curta; ordenar e trocar de página vão na hora. Só vai para o endereço o que foge do
 * padrão. Uma busca nova cancela a anterior, e a resposta de uma busca nunca mexe no que a pessoa está digitando.
 * Sem resposta do servidor, a ordem volta à das linhas na tela e aparece um aviso.
 */
export function useServerList<T extends Record<string, Value>>({ url, defaults, applied, list, only = [] }: {
  url: string | (() => string)
  defaults: T
  applied: Record<string, unknown> | null | undefined
  list: string
  only?: string[]
}) {
  const m = useMessages()
  const target = () => (typeof url === 'function' ? url() : url)

  const [filters, setFilters] = useState(() => read(defaults, applied))
  const [order, setOrder] = useState(() => read(NO_ORDER, applied))
  // Os valores de agora, para o que roda depois (pausa da digitação, resposta do servidor)
  const current = useRef({ filters, order, defaults, applied })
  current.current.defaults = defaults
  current.current.applied = applied
  const toParams = (filterValues: Record<string, Value>, orderValues: Order) => ({ ...changed(filterValues, current.current.defaults), ...changed(orderValues, NO_ORDER) })
  const paramsNow = () => toParams(current.current.filters, current.current.order)
  const appliedParams = () => toParams(read(current.current.defaults, current.current.applied), read(NO_ORDER, current.current.applied))

  // Muda quando a lista recomeça (filtro, ordem ou salto de página), para a rolagem recomeçar junto
  const [listKey, setListKey] = useState(0)
  const [waiting, setWaitingState] = useState(false)
  const waitingRef = useRef(false)
  const setWaiting = (value: boolean) => {
    waitingRef.current = value
    setWaitingState(value)
  }
  const [fetching, setFetching] = useState(false)

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const lastVisit = useRef(0)
  const sent = useRef<Record<string, unknown>>(paramsNow())

  const visit = (data: Record<string, unknown>, options: { replace?: boolean } = {}) => {
    clearTimeout(timer.current)
    const id = ++lastVisit.current
    let answered = false
    sent.current = paramsNow()
    setWaiting(false)
    setFetching(true)
    // Uma página ainda a caminho pertence à lista anterior e não pode entrar na nova
    router.cancelAll({ async: true, sync: false, prefetch: false })
    router.get(target(), data as Record<string, string>, {
      only: [list, ...only],
      reset: [list],
      preserveState: true,
      ...options,
      onSuccess: () => {
        answered = true
        for (const kind of ['data', 'elements']) router.remember(null, `inertia:infinite-scroll-${kind}:${list}`)
        setListKey((key) => key + 1)
      },
      onFinish: (visit) => {
        // Uma busca nova cancela a anterior; só a última conta
        if (id !== lastVisit.current) return
        setFetching(false)
        if (answered || visit?.cancelled || visit?.interrupted) return
        // Sem resposta, a seta da coluna volta a mostrar a ordem das linhas que estão na tela
        const restored = read(NO_ORDER, current.current.applied)
        current.current.order = restored
        setOrder(restored)
        sent.current = appliedParams()
        toast({ variant: 'destructive', title: m.inertia.listFailed })
      },
    })
  }
  const search = () => visit(paramsNow(), { replace: true })

  // Filtro mudou: espera a pausa na digitação
  const updateFilters = (next: T) => {
    current.current.filters = next
    setFilters(next)
    clearTimeout(timer.current)
    setWaiting(!same(paramsNow(), sent.current))
    if (waitingRef.current) timer.current = setTimeout(search, TYPING_PAUSE_MS)
  }

  // Quem digita e logo sai da tela não pode ser trazido de volta por uma busca atrasada
  useEffect(() => () => clearTimeout(timer.current), [])

  // Só acompanha o servidor quando ele mostra algo diferente do que foi pedido daqui (link, valor recusado)
  const appliedKey = JSON.stringify(applied ?? null)
  const firstApplied = useRef(true)
  useEffect(() => {
    if (firstApplied.current) {
      firstApplied.current = false
      return
    }
    if (waitingRef.current || same(appliedParams(), sent.current)) return
    const nextFilters = read(current.current.defaults, current.current.applied)
    const nextOrder = read(NO_ORDER, current.current.applied)
    current.current.filters = nextFilters
    current.current.order = nextOrder
    setFilters(nextFilters)
    setOrder(nextOrder)
    sent.current = paramsNow()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedKey])

  const sort: DataSort = order.sort ? { id: order.sort, direction: order.direction as 'asc' | 'desc' } : null

  return {
    filters,
    setFilter: <K extends keyof T>(key: K, value: T[K]) => updateFilters({ ...current.current.filters, [key]: value }),
    sort,
    loading: waiting || fetching,
    listKey,
    filterParams: changed(filters, defaults),
    params: toParams(filters, order),
    goToPage: (page: number) => visit({ ...paramsNow(), page }),
    // Um clique não precisa esperar pausa nenhuma
    sortBy: (next: DataSort) => {
      const nextOrder = next ? { sort: next.id, direction: next.direction } : NO_ORDER
      current.current.order = nextOrder
      setOrder(nextOrder)
      search()
    },
    reset: (key?: keyof T) => updateFilters(key ? { ...current.current.filters, [key]: defaults[key] } : { ...defaults }),
  }
}
