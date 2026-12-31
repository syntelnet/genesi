import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Pagination } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-pagination',
  title: 'Componentes/Navegação/Pagination',
  tags: ['stable'],
  component: Pagination,
  args: { page: 3, last: 42, perPage: 25, total: 1037 },
  parameters: reactDocs('Posição na lista. Com rolagem infinita, a página acompanha a que está à vista.'),
} satisfies Meta<typeof Pagination>
export default meta
type Story = StoryObj<typeof meta>

function Demo(args: Story['args'] & { last: number; perPage?: number; total?: number }) {
  const [page, setPage] = useState(args.page ?? 1)
  return <div className="max-w-3xl border border-border"><Pagination {...args} page={page} onPageChange={setPage} /></div>
}

export const Livre: Story = { render: (args) => <Demo {...args} /> }
export const PaginaUnica: Story = { name: 'Uma página só', args: { page: 1, last: 1, perPage: 25, total: 12 }, render: Livre.render }
export const SemTotal: Story = { name: 'Sem o total', args: { perPage: undefined, total: undefined }, render: Livre.render }
export const NoCelular: Story = { name: 'No celular', parameters: { viewport: { defaultViewport: 'mobile' } }, render: Livre.render }
