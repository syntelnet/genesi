import Metric from './Metric.vue'
import MetricGroup from '../metric-group/MetricGroup.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Um número para acompanhar, com rótulo e variação: total do período, média, taxa.',
  avoid: 'Para comparar ao longo do tempo, `ChartPanel`. Número que leva a uma ação numa lista, `CountFilter`.',
  keyboard: [
    ['Tab', 'Chega ao número, com `href`'],
    ['Enter', 'Abre a lista que ele conta'],
  ],
  content: 'Rótulo diz o que se conta e o período (**Cadastros no mês**). Variação com o período de comparação, lido também pelo leitor de tela.',
}

export default {
  id: 'padrões-metric',
  title: 'Componentes/Dados/Metric',
  tags: ['stable'],
  component: Metric,
  subcomponents: { MetricGroup },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Números da tela. `Metric` mostra rótulo, valor e variação; `MetricGroup` põe vários lado a lado, separados por linha fina. A altura é a mesma carregando ou pronto, para a tela não pular. A cor da variação nunca é a única pista: há seta e o texto lido pelo leitor de tela. `inverse` para quando cair é bom; `href` quando o número leva à lista que ele conta.',
      },
    },
  },
  args: { label: 'Pedidos no mês', value: 12480, delta: 8.4, deltaLabel: 'em relação a ontem' },
}

export const Um = {
  name: 'Um número',
  render: (args) => ({ components: { Metric }, setup: () => ({ args }), template: '<div class="max-w-xs border border-border"><Metric v-bind="args" /></div>' }),
}

export const Faixa = {
  name: 'Faixa de quatro',
  render: () => ({
    components: { Metric, MetricGroup },
    template: `<MetricGroup label="Resumo do mês">
      <Metric label="Pedidos no mês" :value="12480" :delta="8.4" delta-label="em relação a ontem" href="#" />
      <Metric label="Pedidos entregues" :value="11902" description="95% dos pedidos" />
      <Metric label="Taxa de resposta" :value="63.2" format="percent" :delta="-1.5" delta-label="na semana" />
      <Metric label="Chamados abertos" :value="37" :delta="-12" delta-label="na semana" inverse />
    </MetricGroup>`,
  }),
}

export const Carregando = {
  render: () => ({
    components: { Metric, MetricGroup },
    template: `<MetricGroup>
      <Metric v-for="label in ['Pedidos no mês', 'Pedidos entregues', 'Taxa de resposta', 'Chamados abertos']" :key="label" :label="label" loading />
    </MetricGroup>`,
  }),
}

export const SemDado = {
  name: 'Sem dado e sem variação',
  render: () => ({
    components: { Metric, MetricGroup },
    template: `<MetricGroup :columns="3">
      <Metric label="Clientes na região" :value="null" description="A região ainda não foi informada." />
      <Metric label="Novas hoje" :value="0" :delta="0" delta-label="em relação a ontem" />
      <Metric label="Região líder" value="Sudeste" format="text" description="3.204 pedidos" />
    </MetricGroup>`,
  }),
}

export const Celular = {
  name: 'Celular',
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => ({
    components: { Metric, MetricGroup },
    template: `<div class="max-w-[22rem]"><MetricGroup>
      <Metric label="Pedidos" :value="12480" :delta="8.4" delta-label="hoje" />
      <Metric label="Ativas" :value="11902" />
      <Metric label="Respostas" :value="63.2" format="percent" />
      <Metric label="Chamados" :value="37" />
    </MetricGroup></div>`,
  }),
}
