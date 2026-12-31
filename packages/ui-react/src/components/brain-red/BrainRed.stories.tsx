import type { Meta, StoryObj } from '@storybook/react-vite'
import { BrainRed } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'extras-brainred',
  title: 'Compatibilidade/BrainRed',
  tags: ['stable'],
  component: BrainRed,
  args: { size: 64, animated: true },
  argTypes: { size: { control: { type: 'range', min: 16, max: 160, step: 4 } }, circuitColor: { control: 'color' } },
  parameters: reactDocs('O símbolo da Syntel, o Brain-Red, animado no centro de um processador.'),
} satisfies Meta<typeof BrainRed>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = { name: 'Padrão' }
export const Parado: Story = { name: 'Parado', args: { animated: false } }
export const CorUnica: Story = { name: 'Circuitos de uma cor', args: { circuitColor: '#960018' } }
export const Tamanhos: Story = {
  name: 'Tamanhos',
  render: (args) => <div className="flex flex-wrap items-center gap-4 overflow-hidden">{[24, 48, 96].map((size) => <BrainRed key={size} {...args} size={size} />)}</div>,
}
export const ComONome: Story = {
  name: 'Com o nome',
  render: (args) => (
    <div className="flex items-center gap-1">
      <BrainRed {...args} size={40} />
      <span className="font-heading text-2xl font-semibold text-foreground">Syntel</span>
    </div>
  ),
}
