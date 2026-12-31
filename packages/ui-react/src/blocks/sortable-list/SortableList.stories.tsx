import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tag as TagIcon } from 'lucide-react'
import { SortableList } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-sortablelist',
  title: 'Padrões e exemplos/Listas e filtros/SortableList',
  tags: ['stable'],
  component: SortableList,
  parameters: reactDocs('Lista em que a ordem importa. Arrastar pela alça ou clicar em Subir e Descer; pelo teclado, Tab até a alça e setas para cima e para baixo. Cada troca é anunciada e chama `onValueChange` com a lista nova, para salvar no servidor. Item excluído sai deslizando; `highlight` acende a linha recém-salva.'),
  args: { label: 'Ordem', value: [] },
} satisfies Meta<typeof SortableList>
export default meta
type Story = StoryObj<typeof meta>

export const Categorias: Story = {
  render: function Render() {
    const [items, setItems] = useState([
      { id: 1, name: 'Financeiro', count: 412 },
      { id: 2, name: 'Pessoas', count: 318 },
      { id: 3, name: 'Operações', count: 207 },
      { id: 4, name: 'Comercial', count: 155 },
      { id: 5, name: 'Jurídico', count: 92 },
    ])
    const [saved, setSaved] = useState('')
    return (
      <div className="max-w-xl">
        <SortableList value={items} onValueChange={(list) => { setItems(list); setSaved(list.map((item) => item.name).join(' · ')) }} label="Ordem das categorias" itemLabel={(item) => item.name}>
          {(item) => <span className="flex items-center justify-between gap-4"><span className="flex items-center gap-2"><TagIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />{item.name}</span><span className="text-xs text-muted-foreground">{`${item.count} documentos`}</span></span>}
        </SortableList>
        {saved && <p className="mt-3 text-xs text-muted-foreground">{`Salvo: ${saved}`}</p>}
      </div>
    )
  },
}

export const Desabilitada: Story = {
  render: function Render() {
    const [items, setItems] = useState([{ id: 1, name: 'Primeira' }, { id: 2, name: 'Segunda' }])
    return <div className="max-w-xl"><SortableList value={items} onValueChange={setItems} label="Ordem" disabled>{(item) => item.name}</SortableList></div>
  },
}

export const DePontaAPonta: Story = {
  name: 'De ponta a ponta, com colunas',
  render: function Render() {
    const [items, setItems] = useState([
      { id: 1, name: 'Financeiro', description: 'Notas, contratos e relatórios mensais.', count: 412 },
      { id: 2, name: 'Pessoas', description: 'Admissões, férias e treinamentos.', count: 318 },
      { id: 3, name: 'Operações', description: 'Processos, checklists e manuais.', count: 207 },
    ])
    return (
      <div className="-mx-4 [--gutter:2rem]">
        <SortableList value={items} onValueChange={setItems} label="Ordem das categorias" flush header={<div className="flex gap-4"><span className="flex-1">Categoria</span><span className="hidden flex-1 sm:block">Descrição</span><span className="w-20 text-right">Documentos</span></div>}>
          {(item) => <div className="flex gap-4"><span className="flex-1 font-medium">{item.name}</span><span className="hidden flex-1 text-muted-foreground sm:block">{item.description}</span><span className="w-20 text-right tabular-nums">{item.count}</span></div>}
        </SortableList>
      </div>
    )
  },
}
