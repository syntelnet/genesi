import Identity from './Identity.vue'
import StatusIndicator from '../status-indicator/StatusIndicator.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Quem ou o quê numa linha de lista ou num detalhe: foto ou logo, nome e uma linha de apoio.',
  avoid: 'Para só a foto, `Avatar`. Para a pessoa logada no cabeçalho, `AccountMenu`.',
  keyboard: [
    ['Tab', 'Chega ao nome, com `href`'],
    ['Enter', 'Abre o detalhe'],
  ],
  content: 'Nome completo; a linha de apoio com o que ajuda a distinguir (e-mail, cidade, papel). Texto longo corta com reticências.',
}

export default {
  id: 'padrões-identity',
  title: 'Componentes/Dados/Identity',
  tags: ['stable'],
  component: Identity,
  args: { name: 'Ana Maria Souza', detail: 'ana.souza@example.com', variant: 'person', size: 'sm' },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Quem ou o quê: foto ou logo, nome e uma linha de apoio. Pessoa é redonda e mostra iniciais; organização (`variant="org"`) são quadradas, com o logo inteiro (`object-contain`). Com `href`, o nome vira o link para o detalhe. Nome e detalhe cortam com reticências em vez de quebrar a linha da tabela.',
      },
    },
  },
}

export const Pessoa = {}
export const ComFoto = { name: 'Com foto', args: { image: './exemplos/pessoa.svg' } }
export const PretoEBranco = { name: 'Preto e branco', args: { image: './exemplos/pessoa.svg', grayscale: true } }
export const Organizacao = { name: 'Organização', args: { name: 'Vale Engenharia', detail: 'Engenharia · Sede', variant: 'org' } }
export const OrganizacaoComLogo = { name: 'Organização com logo', args: { name: 'Acme Co.', detail: 'Belo Horizonte, MG', variant: 'org', image: './exemplos/logo.svg' } }
export const ComLink = { name: 'Com link para o detalhe', args: { name: 'Norte Logística', detail: 'Transporte · Unidade Recife', variant: 'org', href: '#cliente' } }
export const NomeLongo = { name: 'Nome longo', render: (args) => ({ components: { Identity }, setup: () => ({ args }), template: '<div class="w-56 border border-dashed border-border p-2"><Identity v-bind="args" /></div>' }), args: { name: 'Associação Comercial e Empresarial de São José dos Campos', detail: 'contato@example.org', variant: 'org' } }
export const Tamanhos = {
  render: () => ({
    components: { Identity },
    template: '<div class="grid gap-4"><Identity name="Bruno Lima" detail="xs: listas densas" size="xs" /><Identity name="Bruno Lima" detail="sm: linha de tabela" /><Identity name="Bruno Lima" detail="base: cabeçalho do detalhe" size="base" /></div>',
  }),
}
export const NaLista = {
  name: 'Na lista de pessoas',
  parameters: { docs: { description: { story: 'Primeira coluna de uma lista de membros, com a situação ao lado.' } } },
  render: () => ({
    components: { Identity, StatusIndicator },
    setup: () => ({
      people: [
        { id: 1, name: 'Ana Maria Souza', email: 'ana@example.com', role: 'Administradora', active: true },
        { id: 2, name: 'Carlos Pereira', email: 'carlos@example.com', role: 'Editor', active: true },
        { id: 3, name: 'Júlia Ramos', email: 'julia@example.com', role: 'Leitora', active: false },
      ],
    }),
    template: `<ul class="max-w-2xl divide-y divide-border border-y border-border">
      <li v-for="person in people" :key="person.id" class="flex items-center justify-between gap-4 py-3">
        <Identity :name="person.name" :detail="person.email" href="#pessoa" />
        <span class="flex shrink-0 items-center gap-6 text-sm"><span class="hidden text-muted-foreground sm:inline">{{ person.role }}</span><StatusIndicator :status="person.active ? 'success' : 'neutral'">{{ person.active ? 'Ativa' : 'Inativa' }}</StatusIndicator></span>
      </li>
    </ul>`,
  }),
}
