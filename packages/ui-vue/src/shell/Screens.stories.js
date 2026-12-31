// Modelos de tela do app: como os componentes e padrões se juntam dentro do AppLayout. Uma tela nova começa pelo
// modelo mais parecido. Tudo com dados inventados; na tela real, os dados e as ações vêm do projeto.
import { computed, ref } from 'vue'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-vue-next'
import { AccountMenu, AppLayout } from '../neutral/shell'
import { Button } from '../components/button'
import { IconTile } from '../components/icon-tile'
import { Input } from '../components/input'
import { Textarea } from '../components/textarea'
import { ChartPanel } from '../blocks/chart-panel'
import { CountFilter } from '../blocks/count-filter'
import { DataTable } from '../blocks/data-table'
import { DetailList } from '../blocks/detail-list'
import { FileUpload } from '../blocks/file-upload'
import { FormActions } from '../blocks/form-actions'
import { FormField } from '../blocks/form-field'
import { ListToolbar } from '../blocks/list-toolbar'
import { Metric } from '../blocks/metric'
import { MetricGroup } from '../blocks/metric-group'
import { PageHeader } from '../blocks/page-header'
import { RowActions } from '../blocks/row-actions'
import { Section } from '../blocks/section'
import { StatusIndicator } from '../blocks/status-indicator'
import { Stepper } from '../blocks/stepper'
import { SwitchField } from '../blocks/switch-field'
import { Tag } from '../blocks/tag'
import { accountLinks, context, menu, organizations, user } from './examples.js'

export default {
  id: 'modelos-telas-do-app',
  title: 'Padrões e exemplos/Telas do app',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
}

const components = {
  AccountMenu, AppLayout, Button, ChartPanel, CountFilter, DataTable, DetailList, FileUpload, FormActions, FormField, IconTile, Input,
  ListToolbar, Metric, MetricGroup, PageHeader, RowActions, Section, StatusIndicator, Stepper, SwitchField, Tag, Textarea, Plus,
}

// A casca é a mesma em todas: só o título, o caminho, o item ativo e o conteúdo mudam
const screen = ({ name, story, title, active, crumbs = "[{ label: 'Início', href: '#' }]", flush = false, setup = () => ({}), content }) => ({
  name,
  parameters: { docs: { description: { story } } },
  render: () => ({
    components,
    setup: () => ({ menu: menu(active), user, context, accountLinks, organizations, ...setup() }),
    template: `
      <AppLayout title="${title}" :menu="menu" :breadcrumbs="${crumbs}" ${flush ? 'flush' : ''}>
        <template #logo="{ collapsed }"><span class="font-heading text-2xl font-semibold text-foreground">{{ collapsed ? 'A' : 'Acme' }}</span></template>
        <template #account><AccountMenu :user="user" :context="context" :links="accountLinks" :switch-to="organizations" /></template>
        <template #footer>Acme Co. · Administradora</template>
        ${content}
      </AppLayout>`,
  }),
})

/* Dados inventados */

const projects = [
  { id: 1, name: 'Portal do cliente', category: 'Tecnologia', color: 'blue', icon: 'Laptop', status: 'success', updated: '2027-01-08' },
  { id: 2, name: 'Reforma da sede', category: 'Obras', color: 'orange', icon: 'Hammer', status: 'warning', updated: '2026-12-20' },
  { id: 3, name: 'Campanha de inverno', category: 'Marketing', color: 'pink', icon: 'Megaphone', status: 'neutral', updated: '2027-01-11' },
  { id: 4, name: 'Treinamento das equipes', category: 'Pessoas', color: 'teal', icon: 'GraduationCap', status: 'success', updated: '2027-01-02' },
]
const labels = { success: 'Em andamento', warning: 'Atrasado', neutral: 'Encerrado' }
const day = (value) => value.split('-').reverse().join('/')

