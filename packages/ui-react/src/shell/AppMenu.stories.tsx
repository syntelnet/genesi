import type { Meta, StoryObj } from '@storybook/react-vite'
import { AppMenu, type MenuGroup } from '../neutral/shell'
import { reactDocs } from '../lib/story'
import { menu } from './examples'

const meta = {
  id: 'padrões-appmenu',
  title: 'Padrões e exemplos/Aplicação/AppMenu',
  tags: ['preview'],
  component: AppMenu,
  parameters: reactDocs('Menu principal, o mesmo no computador e no celular. Só desenha: os itens chegam do projeto já filtrados e com o ativo marcado (`active`). Grupos abrem no lugar e a escolha fica no navegador; minimizado, só os ícones, com o nome na dica.'),
} satisfies Meta<typeof AppMenu>
export default meta
type Story = StoryObj<typeof meta>

export const Aberto: Story = { render: () => <div className="w-64 border border-border bg-background py-4"><AppMenu items={menu()} /></div> }
export const Minimizado: Story = { render: () => <div className="w-16 border border-border bg-background py-4"><AppMenu items={menu('Relatórios')} collapsed /></div> }
export const SemGrupos: Story = {
  name: 'Sem grupos',
  render: () => <div className="w-64 border border-border bg-background py-4"><AppMenu items={menu('Início').filter((item) => !(item as MenuGroup).children)} /></div>,
}
