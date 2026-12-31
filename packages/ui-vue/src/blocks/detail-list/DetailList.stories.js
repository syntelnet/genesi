import { Building2, CircleDot, Clock, Flag } from 'lucide-vue-next'
import DetailList from './DetailList.vue'
import Section from '../section/Section.vue'
import StatusIndicator from '../status-indicator/StatusIndicator.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Pares rótulo e valor numa tela ou janela de detalhe: dados de um cadastro, resumo de um pedido.',
  avoid: 'Para editar os valores, `FormField`. Para muitos registros com as mesmas colunas, `Table` ou `DataTable`.',
  content: 'Rótulos curtos, os mesmos do formulário. Valor vazio aparece como **Não informado**, nunca em branco.',
}

export default {
  id: 'padrões-detaillist',
  title: 'Componentes/Dados/DetailList',
  tags: ['stable'],
  component: DetailList,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Pares rótulo e valor, para telas e janelas de detalhe. `copy` põe um botão de copiar; `href` vira link; `wide` ocupa a linha inteira; `icon` põe um ícone antes do rótulo. `bar` desenha uma faixa com moldura, uma célula por item, para o resumo no alto de um detalhe. Valor vazio aparece como "Não informado". Para desenhar um valor (situação, etiqueta), use o slot com o nome da chave.',
      },
    },
  },
}

const items = [
  { key: 'name', label: 'Nome', value: 'Acme Co.' },
  { key: 'code', label: 'Código', value: 'CLI-2048', copy: true },
  { key: 'status', label: 'Situação', value: 'active' },
  { key: 'category', label: 'Categoria', value: 'Serviços' },
  { key: 'phone', label: 'Telefone', value: '(11) 5550-0101', copy: true },
  { key: 'site', label: 'Site', value: 'acme.example.com', href: 'https://acme.example.com' },
  { key: 'instagram', label: 'Instagram', value: '' },
  { key: 'about', label: 'Sobre', value: 'Consultoria em projetos e processos desde 2014.\nAtende de segunda a sexta.', wide: true },
]

export const DuasColunas = {
  name: 'Duas colunas',
  render: () => ({
    components: { DetailList, StatusIndicator },
    setup: () => ({ items }),
    template: `<DetailList :items="items">
      <template #status><StatusIndicator status="success">Ativa</StatusIndicator></template>
    </DetailList>`,
  }),
}

export const TresColunas = {
  name: 'Três colunas',
  render: () => ({
    components: { DetailList },
    setup: () => ({ items: items.filter((i) => i.key !== 'status') }),
    template: '<DetailList :items="items" :columns="3" />',
  }),
}

export const UmaColuna = {
  name: 'Uma coluna (janela ou painel lateral)',
  render: () => ({
    components: { DetailList },
    setup: () => ({ items: items.slice(0, 5).filter((i) => i.key !== 'status') }),
    template: '<div class="max-w-sm"><DetailList :items="items" :columns="1" /></div>',
  }),
}

export const EmSecao = {
  name: 'Dentro de uma seção',
  render: () => ({
    components: { DetailList, Section },
    setup: () => ({ items: items.slice(4, 8) }),
    template: '<Section split title="Contato" description="Como falar com o cliente."><DetailList :items="items" /></Section>',
  }),
}

export const Faixa = {
  name: 'Faixa de resumo (bar)',
  parameters: { docs: { description: { story: 'No alto de um detalhe, abaixo do `PageHeader`: as células dividem a linha e, no celular, quebram em linhas sem deixar buraco.' } } },
  render: () => ({
    components: { DetailList, StatusIndicator },
    setup: () => ({
      items: [
        { key: 'status', label: 'Situação', icon: CircleDot },
        { key: 'handler', label: 'Com quem está', icon: Building2, value: 'Unidade Campinas' },
        { key: 'priority', label: 'Prioridade', icon: Flag, value: 'Alta' },
        { key: 'last', label: 'Última mensagem', icon: Clock, value: '18/12/2026 às 12:02' },
      ],
    }),
    template: `<DetailList bar :items="items"><template #status><StatusIndicator status="info">Em andamento</StatusIndicator></template></DetailList>`,
  }),
}

export const EmLinhas = {
  name: 'Em linhas (rows)',
  parameters: { docs: { description: { story: 'Em coluna estreita, como o painel ao lado de uma conversa: rótulo à esquerda, valor à direita, uma linha por item. O valor pode ser um controle (a prioridade, que muda ali mesmo).' } } },
  render: () => ({
    components: { DetailList, StatusIndicator },
    setup: () => ({
      items: [
        { key: 'status', label: 'Situação', icon: CircleDot },
        { key: 'handler', label: 'Com quem está', icon: Building2, value: 'Unidade Campinas' },
        { key: 'priority', label: 'Prioridade', icon: Flag },
        { key: 'last', label: 'Última mensagem', icon: Clock, value: '18/12/2026 às 12:02' },
      ],
      Flag,
    }),
    template: `<div class="max-w-xs border border-border bg-card p-4"><DetailList rows :items="items">
      <template #status><StatusIndicator status="info">Em andamento</StatusIndicator></template>
      <template #priority><StatusIndicator status="error" :icon="Flag">Alta</StatusIndicator></template>
    </DetailList></div>`,
  }),
}
