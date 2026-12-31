<script setup>
import { computed, ref } from 'vue'
import { InfiniteScroll, usePage } from '@inertiajs/vue3'
import { useMediaQuery } from '@vueuse/core'
import { useBrowserValue } from '../lib/hydration.js'
import { DataTable } from '../blocks/data-table'
import { Pagination } from '../blocks/pagination'
import { useMessages } from '../lib/messages.js'

/**
 * DataTable com rolagem infinita e paginação juntas, para listas que ocupam a tela (AppLayout flush). Rolar
 * carrega as páginas vizinhas; a barra de baixo mostra a página à vista e permite saltar. A página à vista fica
 * no endereço: recarregar ou voltar devolve o mesmo ponto da lista.
 *
 *   <InfiniteTable :page="projects" data="projects" :columns="columns" :list-key="list.listKey.value"
 *     :loading="list.loading.value" :sort="list.sort.value" @sort="list.sortBy" @go="list.goToPage" />
 *
 * page: a resposta paginada (no Laravel, Inertia::scroll(...->paginate())); data: o nome da prop que a traz.
 * listKey e loading vêm do useServerList. Os demais atributos e slots seguem para o DataTable.
 */
defineOptions({ inheritAttrs: false })
const props = defineProps({
  page: { type: Object, required: true },
  data: { type: String, required: true },
  listKey: { type: Number, default: 0 },
  // Uma lista nova está a caminho
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['go'])

const m = useMessages()
const media = useMediaQuery('(min-width: 1024px)')
const isDesktop = useBrowserValue(() => media.value, false)
const inertia = usePage()
const table = ref(null)
const start = ref(null)
const end = ref(null)

const current = computed(() => {
  const query = (inertia.url ?? '').split('?')[1] ?? ''
  const inUrl = Number(new URLSearchParams(query).get('page') ?? 1)
  return Math.min(Math.max(inUrl || 1, 1), props.page.last_page || 1)
})

// Página já carregada: basta rolar até ela
const go = (target) => {
  const row = table.value?.itemsElement()?.querySelector(`:scope > [data-infinite-scroll-page="${target}"]`)
  if (row) row.scrollIntoView({ block: 'start', behavior: 'smooth' })
  else emit('go', target)
}
</script>

<template>
  <div class="min-h-0 flex-1 lg:overflow-x-auto lg:overflow-y-scroll print:!overflow-visible" :class="!page.data.length && 'flex flex-col'" scroll-region>
    <div ref="start" />
    <DataTable ref="table" v-bind="$attrs" :rows="page.data" :loading="loading" :rows-key="listKey" sticky-header>
      <template v-for="(_, name) in $slots" :key="name" #[name]="slot"><slot :name="name" v-bind="slot ?? {}" /></template>
    </DataTable>
    <!--
      Fica fora da tabela para poder recomeçar a cada lista nova sem recriar os títulos das colunas. Suspensa
      (manual) enquanto a lista nova não chega: senão, rolar pede mais uma página da lista antiga, que chega
      depois e se mistura com a nova.
    -->
    <InfiniteScroll
      v-if="page.data.length"
      :key="`${listKey}-${isDesktop}`"
      :data="data"
      :buffer="600"
      :manual="loading"
      :items-element="() => table?.itemsElement()"
      :start-element="() => start"
      :end-element="() => end"
    >
      <template #default="{ loadingPrevious, loadingNext }">
        <Teleport v-if="loadingPrevious" :to="start">
          <p class="py-4 text-center text-sm text-muted-foreground" role="status">{{ m.inertia.loadingMore }}</p>
        </Teleport>
        <p v-if="loadingNext" class="py-4 text-center text-sm text-muted-foreground" role="status">{{ m.inertia.loadingMore }}</p>
      </template>
    </InfiniteScroll>
    <div ref="end" />
  </div>

  <Pagination
    v-if="page.total"
    class="sticky bottom-10 z-10 lg:static"
    :page="current"
    :last="page.last_page"
    :per-page="page.per_page"
    :total="page.total"
    @go="go"
  />
</template>
