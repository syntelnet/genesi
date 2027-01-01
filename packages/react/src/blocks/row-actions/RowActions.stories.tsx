import type { Meta, StoryObj } from '@storybook/react-vite'
import { ExternalLink, Eye, Pencil, Send, Trash2 } from 'lucide-react'
import { RowActions, type RowAction } from '.'
import { reactDocs } from '../../lib/story'

const actions: RowAction[] = [
  { label: 'Ver detalhes', icon: Eye, href: '#' },
  { label: 'Editar', icon: Pencil, href: '#' },
  { label: 'Reenviar convite', icon: Send, onClick: () => {} },
  { label: 'Remover', icon: Trash2, onClick: () => {}, danger: true },
]

const meta = {
  id: 'padrões-rowactions',
  title: 'Componentes/Ações/RowActions',
  tags: ['stable'],
  component: RowActions,
  parameters: reactDocs('Ações de uma linha da lista, na coluna "Ações" do `DataTable`. Na tabela, um botão por ação, com o nome ao passar o mouse; nos cartões do celular, o menu ⋯ com os nomes escritos. Ordem fixa: ver, editar, as outras, remover por último. `hidden` esconde o que o perfil não pode fazer. `external` abre o link fora do app, numa aba nova.'),
  args: { subject: 'Acme Co.', actions },
} satisfies Meta<typeof RowActions>
export default meta
type Story = StoryObj<typeof meta>

export const NaTabela: Story = {
  name: 'Na tabela',
  render: () => <div className="flex max-w-md items-center justify-between border-b border-border py-3"><span className="text-sm">Acme Co.</span><RowActions subject="Acme Co." actions={actions} /></div>,
}

export const SemPermissao: Story = {
  name: 'Só o que o perfil pode',
  render: () => <div className="flex max-w-md items-center justify-between border-b border-border py-3"><span className="text-sm">Acme Co.</span><RowActions subject="Acme Co." actions={actions.map((a) => ({ ...a, hidden: a.label !== 'Ver detalhes' }))} /></div>,
}

export const NoCelular: Story = {
  name: 'No celular (menu)',
  render: () => <div className="flex max-w-xs items-start justify-between border-b border-border py-3"><span className="text-sm">Acme Co.</span><RowActions subject="Acme Co." actions={actions} mobile /></div>,
}

export const LinkExterno: Story = {
  name: 'Link para fora do app',
  render: () => (
    <div className="flex max-w-md items-center justify-between border-b border-border py-3">
      <span className="text-sm">Cartaz A3 para a vitrine</span>
      <RowActions subject="Cartaz A3 para a vitrine" actions={[
        { label: 'Abrir no Google Drive', icon: ExternalLink, href: 'https://drive.google.com/', external: true },
        { label: 'Editar', icon: Pencil, onClick: () => {} },
        { label: 'Excluir', icon: Trash2, onClick: () => {}, danger: true },
      ]} />
    </div>
  ),
}
