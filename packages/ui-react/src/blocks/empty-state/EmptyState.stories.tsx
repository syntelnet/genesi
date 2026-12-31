import type { Meta, StoryObj } from '@storybook/react-vite'
import { Plus, SearchX, Upload, Users } from 'lucide-react'
import { EmptyState } from '.'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-emptystate',
  title: 'Componentes/Feedback/EmptyState',
  tags: ['stable'],
  component: EmptyState,
  parameters: reactDocs('Quando não há o que mostrar: o que aconteceu e o que fazer.'),
  args: { title: 'Nenhum cliente com esses filtros', description: 'Confira se o nome está certo ou remova algum filtro.' },
} satisfies Meta<typeof EmptyState>
export default meta

export const Padrao: StoryObj<typeof meta> = { name: 'Padrão', render: (args) => <EmptyState {...args}><Button variant="outline">Limpar filtros</Button></EmptyState> }

export const ListaVazia = {
  name: 'Lista vazia',
  render: () => (
    <div className="flex h-[32rem] flex-col border border-border">
      <EmptyState icon={Users} title="Nenhum cliente cadastrado" description="Cadastre o primeiro cliente ou importe uma lista de contatos.">
        <Button size="lg">Cadastrar cliente <Plus className="ml-4" /></Button>
        <Button variant="outline" size="lg"><Upload /> Importar contatos</Button>
      </EmptyState>
    </div>
  ),
}

export const BuscaSemResultado = {
  name: 'Busca sem resultado',
  render: () => (
    <div className="flex h-[28rem] flex-col border border-border">
      <EmptyState icon={SearchX} title="Nenhum cliente com esses filtros" description="Confira se o nome está certo ou remova algum filtro para ver mais resultados.">
        <Button variant="outline" size="lg">Limpar busca e filtros</Button>
      </EmptyState>
    </div>
  ),
}
