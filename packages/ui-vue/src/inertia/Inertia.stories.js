import { reactive } from 'vue'
import { router } from '@inertiajs/vue3'
import { InfiniteTable, NewPasswordForm } from '.'
import { AuthLayout } from '../neutral/shell'
import { StatusIndicator } from '../blocks/status-indicator'

const guide = {
  use: 'Em projeto com Inertia (2.x): lista de ponta a ponta com rolagem infinita (`InfiniteTable` com `useServerList`), aviso rápido a partir da mensagem do servidor (`showFlashAsToast`), reenvio depois de página expirada (`useExpiredRetry`), senha nova (`NewPasswordForm`) e a navegação do plugin (`inertiaNavigation`).',
  avoid: 'Sem Inertia, use `DataTable` com `Pagination` e o link do próprio roteador no plugin `genesi`. Foco, campos obrigatórios e Enter que passa ao próximo campo não dependem do Inertia: ficam em `lib/form` (`requireFields`, `enterToNext`, `focusOnDesktop`).',
  content: 'No Laravel, a lista vem de `Inertia::scroll(...->paginate())`, e a mensagem do aviso, de `with(\'success\', \'Projeto salvo\')` no controller.',
}

export default {
  id: 'extras-inertia',
  title: 'Referência/Inertia',
  tags: ['preview'],
  component: InfiniteTable,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Adaptador do Inertia: o que depende dele de verdade, num caminho separado, para o resto do pacote seguir sem ele. Importe de `@syntelnet/ui-vue/inertia` e instale `@inertiajs/vue3`. Nesta documentação não há servidor: a lista mostra só a primeira página.',
      },
    },
  },
}

const rows = Array.from({ length: 8 }, (_, index) => ({ id: index + 1, name: `Projeto ${index + 1}`, status: index % 3 ? 'success' : 'warning' }))
const page = { data: rows, total: 64, per_page: 8, last_page: 8, current_page: 1 }
const columns = [
  { id: 'name', label: 'Projeto', sortable: true, role: 'title' },
  { id: 'status', label: 'Situação' },
]

// Sem servidor, a história começa o router do Inertia com uma página de exemplo, de página única
const startInertia = (story) => {
  router.init({
    initialPage: {
      component: 'Exemplo', url: '/projetos', version: null, props: { projects: page },
      scrollProps: { projects: { pageName: 'page', previousPage: null, nextPage: null, currentPage: 1, reset: false } },
    },
    resolveComponent: () => ({}),
    swapComponent: async () => {},
  })
  return story()
}

export const ListaInfinita = {
  name: 'Lista com rolagem infinita',
  decorators: [startInertia],
  render: () => ({
    components: { InfiniteTable, StatusIndicator },
    setup: () => ({ page, columns }),
    template: `
      <div class="flex flex-col border border-border lg:h-[28rem]">
        <InfiniteTable :page="page" data="projects" :columns="columns" caption="Projetos">
          <template #cell-status="{ row }"><StatusIndicator :status="row.status">{{ row.status === 'success' ? 'Em andamento' : 'Atrasado' }}</StatusIndicator></template>
        </InfiniteTable>
      </div>`,
  }),
}

export const SenhaNova = {
  name: 'Senha nova',
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components: { AuthLayout, NewPasswordForm },
    setup: () => ({
      form: reactive({
        email: 'ana.souza@example.com', password: '', password_confirmation: '', errors: {}, processing: false,
        post() {}, reset() {}, clearErrors() { this.errors = {} }, setError(key, message) { this.errors[key] = message },
      }),
    }),
    template: `
      <AuthLayout title="Criar senha" description="Para entrar pela primeira vez.">
        <template #logo><span class="font-heading text-3xl font-semibold">Acme</span></template>
        <NewPasswordForm :form="form" action="#" />
      </AuthLayout>`,
  }),
}
