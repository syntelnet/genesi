import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { CountFilter } from '.'
import { ListToolbar } from '../list-toolbar'
import { reactDocs } from '../../lib/story'

const options = [
  { value: 'all', label: 'Todos', count: 607 },
  { value: 'no_phone', label: 'Sem telefone', count: 41 },
  { value: 'no_owner', label: 'Sem responsável', count: 58 },
  { value: 'no_cep', label: 'Sem CEP', count: 12 },
  { value: 'no_email', label: 'Sem e-mail', count: 532 },
]

const meta = {
  id: 'padrões-countfilter',
  title: 'Padrões e exemplos/Listas e filtros/CountFilter',
  tags: ['stable'],
  component: CountFilter,
  parameters: { layout: 'fullscreen', ...reactDocs('Faixa de números que filtram, no alto de uma tela de lista: cada número diz quantos itens a lista mostraria com aquela opção, e clicar escolhe. Os números vêm do servidor, com a mesma regra do filtro.') },
  args: { options, label: 'Cadastros incompletos', unit: 'clientes' },
} satisfies Meta<typeof CountFilter>
export default meta
type Story = StoryObj<typeof meta>

export const AcimaDaLista: Story = {
  name: 'Acima da lista',
  render: function Render() {
    const [picked, setPicked] = useState<string | null>('all')
    const [search, setSearch] = useState('')
    return (
      <div className="[--gutter:1rem] lg:[--gutter:2rem]">
        <CountFilter value={picked} onValueChange={setPicked} options={options} label="Cadastros incompletos" unit="clientes" />
        <ListToolbar search={search} onSearchChange={setSearch} searchLabel="Buscar cliente" />
        <p className="px-[var(--gutter)] py-6 text-sm text-muted-foreground">{`Lista filtrada por: ${picked ?? 'combinação dos filtros'}`}</p>
      </div>
    )
  },
}

export const NenhumaAcesa: Story = {
  name: 'Outra combinação nos filtros',
  render: function Render() {
    const [picked, setPicked] = useState<string | null>(null)
    return <div className="[--gutter:2rem]"><CountFilter value={picked} onValueChange={setPicked} options={options} label="Cadastros incompletos" unit="clientes" /></div>
  },
}
