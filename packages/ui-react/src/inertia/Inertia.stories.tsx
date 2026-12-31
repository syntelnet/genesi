import { useState, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { App } from '@inertiajs/react'
import { InfiniteTable, NewPasswordForm, type NewPasswordData, type NewPasswordFormState } from '.'
import { AuthLayout } from '../neutral/shell'
import { StatusIndicator } from '../blocks/status-indicator'
import { reactDocs } from '../lib/story'

const meta = {
  id: 'extras-inertia',
  title: 'Referência/Inertia',
  tags: ['preview'],
  component: InfiniteTable,
  parameters: reactDocs('Adaptador do Inertia, em `@syntelnet/ui-react/inertia`: o que depende dele de verdade, num caminho separado, para o resto do pacote seguir sem ele. Instale `@inertiajs/react`. Nesta documentação não há servidor: a lista mostra só a primeira página.'),
} satisfies Meta
export default meta
type Story = StoryObj

const rows = Array.from({ length: 8 }, (_, index) => ({ id: index + 1, name: `Projeto ${index + 1}`, status: index % 3 ? 'success' : 'warning' }))
const page = { data: rows, total: 64, per_page: 8, last_page: 8, current_page: 1 }
const columns = [
  { id: 'name', label: 'Projeto', sortable: true, role: 'title' as const },
  { id: 'status', label: 'Situação' },
]

// Sem servidor, a história começa o Inertia com uma página de exemplo, de página única
const startInertia = (Story: () => ReactNode) => {
  const Page = () => <Story />
  return (
    <App
      initialPage={{
        component: 'Exemplo', url: '/projetos', version: null, props: { projects: page, errors: {} },
        scrollProps: { projects: { pageName: 'page', previousPage: null, nextPage: null, currentPage: 1, reset: false } },
        clearHistory: false, encryptHistory: false, flash: {}, rememberedState: {},
      }}
      initialComponent={Page}
      resolveComponent={() => Page}
    />
  )
}

export const ListaInfinita: Story = {
  name: 'Lista com rolagem infinita',
  decorators: [startInertia],
  render: () => (
    <div className="flex flex-col border border-border lg:h-[28rem]">
      <InfiniteTable
        page={page}
        data="projects"
        columns={columns}
        caption="Projetos"
        cells={{ status: (row) => <StatusIndicator status={row.status as 'success' | 'warning'}>{row.status === 'success' ? 'Em andamento' : 'Atrasado'}</StatusIndicator> }}
      />
    </div>
  ),
}

// O form do useForm, sem servidor: guarda os valores e os erros, e não envia nada
function useStoryForm(initial: NewPasswordData) {
  const [data, setValues] = useState(initial)
  const [errors, setErrors] = useState<Partial<Record<keyof NewPasswordData, string>>>({})
  return {
    data,
    errors,
    processing: false,
    setData: (key: keyof NewPasswordData, value: string) => setValues((current) => ({ ...current, [key]: value })),
    setError: (key: keyof NewPasswordData, message: string) => setErrors((current) => ({ ...current, [key]: message })),
    clearErrors: () => setErrors({}),
    post: () => {},
    reset: () => {},
  } satisfies NewPasswordFormState
}

function NewPasswordDemo() {
  const form = useStoryForm({ email: 'ana.souza@example.com', password: '', password_confirmation: '' })
  return (
    <AuthLayout title="Criar senha" description="Para entrar pela primeira vez." logo={<span className="font-heading text-3xl font-semibold">Acme</span>}>
      <NewPasswordForm form={form} action="#" />
    </AuthLayout>
  )
}

export const SenhaNova: Story = {
  name: 'Senha nova',
  parameters: { layout: 'fullscreen' },
  decorators: [startInertia],
  render: () => <NewPasswordDemo />,
}
