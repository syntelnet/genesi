import { computed, ref } from 'vue'
import { EllipsisVertical, Download, Plus } from '@lucide/vue'
import DataTable from './DataTable.vue'
import ListToolbar from '../list-toolbar/ListToolbar.vue'
import Pagination from '../pagination/Pagination.vue'
import StatusIndicator from '../status-indicator/StatusIndicator.vue'
import { Button } from '../../components/button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Registros com as mesmas colunas, para comparar, ordenar e agir em cada linha. No celular, cada linha vira um cartão.',
  avoid: 'Para poucos itens com ordem manual, `SortableList`. Para pares nome e valor de um item só, `DetailList`. Lista vazia ou busca sem resultado, `EmptyState`.',
  keyboard: [
    ['Tab', 'Passa pelos títulos que ordenam e pelas ações de cada linha'],
    ['Enter', 'Ordena pela coluna (crescente, decrescente, nenhuma)'],
  ],
  content: 'Títulos de coluna curtos, sem ponto. Números alinhados à direita, com o mesmo formato em todas as linhas. Ações da linha com verbo e, no leitor de tela, o nome do item.',
}

export default {
  id: 'padrões-lista',
  title: 'Padrões e exemplos/Listas e filtros/Lista',
  tags: ['stable'],
  component: DataTable,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      description: {
        component:
          'Lista completa: `ListToolbar`, `DataTable` e `Pagination`. No celular, cada linha vira um cartão. Coluna com `card: false` fica só na tabela (no cartão, o dado vai no título). Com muitas linhas, busca, filtro e ordem ficam no servidor, que devolve a página pedida. Na primeira carga, `loading` mostra a espera; o aviso de vazio só aparece quando a busca termina sem nada.',
      },
    },
  },
}

const columns = [
  { id: 'name', label: 'Cliente', sortable: true, role: 'title' },
  { id: 'city', label: 'Cidade', sortable: true },
  { id: 'status', label: 'Situação' },
  { id: 'created_at', label: 'Cadastro', sortable: true, sortLabels: { asc: 'mais antigo primeiro', desc: 'mais recente primeiro' } },
  { id: 'actions', role: 'actions', class: 'w-12 px-0' },
]
const rows = [
  { id: 1, name: 'Acme Co.', city: 'Curitiba/PR', status: 'success', created_at: '2027-01-08' },
  { id: 2, name: 'Vale Engenharia', city: 'Santos/SP', status: 'warning', created_at: '2026-12-20' },
  { id: 3, name: 'Norte Logística', city: 'Recife/PE', status: 'neutral', created_at: '2027-01-11' },
]
const labels = { success: 'Ativo', warning: 'Pendente', neutral: 'Inativo' }

const render = ({ data, loading, highlight = null }) => () => ({
  components: { DataTable, ListToolbar, Pagination, StatusIndicator, Button, EllipsisVertical, Plus },
  setup: () => {
    const sort = ref(null)
    // Nas telas quem ordena é o servidor; aqui a história faz o papel dele
    const sorted = computed(() => {
      if (!sort.value) return data
      const { id, direction } = sort.value
      return [...data].sort((a, b) => a[id].localeCompare(b[id], 'pt-BR') * (direction === 'desc' ? -1 : 1))
    })
    return {
      columns, labels, rows: sorted, loading, sort, highlight, day: (value) => value.split('-').reverse().join('/'),
      search: ref(''), current: ref(2),
      actions: [{ label: 'Exportar planilha', icon: Download, onSelect: () => {} }],
      active: [{ key: 'state', label: 'Estado: São Paulo' }],
    }
  },
  template: `<ListToolbar v-model:search="search" search-label="Buscar cliente" :actions="actions" :active-filters="active">
      <template #filters><p class="text-sm text-muted-foreground">Campos de filtro entram aqui.</p></template>
      <template #primary><Button size="lg">Cadastrar cliente <Plus class="ml-4" /></Button></template>
    </ListToolbar>
    <DataTable caption="Clientes" :columns="columns" :rows="rows" :sort="sort" :loading="loading" :highlight="highlight" @sort="sort = $event">
      <template #cell-name="{ row }"><span class="font-medium">{{ row.name }}</span></template>
      <template #cell-status="{ row }"><StatusIndicator :status="row.status">{{ labels[row.status] }}</StatusIndicator></template>
      <template #cell-created_at="{ row }"><span class="tabular-nums">{{ day(row.created_at) }}</span></template>
      <template #cell-actions="{ row }"><Button variant="ghost" icon-only class="h-12 w-12" :aria-label="'Ações de ' + row.name"><EllipsisVertical /></Button></template>
    </DataTable>
    <Pagination v-if="rows.length" v-model:page="current" :last="22" :per-page="30" :total="647" />`,
})

export const Completa = { render: render({ data: rows }) }
export const Carregando = { render: render({ data: rows, loading: true }) }
export const PrimeiraCarga = { name: 'Primeira carga', render: render({ data: [], loading: true }) }
export const Vazia = { render: render({ data: [] }) }
// A linha que acabou de ser salva acende em verde e se apaga (nas telas, com useHighlight)
export const LinhaSalva = { name: 'Linha salva', render: render({ data: rows, highlight: 2 }) }
