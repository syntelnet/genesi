<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useBrowserValue } from '../../lib/hydration.js'
import { rowSortingFeature, tableFeatures, useTable } from '@tanstack/vue-table'
import { ArrowDown, ArrowUp, ChevronsUpDown } from '@lucide/vue'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/select'
import { Skeleton } from '../../components/skeleton'
import { TableCell, TableHead, TableHeader, TableRow } from '../../components/table'
import { leaveItem, reducedMotion } from '@genesi/core/motion'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Tabela padrão das listas. No celular, cada linha vira um cartão.
 *
 * columns: [{ id, label, sortable, sortLabels, class, role, card }]
 * sortable: cada clique no título passa por crescente, decrescente e nenhuma ordem
 * sortLabels: { asc, desc }, nomes das duas ordens no celular. Padrão: 'A a Z' e 'Z a A'
 * role 'title' → abre o cartão no celular
 * role 'actions' → ações da linha (RowActions); o slot recebe `mobile` para virar menu nos cartões
 * card: false → a coluna fica só na tabela; no cartão do celular, o dado vai no título (ex.: o número da linha)
 * Conteúdo da célula: slot "cell-<id>" recebe { row }. Sem slot, mostra row[id].
 * Linha que sai da lista (excluída) esmaece e desliza, e as de baixo sobem. Lista nova (busca, ordem)
 * troca de uma vez, sem animação: as linhas são recriadas pelo rowsKey, e só animam até três saídas juntas.
 * `highlight` (a chave da linha, com useHighlight) acende em verde a linha recém-salva e a traz para a vista.
 */
const props = defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  // Texto da lista vazia; para um aviso completo (EmptyState), use o slot #empty
  emptyText: { type: String, default: message('dataTable.empty') },
  rowKey: { type: String, default: 'id' },
  // { id, direction } da ordenação feita no servidor; null quando não há coluna escolhida
  sort: { type: Object, default: null },
  // Com linhas, elas ficam enquanto a lista nova vem; sem linhas, mostra a espera, nunca o aviso de vazio
  loading: { type: Boolean, default: false },
  caption: { type: String, required: true },
  // Títulos das colunas (no celular, a barra de ordem) presos no topo de quem rola.
  // A distância do topo vem de --sticky-top: no celular, a altura do cabeçalho fixo do app
  stickyHeader: { type: Boolean, default: false },
  // Mudar este valor recria só as linhas. A tabela fica: recriar os títulos perderia o clique e o foco de quem ordena
  rowsKey: { type: [String, Number], default: 0 },
  highlight: { type: [String, Number], default: null },
})
const emit = defineEmits(['sort'])

// Elemento que contém as linhas, para a rolagem infinita
const rowsElement = ref(null)
defineExpose({ itemsElement: () => rowsElement.value?.$el ?? rowsElement.value })

const media = useMediaQuery('(min-width: 1024px)')
const isDesktop = useBrowserValue(() => media.value, false)

// Uma ou outra linha saiu (exclusão): anima. Muitas de uma vez é lista nova: troca sem movimento
let fewLeaving = false
watch(
  () => props.rows,
  (next, previous) => {
    const kept = new Set(next.map((row) => row[props.rowKey]))
    fewLeaving = (previous ?? []).filter((row) => !kept.has(row[props.rowKey])).length <= 3
  },
  { flush: 'pre' },
)
const leave = (el, done) => (fewLeaving ? leaveItem(el, done) : done())

const lit = (row) => props.highlight != null && row[props.rowKey] === props.highlight && 'animate-saved'
watch(
  () => props.highlight,
  async (key) => {
    if (key == null) return
    await nextTick()
    // A janela ou o painel que salvou pode estar fechando, com a rolagem da página travada
    for (let tries = 0; document.body.style.overflow === 'hidden' && tries < 20; tries++) await new Promise((resolve) => setTimeout(resolve, 50))
    const rows = rowsElement.value?.$el ?? rowsElement.value
    rows?.querySelector(`[data-key="${key}"]`)?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
  },
)

