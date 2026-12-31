import type { Meta, StoryObj } from '@storybook/react-vite'
import { Container } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'componentes-container',
  title: 'Componentes/Estrutura/Container',
  tags: ['preview'],
  component: Container,
  parameters: { layout: 'fullscreen', ...reactDocs('Largura máxima e margem lateral das páginas de site.') },
  args: { size: 'default' },
  argTypes: { size: { control: 'inline-radio', options: ['narrow', 'default', 'wide', 'full'] } },
} satisfies Meta<typeof Container>
export default meta

export const Padrao: StoryObj<typeof meta> = {
  name: 'Padrão',
  render: (args) => (
    <div className="bg-layer py-6"><Container {...args}><div className="border border-dashed border-border-strong bg-background p-4 text-sm">Conteúdo até a largura do tamanho escolhido</div></Container></div>
  ),
}

export const Tamanhos = {
  render: () => (
    <div className="space-y-3 bg-layer py-6">
      {(['narrow', 'default', 'wide', 'full'] as const).map((size) => (
        <Container key={size} size={size}><div className="border border-dashed border-border-strong bg-background p-3 text-sm">{size}</div></Container>
      ))}
    </div>
  ),
}
