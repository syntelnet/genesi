// Modelos de tela do app: como os componentes e padrões se juntam dentro do AppLayout. Uma tela nova começa pelo
// modelo mais parecido. Tudo com dados inventados; na tela real, os dados e as ações vêm do projeto.
import { useState, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { AccountMenu, AppLayout } from '../neutral/shell'
import { Button } from '../components/button'
import { IconTile } from '../components/icon-tile'
import { Input } from '../components/input'
import { Textarea } from '../components/textarea'
import { ChartPanel } from '../blocks/chart-panel'
import { CountFilter } from '../blocks/count-filter'
import { DataTable, type DataColumn } from '../blocks/data-table'
import { DetailList } from '../blocks/detail-list'
import { FileUpload } from '../blocks/file-upload'
import { FormActions } from '../blocks/form-actions'
import { FormField } from '../blocks/form-field'
import { ListToolbar } from '../blocks/list-toolbar'
import { Metric } from '../blocks/metric'
import { MetricGroup } from '../blocks/metric-group'
import { PageHeader } from '../blocks/page-header'
import { RowActions, type RowAction } from '../blocks/row-actions'
import { Section } from '../blocks/section'
import { StatusIndicator } from '../blocks/status-indicator'
import { Stepper } from '../blocks/stepper'
import { SwitchField } from '../blocks/switch-field'
import { Tag } from '../blocks/tag'
import { accountLinks, context, menu, organizations, user } from './examples'

const meta = {
  id: 'modelos-telas-do-app',
  title: 'Padrões e exemplos/Telas do app',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta
export default meta
type Story = StoryObj

type Crumb = { label: string; href: string }
const HOME: Crumb[] = [{ label: 'Início', href: '#' }]

// A casca é a mesma em todas: só o título, o caminho, o item ativo e o conteúdo mudam
const screen = ({ name, story, title, active, crumbs = HOME, flush = false, Content }: { name: string; story: string; title: string; active: string; crumbs?: Crumb[]; flush?: boolean; Content: () => ReactNode }): Story => ({
  name,
  parameters: { docs: { description: { story } } },
  render: () => (
    <AppLayout
      title={title}
      menu={menu(active)}
      breadcrumbs={crumbs}
      flush={flush}
      logo={(collapsed) => <span className="font-heading text-2xl font-semibold text-foreground">{collapsed ? 'A' : 'Acme'}</span>}
      account={<AccountMenu user={user} context={context} links={accountLinks} switchTo={organizations} />}
      footer="Acme Co. · Administradora"
    >
      <Content />
    </AppLayout>
  ),
})

/* Dados inventados */
type Project = { id: number; name: string; category: string; color: string; icon: string; status: 'success' | 'warning' | 'neutral'; updated: string }
const projects: Project[] = [
  { id: 1, name: 'Portal do cliente', category: 'Tecnologia', color: 'blue', icon: 'Laptop', status: 'success', updated: '2027-01-08' },
  { id: 2, name: 'Reforma da sede', category: 'Obras', color: 'orange', icon: 'Hammer', status: 'warning', updated: '2026-12-20' },
  { id: 3, name: 'Campanha de inverno', category: 'Marketing', color: 'pink', icon: 'Megaphone', status: 'neutral', updated: '2027-01-11' },
  { id: 4, name: 'Treinamento das equipes', category: 'Pessoas', color: 'teal', icon: 'GraduationCap', status: 'success', updated: '2027-01-02' },
]
const labels = { success: 'Em andamento', warning: 'Atrasado', neutral: 'Encerrado' }
const day = (value: string) => value.split('-').reverse().join('/')

const options = [{ value: 'all', label: 'Todos', count: 4 }, { value: 'warning', label: 'Atrasados', count: 1 }, { value: 'success', label: 'Em andamento', count: 2 }]
const columns: DataColumn[] = [
  { id: 'name', label: 'Projeto', sortable: true, role: 'title' },
  { id: 'status', label: 'Situação' },
  { id: 'updated', label: 'Atualizado', sortable: true },
  { id: 'actions', role: 'actions', className: 'w-12 px-0' },
]
const actions = (): RowAction[] => [
  { label: 'Ver detalhes', icon: Eye, href: '#' },
  { label: 'Editar', icon: Pencil, href: '#' },
  { label: 'Excluir', icon: Trash2, onClick: () => {}, danger: true },
]

function ListContent() {
  const [picked, setPicked] = useState('all')
  const [search, setSearch] = useState('')
  const rows = projects.filter((row) => (picked === 'all' || row.status === picked) && row.name.toLowerCase().includes(search.toLowerCase()))
  return (
    <>
      <CountFilter value={picked} onValueChange={(value) => setPicked(value ?? 'all')} options={options} label="Situação" unit="projetos" />
      <ListToolbar search={search} onSearchChange={setSearch} searchLabel="Buscar projeto" primary={<Button size="lg">Cadastrar projeto <Plus className="ml-4" /></Button>} />
      <DataTable
        caption="Projetos"
        columns={columns}
        rows={rows}
        cells={{
          name: (row) => {
            const project = row as Project
            return <span className="flex items-center gap-3"><IconTile icon={project.icon} color={project.color} size="sm" /><span><span className="block font-medium">{project.name}</span><span className="block text-xs text-muted-foreground">{project.category}</span></span></span>
          },
          status: (row) => <StatusIndicator status={(row as Project).status}>{labels[(row as Project).status]}</StatusIndicator>,
          updated: (row) => <span className="tabular-nums">{day((row as Project).updated)}</span>,
          actions: (row) => <RowActions actions={actions()} subject={(row as Project).name} />,
        }}
      />
    </>
  )
}

export const Lista = screen({
  name: 'Lista',
  title: 'Projetos',
  active: 'Projetos',
  crumbs: [{ label: 'Início', href: '#' }, { label: 'Cadastros', href: '#' }],
  flush: true,
  story: 'Lista de ponta a ponta (`flush`): `CountFilter` com a fila de trabalho, `ListToolbar` com a busca e a ação principal, `DataTable` com as ações de cada linha em `RowActions`. O total vai no título; a contagem vem do servidor, com a mesma regra do filtro.',
  Content: ListContent,
})

const data = [
  { key: 'name', label: 'Nome', value: 'Portal do cliente' },
  { key: 'category', label: 'Categoria', value: 'Tecnologia' },
  { key: 'owner', label: 'Responsável', value: 'Ana Souza' },
  { key: 'code', label: 'Código', value: 'PRJ-2027-014', copy: true },
]
const contact = [
  { key: 'email', label: 'E-mail da equipe', value: 'portal@example.com', copy: true },
  { key: 'phone', label: 'Telefone', value: '(11) 5550-0101', copy: true },
  { key: 'notes', label: 'Observações', value: 'Entrega da primeira fase prevista para março.', wide: true },
]

export const Detalhe = screen({
  name: 'Detalhe',
  title: 'Portal do cliente',
  active: 'Projetos',
  crumbs: [{ label: 'Início', href: '#' }, { label: 'Projetos', href: '#' }],
  story: '`PageHeader` com a situação e as ações, depois uma `Section split` por assunto com `DetailList`. O caminho no cabeçalho leva de volta à lista.',
  Content: () => (
    <div className="max-w-5xl space-y-10">
      <PageHeader
        description="Cadastrado em 21/12/2026 por Ana Souza."
        meta={<><StatusIndicator status="success">Em andamento</StatusIndicator><Tag>Prioridade alta</Tag></>}
        actions={<><Button variant="outline">Encerrar</Button><Button>Editar projeto</Button></>}
      />
      <Section split title="Dados do projeto"><DetailList items={data} /></Section>
      <Section split title="Contato"><DetailList items={contact} /></Section>
    </div>
  ),
})

function SettingsContent() {
  const [name, setName] = useState('Acme Co.')
  const [dirty, setDirty] = useState(false)
  const [signup, setSignup] = useState(true)
  const [approval, setApproval] = useState(false)
  return (
    <div className="max-w-5xl space-y-10">
      <form onSubmit={(event) => event.preventDefault()} onInput={() => setDirty(true)}>
        <Section split title="Nome da organização" description="Aparece no app e nos e-mails enviados.">
          <FormField label="Nome">{(field) => <Input {...field} value={name} onChange={(event) => setName(event.target.value)} />}</FormField>
          <FormActions className="mt-6" dirty={dirty} guard={false} submitLabel="Salvar nome" />
        </Section>
      </form>
      <form onSubmit={(event) => event.preventDefault()}>
        <Section split title="Contato do suporte" description="Para onde vão as dúvidas de quem usa o app.">
          <div className="grid gap-6 sm:grid-cols-2">
            <FormField label="E-mail">{(field) => <Input {...field} type="email" defaultValue="suporte@example.com" />}</FormField>
            <FormField label="Telefone" optional>{(field) => <Input {...field} type="tel" />}</FormField>
            <FormField label="Mensagem de boas-vindas" optional className="sm:col-span-2">{(field) => <Textarea {...field} />}</FormField>
          </div>
          <FormActions className="mt-6" saved guard={false} submitLabel="Salvar contato" />
        </Section>
      </form>
      <Section split title="Cadastro" description="O que as pessoas desta organização podem fazer.">
        <SwitchField checked={signup} onCheckedChange={setSignup} label="Permitir cadastro pelo site" description="Vale na hora para esta organização." />
        <SwitchField checked={approval} onCheckedChange={setApproval} label="Exigir aprovação" description="O cadastro só aparece depois de aprovado." />
      </Section>
    </div>
  )
}

export const Configuracoes = screen({
  name: 'Configurações',
  title: 'Organização',
  active: 'Organização',
  crumbs: [{ label: 'Início', href: '#' }, { label: 'Ajustes', href: '#' }],
  story: 'Uma `Section split` por assunto, cada uma com o próprio `FormActions`: salvar uma parte não mexe nas outras. As chaves (`SwitchField`) valem na hora, sem botão de salvar.',
  Content: SettingsContent,
})

function SignupContent() {
  const [step, setStep] = useState(0)
  const [cover, setCover] = useState<File | File[] | null>(null)
  return (
    <form className="max-w-4xl space-y-8" onSubmit={(event) => { event.preventDefault(); setStep(Math.min(step + 1, 2)) }}>
      <Stepper current={step} onCurrentChange={setStep} steps={['Dados', 'Equipe', 'Capa']} label="Etapas do cadastro" />
      {step === 0 ? (
        <Section title="Dados do projeto">
          <div className="grid gap-6 sm:grid-cols-2">
            <FormField label="Nome do projeto">{(field) => <Input {...field} defaultValue="Portal do cliente" />}</FormField>
            <FormField label="Código" optional description="Se vazio, o app cria um.">{(field) => <Input {...field} />}</FormField>
          </div>
        </Section>
      ) : step === 1 ? (
        <Section title="Equipe" description="Quem acompanha o projeto.">
          <div className="grid gap-6 sm:grid-cols-2">
            <FormField label="Responsável">{(field) => <Input {...field} defaultValue="Ana Souza" />}</FormField>
            <FormField label="E-mail da equipe">{(field) => <Input {...field} type="email" />}</FormField>
          </div>
        </Section>
      ) : (
        <Section title="Capa">
          <FormField label="Imagem de capa">{(field) => <FileUpload {...field} value={cover} onValueChange={setCover} accept="image/png,image/jpeg" acceptLabel="PNG ou JPG" maxSize={5} />}</FormField>
        </Section>
      )}
      <FormActions guard={false} onCancel={step > 0 ? () => setStep(step - 1) : undefined} cancelLabel="Voltar" submitLabel={step === 2 ? 'Concluir cadastro' : 'Continuar'} />
    </form>
  )
}

export const Cadastro = screen({
  name: 'Cadastro em etapas',
  title: 'Cadastrar projeto',
  active: 'Projetos',
  crumbs: [{ label: 'Início', href: '#' }, { label: 'Projetos', href: '#' }],
  story: '`Stepper` no alto, uma etapa por vez, e `FormActions` no fim com Voltar e Continuar. A última etapa conclui.',
  Content: SignupContent,
})

const days = ['15/12', '16/12', '17/12', '18/12', '19/12', '20/12', '21/12']
const signups = [{ name: 'Cadastro manual', data: [14, 10, 22, 18, 9, 4, 27] }, { name: 'Importação', data: [0, 120, 0, 45, 0, 0, 80] }]
const tickets = [{ name: 'Abertos', data: [3, 5, 2, 6, 1, 0, 4] }, { name: 'Resolvidos', data: [2, 4, 4, 3, 2, 1, 5] }]

function NumbersContent() {
  const [period, setPeriod] = useState<number | null>(7)
  return (
    <div className="space-y-6">
      <MetricGroup label="Resumo">
        <Metric label="Projetos cadastrados" value={1248} delta={8.4} deltaLabel="em relação a ontem" href="#" />
        <Metric label="Em andamento" value={902} description="72% dos cadastrados" href="#" />
        <Metric label="Entregas no prazo" value={63.2} format="percent" delta={-1.5} deltaLabel="na semana" />
        <Metric label="Chamados abertos" value={37} delta={-12} deltaLabel="na semana" inverse href="#" />
      </MetricGroup>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Cadastros por dia" unit="cadastros" period={period} onPeriodChange={setPeriod} categories={days} series={signups} />
        <ChartPanel title="Chamados de suporte" unit="chamados" type="bar" period={period} onPeriodChange={setPeriod} categories={days} series={tickets} />
      </div>
    </div>
  )
}

export const Numeros = screen({
  name: 'Números',
  title: 'Início',
  active: 'Início',
  crumbs: [],
  story: 'Números no alto (`MetricGroup`), gráficos abaixo (`ChartPanel`). Cada número leva à lista que ele conta. Na tela inicial, sem caminho (`breadcrumbs={[]}`).',
  Content: NumbersContent,
})
