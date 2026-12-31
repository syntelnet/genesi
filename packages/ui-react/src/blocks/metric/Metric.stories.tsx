import type { Meta, StoryObj } from '@storybook/react-vite'
import { Metric } from '.'
import { MetricGroup } from '../metric-group'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-metric',
  title: 'Componentes/Dados/Metric',
  tags: ['stable'],
  component: Metric,
  subcomponents: { MetricGroup },
  parameters: reactDocs('Números da tela. `Metric` mostra rótulo, valor e variação; `MetricGroup` põe vários lado a lado, separados por linha fina. A altura é a mesma carregando ou pronto, para a tela não pular. `inverse` para quando cair é bom; `href` quando o número leva à lista que ele conta.'),
  args: { label: 'Pedidos no mês', value: 12480, delta: 8.4, deltaLabel: 'em relação a ontem' },
} satisfies Meta<typeof Metric>
export default meta
type Story = StoryObj<typeof meta>

export const Um: Story = {
  name: 'Um número',
  render: (args) => <div className="max-w-xs border border-border"><Metric {...args} /></div>,
}

export const Faixa: Story = {
  name: 'Faixa de quatro',
  render: () => (
    <MetricGroup label="Resumo do mês">
      <Metric label="Pedidos no mês" value={12480} delta={8.4} deltaLabel="em relação a ontem" href="#" />
      <Metric label="Pedidos entregues" value={11902} description="95% dos pedidos" />
      <Metric label="Taxa de resposta" value={63.2} format="percent" delta={-1.5} deltaLabel="na semana" />
      <Metric label="Chamados abertos" value={37} delta={-12} deltaLabel="na semana" inverse />
    </MetricGroup>
  ),
}

export const Carregando: Story = {
  render: () => <MetricGroup>{['Pedidos no mês', 'Pedidos entregues', 'Taxa de resposta', 'Chamados abertos'].map((label) => <Metric key={label} label={label} loading />)}</MetricGroup>,
}

export const SemDado: Story = {
  name: 'Sem dado e sem variação',
  render: () => (
    <MetricGroup columns={3}>
      <Metric label="Clientes na região" value={null} description="A região ainda não foi informada." />
      <Metric label="Novas hoje" value={0} delta={0} deltaLabel="em relação a ontem" />
      <Metric label="Região líder" value="Sudeste" format="text" description="3.204 pedidos" />
    </MetricGroup>
  ),
}

export const Celular: Story = {
  name: 'Celular',
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => (
    <div className="max-w-[22rem]"><MetricGroup>
      <Metric label="Pedidos" value={12480} delta={8.4} deltaLabel="hoje" />
      <Metric label="Ativas" value={11902} />
      <Metric label="Respostas" value={63.2} format="percent" />
      <Metric label="Chamados" value={37} />
    </MetricGroup></div>
  ),
}