export const Lista = screen({
  name: 'Lista',
  title: 'Projetos',
  active: 'Projetos',
  crumbs: "[{ label: 'Início', href: '#' }, { label: 'Cadastros', href: '#' }]",
  flush: true,
  story: 'Lista de ponta a ponta (`flush`): `CountFilter` com a fila de trabalho, `ListToolbar` com a busca e a ação principal, `DataTable` com as ações de cada linha em `RowActions`. O total vai no título; a contagem vem do servidor, com a mesma regra do filtro.',
  setup: () => {
    const picked = ref('all')
    const search = ref('')
    const rows = computed(() => projects.filter((row) => (picked.value === 'all' || row.status === picked.value) && row.name.toLowerCase().includes(search.value.toLowerCase())))
    return {
      picked, search, rows, labels, day,
      options: [{ value: 'all', label: 'Todos', count: 4 }, { value: 'warning', label: 'Atrasados', count: 1 }, { value: 'success', label: 'Em andamento', count: 2 }],
      columns: [
        { id: 'name', label: 'Projeto', sortable: true, role: 'title' },
        { id: 'status', label: 'Situação' },
        { id: 'updated', label: 'Atualizado', sortable: true },
        { id: 'actions', role: 'actions', class: 'w-12 px-0' },
      ],
      actions: (row) => [
        { label: 'Ver detalhes', icon: Eye, href: '#' },
        { label: 'Editar', icon: Pencil, href: '#' },
        { label: 'Excluir', icon: Trash2, onClick: () => {}, danger: true },
      ],
    }
  },
  content: `
    <CountFilter v-model="picked" :options="options" label="Situação" unit="projetos" />
    <ListToolbar v-model:search="search" search-label="Buscar projeto">
      <template #primary><Button size="lg">Cadastrar projeto <Plus class="ml-4" /></Button></template>
    </ListToolbar>
    <DataTable caption="Projetos" :columns="columns" :rows="rows">
      <template #cell-name="{ row }"><span class="flex items-center gap-3"><IconTile :icon="row.icon" :color="row.color" size="sm" /><span><span class="block font-medium">{{ row.name }}</span><span class="block text-xs text-muted-foreground">{{ row.category }}</span></span></span></template>
      <template #cell-status="{ row }"><StatusIndicator :status="row.status">{{ labels[row.status] }}</StatusIndicator></template>
      <template #cell-updated="{ row }"><span class="tabular-nums">{{ day(row.updated) }}</span></template>
      <template #cell-actions="{ row }"><RowActions :actions="actions(row)" :subject="row.name" /></template>
    </DataTable>`,
})

export const Detalhe = screen({
  name: 'Detalhe',
  title: 'Portal do cliente',
  active: 'Projetos',
  crumbs: "[{ label: 'Início', href: '#' }, { label: 'Projetos', href: '#' }]",
  story: '`PageHeader` com a situação e as ações, depois uma `Section split` por assunto com `DetailList`. O caminho no cabeçalho leva de volta à lista.',
  setup: () => ({
    data: [
      { key: 'name', label: 'Nome', value: 'Portal do cliente' },
      { key: 'category', label: 'Categoria', value: 'Tecnologia' },
      { key: 'owner', label: 'Responsável', value: 'Ana Souza' },
      { key: 'code', label: 'Código', value: 'PRJ-2027-014', copy: true },
    ],
    contact: [
      { key: 'email', label: 'E-mail da equipe', value: 'portal@example.com', copy: true },
      { key: 'phone', label: 'Telefone', value: '(11) 5550-0101', copy: true },
      { key: 'notes', label: 'Observações', value: 'Entrega da primeira fase prevista para março.', wide: true },
    ],
  }),
  content: `
    <div class="max-w-5xl space-y-10">
      <PageHeader description="Cadastrado em 21/12/2026 por Ana Souza.">
        <template #meta><StatusIndicator status="success">Em andamento</StatusIndicator><Tag>Prioridade alta</Tag></template>
        <template #actions><Button variant="outline">Encerrar</Button><Button>Editar projeto</Button></template>
      </PageHeader>
      <Section split title="Dados do projeto"><DetailList :items="data" /></Section>
      <Section split title="Contato"><DetailList :items="contact" /></Section>
    </div>`,
})

export const Configuracoes = screen({
  name: 'Configurações',
  title: 'Organização',
  active: 'Organização',
  crumbs: "[{ label: 'Início', href: '#' }, { label: 'Ajustes', href: '#' }]",
  story: 'Uma `Section split` por assunto, cada uma com o próprio `FormActions`: salvar uma parte não mexe nas outras. As chaves (`SwitchField`) valem na hora, sem botão de salvar.',
  setup: () => ({ name: ref('Acme Co.'), dirty: ref(false), signup: ref(true), approval: ref(false) }),
  content: `
    <div class="max-w-5xl space-y-10">
      <form @submit.prevent @input="dirty = true">
        <Section split title="Nome da organização" description="Aparece no app e nos e-mails enviados.">
          <FormField label="Nome" v-slot="{ field }"><Input v-bind="field" v-model="name" /></FormField>
          <FormActions class="mt-6" :dirty="dirty" :guard="false" submit-label="Salvar nome" />
        </Section>
      </form>
      <form @submit.prevent>
        <Section split title="Contato do suporte" description="Para onde vão as dúvidas de quem usa o app.">
          <div class="grid gap-6 sm:grid-cols-2">
            <FormField label="E-mail" v-slot="{ field }"><Input v-bind="field" type="email" default-value="suporte@example.com" /></FormField>
            <FormField label="Telefone" optional v-slot="{ field }"><Input v-bind="field" type="tel" /></FormField>
            <FormField label="Mensagem de boas-vindas" optional class="sm:col-span-2" v-slot="{ field }"><Textarea v-bind="field" /></FormField>
          </div>
          <FormActions class="mt-6" saved :guard="false" submit-label="Salvar contato" />
        </Section>
      </form>
      <Section split title="Cadastro" description="O que as pessoas desta organização podem fazer.">
        <SwitchField v-model="signup" label="Permitir cadastro pelo site" description="Vale na hora para esta organização." />
        <SwitchField v-model="approval" label="Exigir aprovação" description="O cadastro só aparece depois de aprovado." />
      </Section>
    </div>`,
})