const sorting = computed(() => (props.sort ? [{ id: props.sort.id, desc: props.sort.direction === 'desc' }] : []))

const table = useTable({
  features: tableFeatures({ rowSortingFeature }),
  data: computed(() => props.rows),
  columns: computed(() =>
    props.columns.map((column) => ({
      id: column.id,
      accessorFn: (row) => row[column.id],
      enableSorting: Boolean(column.sortable),
      sortDescFirst: false,
      meta: column,
    })),
  ),
  getRowId: (row) => String(row[props.rowKey]),
  manualSorting: true,
  enableSortingRemoval: true,
  state: computed(() => ({ sorting: sorting.value })),
  onSortingChange: (updater) => {
    const [next] = typeof updater === 'function' ? updater(sorting.value) : updater
    emit('sort', next ? { id: next.id, direction: next.desc ? 'desc' : 'asc' } : null)
  },
})

const byRole = (role) => props.columns.find((column) => column.role === role)
const details = computed(() => props.columns.filter((column) => !column.role && column.card !== false))

// No celular não há títulos de coluna para tocar: a ordem é escolhida num seletor
const sortOptions = computed(() =>
  props.columns.filter((column) => column.sortable).flatMap((column) =>
    ['asc', 'desc'].map((direction) => ({
      value: `${column.id}:${direction}`,
      label: `${column.label}: ${column.sortLabels?.[direction] ?? { asc: 'A a Z', desc: 'Z a A' }[direction]}`,
    })),
  ),
)
// O Select não aceita valor vazio: a ordem natural da lista tem um nome próprio
const DEFAULT_SORT = 'default'
const sortValue = computed(() => (props.sort ? `${props.sort.id}:${props.sort.direction}` : DEFAULT_SORT))
const chooseSort = (value) => {
  const [id, direction] = value.split(':')
  emit('sort', value === DEFAULT_SORT ? null : { id, direction })
}

const ariaSort = (id) => {
  if (props.sort?.id !== id) return 'none'
  return props.sort.direction === 'desc' ? 'descending' : 'ascending'
}
</script>

