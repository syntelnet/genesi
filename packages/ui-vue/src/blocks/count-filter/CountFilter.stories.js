import { ref } from 'vue'
import CountFilter from './CountFilter.vue'
import ListToolbar from '../list-toolbar/ListToolbar.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Números que filtram, no alto de uma lista: a fila de trabalho (**Pendentes 12**, **Em análise 4**). Clicar escolhe.',
  avoid: 'Para número só de acompanhar, `MetricGroup`. Para filtros sem contagem, os filtros da `ListToolbar`.',
  keyboard: [
    ['Tab', 'Passa pelas opções'],
    ['Enter', 'Filtra pela opção'],
    ['Espaço', 'Filtra pela opção'],
  ],
  content: 'Rótulos curtos que repetem o nome da situação. `unit` diz o que se conta ao leitor de tela (**12 pedidos pendentes**). Os números vêm do servidor, com a mesma regra do filtro.',
}

export default {
  id: 'padrões-countfilter',
  title: 'Padrões e exemplos/Listas e filtros/CountFilter',
  tags: ['stable'],
  component: CountFilter,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      description: {
        component:
          'Faixa de números que filtram, no alto de uma tela de lista: cada número diz quantos itens a lista mostraria com aquela opção, e clicar escolhe. Use quando o número leva a uma ação (uma fila de trabalho); número só para acompanhar vai para um painel de resumo. Os números vêm do servidor, com a mesma regra do filtro.',
      },
    },
  },
}

const options = [
  { value: 'all', label: 'Todos', count: 607 },
  { value: 'no_phone', label: 'Sem telefone', count: 41 },
  { value: 'no_owner', label: 'Sem responsável', count: 58 },
  { value: 'no_cep', label: 'Sem CEP', count: 12 },
  { value: 'no_email', label: 'Sem e-mail', count: 532 },
]

export const AcimaDaLista = {
  name: 'Acima da lista',
  render: () => ({
    components: { CountFilter, ListToolbar },
    setup: () => ({ options, picked: ref('all'), search: ref('') }),
    template: `<div class="[--gutter:1rem] lg:[--gutter:2rem]">
      <CountFilter v-model="picked" :options="options" label="Cadastros incompletos" unit="clientes" />
      <ListToolbar v-model:search="search" search-label="Buscar cliente" />
      <p class="px-[var(--gutter)] py-6 text-sm text-muted-foreground">Lista filtrada por: {{ picked ?? 'combinação dos filtros' }}</p>
    </div>`,
  }),
}

export const NenhumaAcesa = {
  name: 'Outra combinação nos filtros',
  parameters: { docs: { description: { story: 'Quando os filtros da barra escolhem mais de uma opção, nenhum número fica aceso.' } } },
  render: () => ({
    components: { CountFilter },
    setup: () => ({ options, picked: ref(null) }),
    template: '<div class="[--gutter:2rem]"><CountFilter v-model="picked" :options="options" label="Cadastros incompletos" unit="clientes" /></div>',
  }),
}
