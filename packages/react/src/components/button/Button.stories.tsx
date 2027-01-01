import type { Meta, StoryObj } from '@storybook/react-vite'
import { CircleCheck, Download, EllipsisVertical, Forward, Plus, RotateCcw } from 'lucide-react'
import { Button } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'componentes-button',
  title: 'Componentes/Ações/Button',
  tags: ['stable'],
  component: Button,
  argTypes: {
    variant: { control: 'select', options: ['default', 'outline', 'outline-success', 'outline-primary', 'outline-warning', 'secondary', 'ghost', 'destructive', 'link'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    iconOnly: { control: 'boolean' },
    asChild: { table: { disable: true } },
  },
  args: { variant: 'default', size: 'md', iconOnly: false, loading: false },
  parameters: reactDocs('Uma única ação principal (`default`) por tela; as outras ficam em `outline` ou `ghost`.'),
} satisfies Meta<typeof Button>
export default meta

export const Livre: StoryObj<typeof meta> = { render: (args) => <Button {...args}>Cadastrar cliente</Button> }

export const Variantes = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Principal</Button><Button variant="outline">Secundária</Button><Button variant="secondary">Neutra</Button>
      <Button variant="ghost"><Download /> Discreta</Button><Button variant="destructive">Remover cliente</Button><Button variant="link">Link</Button>
    </div>
  ),
}

export const Tamanhos = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Pequeno, 36 px</Button><Button>Médio, 40 px (padrão)</Button><Button size="lg">Grande, 48 px <Plus className="ml-4" /></Button>
      <Button iconOnly variant="ghost" aria-label="Mais ações"><EllipsisVertical /></Button>
      <Button size="sm" iconOnly variant="outline" aria-label="Adicionar"><Plus /></Button><Button size="lg" iconOnly variant="outline" aria-label="Adicionar"><Plus /></Button>
    </div>
  ),
}

export const Estados = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Normal</Button><Button disabled>Desabilitado</Button><Button loading>Salvando</Button>
      <Button variant="outline" disabled>Desabilitado</Button><Button variant="outline" loading>Salvando</Button>
    </div>
  ),
}

export const ContornosComCor = {
  name: 'Contornos com cor',
  render: () => (
    <div className="grid max-w-xs gap-2">
      <Button variant="outline-success"><CircleCheck /> Resolver</Button>
      <Button variant="outline-primary"><Forward /> Encaminhar</Button>
      <Button variant="outline-warning"><RotateCcw /> Reabrir</Button>
    </div>
  ),
}
