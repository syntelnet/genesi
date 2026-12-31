import { ref } from 'vue'
import { Download, FileText, Plus } from 'lucide-vue-next'
import ListToolbar from './ListToolbar.vue'
import { Button } from '../../components/button'
import { ContentSwitcher } from '../../components/content-switcher'
import { InlineLoading } from '../../components/inline-loading'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'No alto de toda tela de lista: busca, filtros, ações secundárias e uma única ação principal.',
  avoid: 'Para busca dentro de uma janela ou painel, `SearchInput` sozinho.',
  keyboard: [
    ['Tab', 'Passa pela busca, filtros e ações'],
    ['Esc', 'Limpa a busca'],
  ],
  content: 'O rótulo da busca diz por onde se busca (**Buscar por nome ou e-mail**). Ação principal com o verbo: **Cadastrar pessoa**.',
}

export default {
  id: 'padrões-listtoolbar',
  title: 'Padrões e exemplos/Listas e filtros/ListToolbar',
  tags: ['stable'],
  component: ListToolbar,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      description: {
        component:
          'Barra no alto das telas de lista: busca, filtros, ações secundárias e uma única ação principal (`primary`). O slot `controls`, ao lado da busca, recebe o que muda a lista inteira, como a ordem e o aviso de ordem salva. No celular, busca e `controls` ficam presos sob o cabeçalho, e a ação principal rola com a página.',
      },
    },
  },
}

const wrap = (template, setup = () => ({})) => () => ({
  components: { ListToolbar, Button, ContentSwitcher, InlineLoading, Plus },
  setup,
  template: `<div class="[--gutter:1rem] lg:[--gutter:2rem]">${template}</div>`,
})

export const Clientes = {
  name: 'Busca, filtros e ações',
  render: wrap(
    `<ListToolbar v-model:search="search" search-label="Buscar cliente" :actions="actions" :active-filters="filters" @reset="filters = []">
      <template #filters><p class="text-sm text-muted-foreground">Campos de filtro</p></template>
      <template #primary><Button size="lg">Cadastrar cliente <Plus class="ml-4" /></Button></template>
    </ListToolbar>`,
    () => ({
      search: ref(''),
      filters: ref([{ key: 'state', label: 'Estado: SP' }]),
      actions: [
        { label: 'Importar contatos', icon: FileText, onSelect: () => {} },
        { label: 'Exportar planilha', icon: Download, onSelect: () => {} },
      ],
    }),
  ),
}

export const ComOrdem = {
  name: 'Com a ordem no topo',
  parameters: { docs: { description: { story: 'Lista com ordem própria: a ordem e o aviso de ordem salva ficam ao lado da busca.' } } },
  render: wrap(
    `<ListToolbar v-model:search="search" search-label="Buscar categoria">
      <template #controls>
        <InlineLoading status="finished" text="Ordem salva" />
        <ContentSwitcher v-model="sort" label="Ordem da lista" :options="sorts" size="sm" />
      </template>
      <template #primary><Button size="lg">Nova categoria <Plus class="ml-4" /></Button></template>
    </ListToolbar>`,
    () => ({
      search: ref(''),
      sort: ref('manual'),
      sorts: [
        { value: 'manual', label: 'Manual' },
        { value: 'more', label: 'Mais itens' },
        { value: 'fewer', label: 'Menos itens' },
        { value: 'name', label: 'A a Z' },
      ],
    }),
  ),
}
