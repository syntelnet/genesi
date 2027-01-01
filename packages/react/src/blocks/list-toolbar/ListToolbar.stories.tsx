import { useState, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download, FileText, Plus } from 'lucide-react'
import { ListToolbar, type ToolbarFilter } from '.'
import { Button } from '../../components/button'
import { ContentSwitcher } from '../../components/content-switcher'
import { InlineLoading } from '../../components/inline-loading'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-listtoolbar',
  title: 'Padrões e exemplos/Listas e filtros/ListToolbar',
  tags: ['stable'],
  component: ListToolbar,
  parameters: { layout: 'fullscreen', ...reactDocs('Barra no alto das telas de lista: busca, filtros, ações secundárias e uma única ação principal (`primary`). `controls`, ao lado da busca, recebe o que muda a lista inteira, como a ordem e o aviso de ordem salva. No celular, busca e `controls` ficam presos sob o cabeçalho, e a ação principal rola com a página.') },
} satisfies Meta<typeof ListToolbar>
export default meta
type Story = StoryObj<typeof meta>

const wrap = (content: ReactNode) => <div className="[--gutter:1rem] lg:[--gutter:2rem]">{content}</div>

export const Clientes: Story = {
  name: 'Busca, filtros e ações',
  render: function Render() {
    const [search, setSearch] = useState('')
    const [filters, setFilters] = useState<ToolbarFilter[]>([{ key: 'state', label: 'Estado: SP' }])
    return wrap(
      <ListToolbar
        search={search}
        onSearchChange={setSearch}
        searchLabel="Buscar cliente"
        actions={[
          { label: 'Importar contatos', icon: FileText, onSelect: () => {} },
          { label: 'Exportar planilha', icon: Download, onSelect: () => {} },
        ]}
        activeFilters={filters}
        onReset={() => setFilters([])}
        filters={<p className="text-sm text-muted-foreground">Campos de filtro</p>}
        primary={<Button size="lg">{'Cadastrar cliente '}<Plus className="ml-4" /></Button>}
      />,
    )
  },
}

const sorts = [
  { value: 'manual', label: 'Manual' },
  { value: 'more', label: 'Mais itens' },
  { value: 'fewer', label: 'Menos itens' },
  { value: 'name', label: 'A a Z' },
]
export const ComOrdem: Story = {
  name: 'Com a ordem no topo',
  render: function Render() {
    const [search, setSearch] = useState('')
    const [sort, setSort] = useState('manual')
    return wrap(
      <ListToolbar
        search={search}
        onSearchChange={setSearch}
        searchLabel="Buscar categoria"
        controls={<><InlineLoading status="finished" text="Ordem salva" /><ContentSwitcher value={sort} onValueChange={setSort} label="Ordem da lista" options={sorts} size="sm" /></>}
        primary={<Button size="lg">{'Nova categoria '}<Plus className="ml-4" /></Button>}
      />,
    )
  },
}