<template>
  <div class="relative" :class="!rows.length && 'flex flex-1 flex-col'" :aria-busy="loading">
    <div v-if="loading" class="sticky top-[var(--sticky-top,0px)] z-20 h-0"><div class="loading-bar h-0.5" /></div>

    <!-- Ainda não se sabe se há linhas: dizer que a lista está vazia seria mentira -->
    <div v-if="loading && !rows.length" class="px-[var(--gutter)] py-4">
      <Skeleton :lines="6" />
      <p class="sr-only" role="status">{{ m.common.loading }}</p>
    </div>

    <!-- Lista vazia: o aviso (EmptyState) ocupa a altura que sobra -->
    <div v-else-if="!rows.length" class="flex flex-1 flex-col">
      <slot name="empty">
        <p class="px-[var(--gutter)] py-12 text-center text-sm text-muted-foreground">{{ emptyText }}</p>
      </slot>
    </div>

    <table v-else-if="isDesktop" class="w-full text-sm">
      <caption class="sr-only">{{ caption }}</caption>
      <TableHeader :class="stickyHeader && 'sticky top-[var(--sticky-top,0px)] z-10'">
        <TableRow v-for="group in table.getHeaderGroups()" :key="group.id" class="hover:bg-transparent">
          <TableHead
            v-for="header in group.headers"
            :key="header.id"
            :class="['group/head first:pl-[var(--gutter)]', header.column.columnDef.meta.class, header.column.getCanSort() && 'p-0 first:pl-0']"
            :aria-sort="header.column.getCanSort() ? ariaSort(header.column.id) : undefined"
          >
            <span v-if="header.column.columnDef.meta.role === 'actions'" class="block text-right" :class="!header.column.columnDef.meta.label && 'sr-only'">
              {{ header.column.columnDef.meta.label || m.dataTable.actions }}
            </span>
            <button
              v-else-if="header.column.getCanSort()"
              type="button"
              class="group flex h-12 w-full items-center gap-2 px-4 group-first/head:pl-[var(--gutter)] transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              @click="header.column.toggleSorting()"
            >
              {{ header.column.columnDef.meta.label }}
              <component
                :is="{ none: ChevronsUpDown, ascending: ArrowUp, descending: ArrowDown }[ariaSort(header.column.id)]"
                class="h-4 w-4 shrink-0"
                :class="ariaSort(header.column.id) === 'none' && 'text-placeholder group-hover:text-foreground'"
                aria-hidden="true"
              />
            </button>
            <template v-else>{{ header.column.columnDef.meta.label }}</template>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TransitionGroup :key="rowsKey" ref="rowsElement" tag="tbody" :css="false" class="[&_tr:last-child]:border-b" @leave="leave">
        <TableRow v-for="row in table.getRowModel().rows" :key="row.id" :data-key="row.original[rowKey]" :class="lit(row.original)">
          <TableCell v-for="cell in row.getAllCells()" :key="cell.id" :class="['px-4 py-3 first:pl-[var(--gutter)]', cell.column.columnDef.meta.class]">
            <slot :name="`cell-${cell.column.id}`" :row="row.original">{{ cell.getValue() ?? '–' }}</slot>
          </TableCell>
        </TableRow>
      </TransitionGroup>
    </table>

    <template v-else>
      <!-- A barra inteira é o botão. Combobox não tira o nome do texto de dentro: o nome vem do aria-label, e a ordem escolhida é o valor -->
      <Select v-if="sortOptions.length" :model-value="sortValue" @update:model-value="chooseSort">
        <SelectTrigger
          :aria-label="m.dataTable.order"
          class="h-12 gap-3 rounded-none border-0 border-b border-border bg-background py-0 pl-[var(--gutter)] pr-4 text-sm focus:border-border print:!hidden"
          :class="stickyHeader && 'sticky top-[var(--sticky-top,0px)] z-10'"
        >
          <span class="shrink-0 text-muted-foreground">{{ m.dataTable.order }}</span>
          <span class="min-w-0 flex-1 truncate text-start"><SelectValue /></span>
        </SelectTrigger>
        <!-- A barra ocupa a largura toda: a lista abre colada embaixo, sem a folga das bordas que a empurraria para fora -->
        <SelectContent :collision-padding="0" :side-offset="-4">
          <SelectItem :value="DEFAULT_SORT" class="py-3 pl-[var(--gutter)]">{{ m.dataTable.defaultOrder }}</SelectItem>
          <SelectItem v-for="option in sortOptions" :key="option.value" :value="option.value" class="py-3 pl-[var(--gutter)]">{{ option.label }}</SelectItem>
        </SelectContent>
      </Select>
      <!-- scroll-mt: ao saltar de página, a linha não fica escondida atrás do cabeçalho e da barra de ordem -->
      <TransitionGroup :key="rowsKey" ref="rowsElement" tag="ul" :css="false" :aria-label="caption" class="[&>li]:scroll-mt-[calc(var(--sticky-top,0px)+3rem)]" @leave="leave">
        <li v-for="row in rows" :key="row[rowKey]" :data-key="row[rowKey]" class="border-b border-border px-[var(--gutter)] py-4" :class="lit(row)">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <slot v-if="byRole('title')" :name="`cell-${byRole('title').id}`" :row="row">{{ row[byRole('title').id] }}</slot>
            </div>
            <slot v-if="byRole('actions')" :name="`cell-${byRole('actions').id}`" :row="row" :mobile="true" />
          </div>
          <dl class="mt-3 grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
            <template v-for="column in details" :key="column.id">
              <dt class="text-muted-foreground">{{ column.label }}</dt>
              <dd class="min-w-0"><slot :name="`cell-${column.id}`" :row="row">{{ row[column.id] ?? '–' }}</slot></dd>
            </template>
          </dl>
        </li>
      </TransitionGroup>
    </template>
  </div>
</template>
