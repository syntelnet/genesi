import type { Meta, StoryObj } from '@storybook/react-vite'
import { Identity } from '.'
import { StatusIndicator } from '../status-indicator'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-identity',
  title: 'Componentes/Dados/Identity',
  tags: ['stable'],
  component: Identity,
  args: { name: 'Ana Maria Souza', detail: 'ana.souza@example.com', variant: 'person', size: 'sm' },
  parameters: reactDocs('Quem ou o quê: foto ou logo, nome e uma linha de apoio.'),
} satisfies Meta<typeof Identity>
export default meta
type Story = StoryObj<typeof meta>

export const Pessoa: Story = {}
export const ComFoto: Story = { name: 'Com foto', args: { image: './exemplos/pessoa.svg' } }
export const PretoEBranco: Story = { name: 'Preto e branco', args: { image: './exemplos/pessoa.svg', grayscale: true } }
export const Organizacao: Story = { name: 'Organização', args: { name: 'Vale Engenharia', detail: 'Engenharia · Sede', variant: 'org' } }
export const OrganizacaoComLogo: Story = { name: 'Organização com logo', args: { name: 'Acme Co.', detail: 'Belo Horizonte, MG', variant: 'org', image: './exemplos/logo.svg' } }
export const ComLink: Story = { name: 'Com link para o detalhe', args: { name: 'Norte Logística', detail: 'Transporte · Unidade Recife', variant: 'org', href: '#cliente' } }
export const NomeLongo: Story = {
  name: 'Nome longo',
  render: (args) => <div className="w-56 border border-dashed border-border p-2"><Identity {...args} /></div>,
  args: { name: 'Associação Comercial e Empresarial de São José dos Campos', detail: 'contato@example.org', variant: 'org' },
}
export const Tamanhos: Story = {
  render: () => <div className="grid gap-4"><Identity name="Bruno Lima" detail="xs: listas densas" size="xs" /><Identity name="Bruno Lima" detail="sm: linha de tabela" /><Identity name="Bruno Lima" detail="base: cabeçalho do detalhe" size="base" /></div>,
}

const people = [
  { id: 1, name: 'Ana Maria Souza', email: 'ana@example.com', role: 'Administradora', active: true },
  { id: 2, name: 'Carlos Pereira', email: 'carlos@example.com', role: 'Editor', active: true },
  { id: 3, name: 'Júlia Ramos', email: 'julia@example.com', role: 'Leitora', active: false },
]

export const NaLista: Story = {
  name: 'Na lista de pessoas',
  render: () => (
    <ul className="max-w-2xl divide-y divide-border border-y border-border">
      {people.map((person) => (
        <li key={person.id} className="flex items-center justify-between gap-4 py-3">
          <Identity name={person.name} detail={person.email} href="#pessoa" />
          <span className="flex shrink-0 items-center gap-6 text-sm"><span className="hidden text-muted-foreground sm:inline">{person.role}</span><StatusIndicator status={person.active ? 'success' : 'neutral'}>{person.active ? 'Ativa' : 'Inativa'}</StatusIndicator></span>
        </li>
      ))}
    </ul>
  ),
}
