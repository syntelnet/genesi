import MetricGroup from './MetricGroup.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Vários números lado a lado para acompanhar, separados por linha fina: o resumo do painel.',
  avoid: 'Número que leva a uma ação, numa lista, vai no `CountFilter`. Um número só não precisa do grupo.',
  content: '`label` dá nome à faixa para o leitor de tela (**Resumo do mês**). Até quatro números por linha.',
}

export default {
  id: 'padrões-metricgroup',
  title: 'Componentes/Dados/MetricGroup',
  tags: ['stable'],
  component: MetricGroup,
  argTypes: { columns: { control: 'select', options: [1, 2, 3, 4, 5] } },
  args: { columns: 4, label: 'Resumo do mês' },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Faixa de números lado a lado, separados por linha fina, para acompanhar (o painel de resumo). `columns` diz quantos cabem por linha no computador; no celular, ficam dois (com 1, um). Cada número vai no slot, normalmente um bloco `Metric`. `label` dá nome à faixa para o leitor de tela. Número que leva a uma ação, numa lista, vai no `CountFilter`.',
      },
    },
  },
}

const items = [
  { label: 'Pedidos', value: '1.284' },
  { label: 'Clientes novos', value: '312' },
  { label: 'Ticket médio', value: 'R$ 86,40' },
  { label: 'Devoluções', value: '9' },
  { label: 'Avaliação', value: '4,7' },
]

export const Livre = {
  render: (args) => ({
    components: { MetricGroup },
    setup: () => ({ args, items }),
    template: `<MetricGroup v-bind="args">
      <div v-for="item in items.slice(0, Math.max(args.columns, 2))" :key="item.label" class="bg-background p-4">
        <p class="text-sm text-muted-foreground">{{ item.label }}</p>
        <p class="mt-2 font-heading text-3xl font-semibold tabular-nums">{{ item.value }}</p>
      </div>
    </MetricGroup>`,
  }),
}

export const TresColunas = {
  name: 'Três colunas',
  args: { columns: 3 },
  render: Livre.render,
}

export const NoCelular = {
  name: 'No celular',
  args: { columns: 4 },
  parameters: { viewport: { defaultViewport: 'mobile' } },
  render: Livre.render,
}