export const Cadastro = screen({
  name: 'Cadastro em etapas',
  title: 'Cadastrar projeto',
  active: 'Projetos',
  crumbs: "[{ label: 'Início', href: '#' }, { label: 'Projetos', href: '#' }]",
  story: '`Stepper` no alto, uma etapa por vez, e `FormActions` no fim com Voltar e Continuar. A última etapa conclui.',
  setup: () => ({ step: ref(0), cover: ref(null) }),
  content: `
    <form class="max-w-4xl space-y-8" @submit.prevent="step = Math.min(step + 1, 2)">
      <Stepper v-model:current="step" :steps="['Dados', 'Equipe', 'Capa']" label="Etapas do cadastro" />
      <Section v-if="step === 0" title="Dados do projeto">
        <div class="grid gap-6 sm:grid-cols-2">
          <FormField label="Nome do projeto" v-slot="{ field }"><Input v-bind="field" default-value="Portal do cliente" /></FormField>
          <FormField label="Código" optional description="Se vazio, o app cria um." v-slot="{ field }"><Input v-bind="field" /></FormField>
        </div>
      </Section>
      <Section v-else-if="step === 1" title="Equipe" description="Quem acompanha o projeto.">
        <div class="grid gap-6 sm:grid-cols-2">
          <FormField label="Responsável" v-slot="{ field }"><Input v-bind="field" default-value="Ana Souza" /></FormField>
          <FormField label="E-mail da equipe" v-slot="{ field }"><Input v-bind="field" type="email" /></FormField>
        </div>
      </Section>
      <Section v-else title="Capa">
        <FormField label="Imagem de capa" v-slot="{ field }"><FileUpload v-bind="field" v-model="cover" accept="image/png,image/jpeg" accept-label="PNG ou JPG" :max-size="5" /></FormField>
      </Section>
      <FormActions :guard="false" :on-cancel="step > 0 ? () => step-- : null" cancel-label="Voltar" :submit-label="step === 2 ? 'Concluir cadastro' : 'Continuar'" />
    </form>`,
})

export const Numeros = screen({
  name: 'Números',
  title: 'Início',
  active: 'Início',
  crumbs: '[]',
  story: 'Números no alto (`MetricGroup`), gráficos abaixo (`ChartPanel`). Cada número leva à lista que ele conta. Na tela inicial, sem caminho (`breadcrumbs="[]"`).',
  setup: () => ({
    period: ref(7),
    days: ['15/12', '16/12', '17/12', '18/12', '19/12', '20/12', '21/12'],
    signups: [{ name: 'Cadastro manual', data: [14, 10, 22, 18, 9, 4, 27] }, { name: 'Importação', data: [0, 120, 0, 45, 0, 0, 80] }],
    tickets: [{ name: 'Abertos', data: [3, 5, 2, 6, 1, 0, 4] }, { name: 'Resolvidos', data: [2, 4, 4, 3, 2, 1, 5] }],
  }),
  content: `
    <div class="space-y-6">
      <MetricGroup label="Resumo">
        <Metric label="Projetos cadastrados" :value="1248" :delta="8.4" delta-label="em relação a ontem" href="#" />
        <Metric label="Em andamento" :value="902" description="72% dos cadastrados" href="#" />
        <Metric label="Entregas no prazo" :value="63.2" format="percent" :delta="-1.5" delta-label="na semana" />
        <Metric label="Chamados abertos" :value="37" :delta="-12" delta-label="na semana" inverse href="#" />
      </MetricGroup>
      <div class="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Cadastros por dia" unit="cadastros" v-model:period="period" :categories="days" :series="signups" />
        <ChartPanel title="Chamados de suporte" unit="chamados" type="bar" v-model:period="period" :categories="days" :series="tickets" />
      </div>
    </div>`,
})
