import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download, EllipsisVertical, Plus } from 'lucide-react'
import { DataTable, type DataColumn, type DataSort } from '.'
import { ListToolbar } from '../list-toolbar'
import { Pagination } from '../pagination'
import { StatusIndicator, type Status } from '../status-indicator'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

const columns: DataColumn[] = [
  { id: 'name', label: 'Cliente', sortable: true, role: 'title' },
  { id: 'city', label: 'Cidade', sortable: true },
  { id: 'status', label: 'Situação' },
  { id: 'created_at', label: 'Cadastro', sortable: true, sortLabels: { asc: 'mais antigo primeiro', desc: 'mais recente primeiro' } },
  { id: 'actions', label: '', role: 'actions', className: 'w-12 px-0' },
]
type Client = { id: number; name: string; city: string; status: Status; created_at: string }
const rows: Client[] = [
  { id: 1, name: 'Acme Co.', city: 'Curitiba/PR', status: 'success', created_at: '2027-01-08' },
  { id: 2, name: 'Vale Engenharia', city: 'Santos/SP', status: 'warning', created_at: '2026-12-20' },
  { id: 3, name: 'Norte Logística', city: 'Recife/PE', status: 'neutral', created_at: '2027-01-11' },
]
const labels: Record<string, string> = { success: 'Ativo', warning: 'Pendente', neutral: 'Inativo' }
const day = (value: string) => value.split('-').reverse().join('/')

const meta = {
  id: 'padrões-lista',
  title: 'Padrões e exemplos/Listas e filtros/Lista',
  tags: ['stable'],
  component: DataTable,
  parameters: { layout: 'fullscreen', ...reactDocs('Lista completa: `ListToolbar`, `DataTable` e `Pagination`. No celular, cada linha vira um cartão. Coluna com `card: false` fica só na tabela (no cartão, o dado vai no título). Com muitas linhas, busca, filtro e ordem ficam no servidor, que devolve a página pedida. Na primeira carga, `loading` mostra a espera; o aviso de vazio só aparece quando a busca termina sem nada.') },
  args: { caption: 'Clientes', columns, rows },
} satisfies Meta<typeof DataTable>
export default meta
type Story = StoryObj<typeof meta>

const render = ({ data, loading = false, highlight = null }: { data: Client[]; loading?: boolean; highlight?: number | null }): Story => ({
  render: function Render() {
    const [sort, setSort] = useState<DataSort>(null)
    const [search, setSearch] = useState('')
    const [current, setCurrent] = useState(2)
    // Nas telas quem ordena é o servidor; aqui a história faz o papel dele
    const sorted = !sort ? data : [...data].sort((a, b) => String(a[sort.id as keyof Client]).localeCompare(String(b[sort.id as keyof Client]), 'pt-BR') * (sort.direction === 'desc' ? -1 : 1))
    return (
      <>
        <ListToolbar
          search={search}
          onSearchChange={setSearch}
          searchLabel="Buscar cliente"
          actions={[{ label: 'Exportar planilha', icon: Download, onSelect: () => {} }]}
          activeFilters={[{ key: 'state', label: 'Estado: São Paulo' }]}
          filters={<p className="text-sm text-muted-foreground">Campos de filtro entram aqui.</p>}
          primary={<Button size="lg">{'Cadastrar cliente '}<Plus className="ml-4" /></Button>}
        />
        <DataTable
          caption="Clientes"
          columns={columns}
          rows={sorted}
          sort={sort}
          loading={loading}
          highlight={highlight}
          onSort={setSort}
          cells={{
            name: (row) => <span className="font-medium">{String(row.name)}</span>,
            status: (row) => <StatusIndicator status={row.status as Status}>{labels[row.status as string]}</StatusIndicator>,
            created_at: (row) => <span className="tabular-nums">{day(String(row.created_at))}</span>,
            actions: (row) => <Button variant="ghost" iconOnly className="h-12 w-12" aria-label={'Ações de ' + row.name}><EllipsisVertical /></Button>,
          }}
        />
        {sorted.length > 0 && <Pagination page={current} onPageChange={setCurrent} last={22} perPage={30} total={647} />}
      </>
    )
  },
})

export const Completa: Story = render({ data: rows })
export const Carregando: Story = render({ data: rows, loading: true })
export const PrimeiraCarga: Story = { name: 'Primeira carga', ...render({ data: [], loading: true }) }
export const Vazia: Story = render({ data: [] })
// A linha que acabou de ser salva acende em verde e se apaga (nas telas, com useHighlight)
export const LinhaSalva: Story = { name: 'Linha salva', ...render({ data: rows, highlight: 2 }) }
