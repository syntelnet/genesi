import type { Meta, StoryObj } from '@storybook/react-vite'
import { MetricGroup } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-metricgroup',
  title: 'Componentes/Dados/MetricGroup',
  tags: ['stable'],
  component: MetricGroup,
  argTypes: { columns: { control: 'select', options: [1, 2, 3, 4, 5] } },
  args: { columns: 4, label: 'Resumo do mês' },
  parameters: reactDocs('Faixa de números lado a lado, separados por linha fina.'),
} satisfies Meta<typeof MetricGroup>
export default meta
type Story = StoryObj<typeof meta>

const items = [
  { label: 'Pedidos', value: '1.284' },
  { label: 'Clientes novos', value: '312' },
  { label: 'Ticket médio', value: 'R$ 86,40' },
  { label: 'Devoluções', value: '9' },
  { label: 'Avaliação', value: '4,7' },
]

export const Livre: Story = {
  render: (args) => (
    <MetricGroup {...args}>
      {items.slice(0, Math.max(args.columns ?? 4, 2)).map((item) => (
        <div key={item.label} className="bg-background p-4">
          <p className="text-sm text-muted-foreground">{item.label}</p>
          <p className="mt-2 font-heading text-3xl font-semibold tabular-nums">{item.value}</p>
        </div>
      ))}
    </MetricGroup>
  ),
}
export const TresColunas: Story = { name: 'Três colunas', args: { columns: 3 }, render: Livre.render }
export const NoCelular: Story = { name: 'No celular', args: { columns: 4 }, parameters: { viewport: { defaultViewport: 'mobile' } }, render: Livre.render }
