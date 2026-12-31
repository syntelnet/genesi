import type { Meta, StoryObj } from '@storybook/react-vite'
import { PALETTE } from '@syntelnet/core/palette'
import { IconTile } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'componentes-icontile',
  title: 'Componentes/Estrutura/IconTile',
  tags: ['preview'],
  component: IconTile,
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, color: { control: 'select', options: PALETTE.map((color) => color.value) } },
  args: { icon: 'Utensils', color: 'orange', size: 'md' },
  parameters: reactDocs('Ícone em branco sobre um quadrado da cor de um item.'),
} satisfies Meta<typeof IconTile>
export default meta

export const Padrao: StoryObj<typeof meta> = { name: 'Padrão' }

export const Tamanhos = {
  render: () => (
    <div className="flex items-end gap-4"><IconTile icon="Utensils" color="orange" size="sm" /><IconTile icon="Utensils" color="orange" /><IconTile icon="Utensils" color="orange" size="lg" /></div>
  ),
}

const items = [
  { name: 'Alimentação', icon: 'Utensils', color: 'orange' },
  { name: 'Saúde e beleza', icon: 'HeartPulse', color: 'pink' },
  { name: 'Tecnologia', icon: 'Laptop', color: 'blue' },
  { name: 'Casa e decoração', icon: 'Sofa', color: 'teal' },
]

export const NaLista = {
  name: 'Na lista',
  render: () => (
    <ul className="max-w-sm divide-y divide-border border-y border-border">
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-3 py-2"><IconTile icon={item.icon} color={item.color} size="sm" /><span className="text-sm">{item.name}</span></li>
      ))}
    </ul>
  ),
}
