import { ref } from 'vue'
import { Tag as TagIcon } from 'lucide-vue-next'
import SortableList from './SortableList.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Lista em que a ordem importa e muda: ordem de categorias, perguntas, destaques.',
  avoid: 'Para ordenar uma lista por uma coluna, a ordem do `DataTable`. Para poucos itens dentro de um formulário, `RepeatableList` com `sortable`.',
  keyboard: [
    ['Tab', 'Chega à alça do item'],
    ['Seta para cima', 'Sobe o item'],
    ['Seta para baixo', 'Desce o item'],
    ['Clique ou toque', 'Subir e Descer, ao lado da alça, movem sem arrastar. Ficam fora do Tab, porque a alça já faz o mesmo'],
  ],
  content: 'Cada troca é anunciada ao leitor de tela, com a nova posição. Depois de salvar, um aviso curto: **Ordem salva**.',
}

export default {
  id: 'padrões-sortablelist',
  title: 'Padrões e exemplos/Listas e filtros/SortableList',
  tags: ['stable'],
  component: SortableList,
  parameters: { docs: { guide, description: { component: 'Lista em que a ordem importa. Arrastar pela alça ou clicar em Subir e Descer; pelo teclado, Tab até a alça e setas para cima e para baixo. Cada troca é anunciada. Emite `change` com a lista nova para salvar no servidor. Pelo teclado, o item desliza até o lugar novo; item excluído sai deslizando; `highlight` acende a linha recém-salva (veja Fundamentos/Movimento).' } } },
}

export const Categorias = {
  render: () => ({
    components: { SortableList, TagIcon },
    setup: () => {
      const items = ref([
        { id: 1, name: 'Financeiro', count: 412 },
        { id: 2, name: 'Pessoas', count: 318 },
        { id: 3, name: 'Operações', count: 207 },
        { id: 4, name: 'Comercial', count: 155 },
        { id: 5, name: 'Jurídico', count: 92 },
      ])
      const saved = ref('')
      return { items, saved, save: (list) => (saved.value = list.map((item) => item.name).join(' · ')) }
    },
    template: `
      <div class="max-w-xl">
        <SortableList v-model="items" label="Ordem das categorias" :item-label="(item) => item.name" @change="save">
          <template #item="{ item }">
            <span class="flex items-center justify-between gap-4"><span class="flex items-center gap-2"><TagIcon class="h-4 w-4 text-muted-foreground" aria-hidden="true" />{{ item.name }}</span><span class="text-xs text-muted-foreground">{{ item.count }} documentos</span></span>
          </template>
        </SortableList>
        <p v-if="saved" class="mt-3 text-xs text-muted-foreground">Salvo: {{ saved }}</p>
      </div>`,
  }),
}
export const Desabilitada = {
  render: () => ({
    components: { SortableList },
    setup: () => ({ items: ref([{ id: 1, name: 'Primeira' }, { id: 2, name: 'Segunda' }]) }),
    template: '<div class="max-w-xl"><SortableList v-model="items" label="Ordem" disabled><template #item="{ item }">{{ item.name }}</template></SortableList></div>',
  }),
}
export const DePontaAPonta = {
  name: 'De ponta a ponta, com colunas',
  parameters: { docs: { description: { story: 'Em tela de lista (`AppLayout flush`): `flush` leva as linhas até a borda, com a alça na margem do título, e o slot `header` dá o título das colunas, preso no alto ao rolar.' } } },
  render: () => ({
    components: { SortableList },
    setup: () => ({
      items: ref([
        { id: 1, name: 'Financeiro', description: 'Notas, contratos e relatórios mensais.', count: 412 },
        { id: 2, name: 'Pessoas', description: 'Admissões, férias e treinamentos.', count: 318 },
        { id: 3, name: 'Operações', description: 'Processos, checklists e manuais.', count: 207 },
      ]),
    }),
    template: `
      <div class="-mx-4 [--gutter:2rem]">
        <SortableList v-model="items" label="Ordem das categorias" flush>
          <template #header>
            <div class="flex gap-4"><span class="flex-1">Categoria</span><span class="hidden flex-1 sm:block">Descrição</span><span class="w-20 text-right">Documentos</span></div>
          </template>
          <template #item="{ item }">
            <div class="flex gap-4"><span class="flex-1 font-medium">{{ item.name }}</span><span class="hidden flex-1 text-muted-foreground sm:block">{{ item.description }}</span><span class="w-20 text-right tabular-nums">{{ item.count }}</span></div>
          </template>
        </SortableList>
      </div>`,
  }),
}
