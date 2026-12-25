import { computed, onScopeDispose, reactive, ref, watch } from 'vue'
import { router } from '@inertiajs/vue3'
import { toast } from '../components/toast'
import { useMessages } from '../lib/messages.js'

const TYPING_PAUSE_MS = 300

/**
 * Lista filtrada, ordenada e paginada no servidor, pelas visitas do Inertia.
 *
 *   const list = useServerList({
 *     url: '/projetos',                         // ou () => route('projects.index')
 *     defaults: { search: '', status: 'all' }, // valor de cada filtro quando não está em uso
 *     applied: () => props.filters,            // filtros e ordem que o servidor usou
 *     list: 'projects',                        // prop com a lista paginada (Inertia::scroll)
 *     only: ['counts'],                        // outras props que a busca atualiza
 *   })
 *   <SearchInput v-model="list.filters.search" />
 *   <InfiniteTable :page="projects" data="projects" :sort="list.sort.value" :loading="list.loading.value"
 *     :list-key="list.listKey.value" @sort="list.sortBy" @go="list.goToPage" />
 *
 * Digitar espera uma pausa curta; ordenar e trocar de página vão na hora. Só vai para o endereço o que foge do
 * padrão. Uma busca nova cancela a anterior, e a resposta de uma busca nunca mexe no que a pessoa está digitando.
 * Sem resposta do servidor, a ordem volta à das linhas na tela e aparece um aviso.
 */
export function useServerList({ url, defaults, applied, list, only = [] }) {
  const m = useMessages()
  const target = () => (typeof url === 'function' ? url() : url)
  // Vazio é "nenhuma coluna": vale a ordem natural da lista, definida no servidor
  const noOrder = { sort: '', direction: '' }

  const read = (base) =>
    Object.fromEntries(
      Object.entries(base).map(([key, fallback]) => {
        const value = applied()?.[key]
        if (value === undefined || value === null || value === '') return [key, fallback]
        if (typeof fallback === 'boolean') return [key, value === true || value === '1' || value === 1]
        if (typeof fallback === 'number') return [key, Number(value)]
        return [key, String(value)]
      }),
    )

  // Sem os espaços das pontas: o espaço de quem ainda vai digitar a próxima palavra não é uma busca nova
  const changed = (values, base) =>
    Object.fromEntries(
      Object.entries(values)
        .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
        .filter(([key, value]) => value !== base[key] && value !== '')
        .map(([key, value]) => [key, value === true ? 1 : value]),
    )
  const toParams = (filterValues, orderValues) => ({ ...changed(filterValues, defaults), ...changed(orderValues, noOrder) })
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

  const filters = reactive(read(defaults))
  const order = reactive(read(noOrder))
  // Muda quando a lista recomeça (filtro, ordem ou salto de página), para a rolagem recomeçar junto
  const listKey = ref(0)
  const waiting = ref(false)
  const fetching = ref(false)
  const loading = computed(() => waiting.value || fetching.value)

  const filterParams = computed(() => changed(filters, defaults))
  const params = computed(() => toParams(filters, order))
  const appliedParams = () => toParams(read(defaults), read(noOrder))

  let timer
  let lastVisit = 0
  let sent = params.value

  const visit = (data, options) => {
    clearTimeout(timer)
    const id = ++lastVisit
    let answered = false
    sent = params.value
    waiting.value = false
    fetching.value = true
    // Uma página ainda a caminho pertence à lista anterior e não pode entrar na nova
    router.cancelAll({ async: true, sync: false, prefetch: false })
    router.get(target(), data, {
      only: [list, ...only],
      reset: [list],
      preserveState: true,
      ...options,
      onSuccess: () => {
        answered = true
        for (const kind of ['data', 'elements']) router.remember(null, `inertia:infinite-scroll-${kind}:${list}`)
        listKey.value++
      },
      onFinish: ({ cancelled, interrupted } = {}) => {
        // Uma busca nova cancela a anterior; só a última conta
        if (id !== lastVisit) return
        fetching.value = false
        if (answered || cancelled || interrupted) return
        // Sem resposta, a seta da coluna volta a mostrar a ordem das linhas que estão na tela
        Object.assign(order, read(noOrder))
        sent = appliedParams()
        toast({ variant: 'destructive', title: m.inertia.listFailed })
      },
    })
  }
  const search = () => visit(params.value, { replace: true })

  // Espera a pausa na digitação
  watch(filters, () => {
    clearTimeout(timer)
    waiting.value = !same(params.value, sent)
    if (waiting.value) timer = setTimeout(search, TYPING_PAUSE_MS)
  })

  // Quem digita e logo sai da tela não pode ser trazido de volta por uma busca atrasada
  onScopeDispose(() => clearTimeout(timer))

  // Só acompanha o servidor quando ele mostra algo diferente do que foi pedido daqui (link, valor recusado)
  watch(applied, () => {
    if (waiting.value || same(appliedParams(), sent)) return
    Object.assign(filters, read(defaults))
    Object.assign(order, read(noOrder))
    sent = params.value
  })

  return {
    filters,
    sort: computed(() => (order.sort ? { id: order.sort, direction: order.direction } : null)),
    loading,
    listKey,
    filterParams,
    params,
    goToPage: (page) => visit({ ...params.value, page }),
    // Um clique não precisa esperar pausa nenhuma
    sortBy: (next) => {
      Object.assign(order, next ? { sort: next.id, direction: next.direction } : noOrder)
      search()
    },
    reset: (key) => (key ? (filters[key] = defaults[key]) : Object.assign(filters, defaults)),
  }
}
