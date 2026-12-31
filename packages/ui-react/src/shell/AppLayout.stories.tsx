import type { Meta, StoryObj } from '@storybook/react-vite'
import { AccountMenu, AppLayout } from '../neutral/shell'
import { Panel } from '../blocks/panel'
import { reactDocs } from '../lib/story'
import { accountLinks, context, menu, organizations, user } from './examples'

const meta = {
  id: 'padrões-applayout',
  title: 'Padrões e exemplos/Aplicação/AppLayout',
  tags: ['preview'],
  component: AppLayout,
  parameters: { layout: 'fullscreen', ...reactDocs('Casca do app: cabeçalho preso ao alto, menu lateral que minimiza (no celular, no botão de menu), conteúdo sobre o fundo da página e rodapé fixo. Itens do menu, conta, logotipo e rodapé vêm do projeto; o link é o do `GenesiProvider`.') },
  args: { title: 'Projetos' },
} satisfies Meta<typeof AppLayout>
export default meta
type Story = StoryObj<typeof meta>

const shell = (content: React.ReactNode, flush = false): Story['render'] => () => (
  <AppLayout
    title="Projetos"
    menu={menu()}
    breadcrumbs={[{ label: 'Início', href: '#' }, { label: 'Cadastros', href: '#' }]}
    flush={flush}
    logo={(collapsed) => <span className="font-heading text-2xl font-semibold text-foreground">{collapsed ? 'A' : 'Acme'}</span>}
    account={<AccountMenu user={user} context={context} links={accountLinks} switchTo={organizations} />}
    footer="Acme Co. · Administradora"
  >
    {content}
  </AppLayout>
)

export const Padrao: Story = {
  name: 'Padrão',
  render: shell(<Panel title="Conteúdo da tela" className="max-w-3xl"><p className="p-4 text-sm text-muted-foreground">A tela compõe componentes e padrões aqui dentro.</p></Panel>),
}
export const PontaAPonta: Story = {
  name: 'Lista de ponta a ponta',
  render: shell(<div className="flex flex-1 items-center justify-center border-t border-border bg-background text-sm text-muted-foreground">Tabela da lista (InfiniteTable)</div>, true),
}
export const SemMenu: Story = {
  name: 'Sem menu',
  render: () => <AppLayout title="Escolha a organização" breadcrumbs={[]} logo={() => <span className="font-heading text-2xl font-semibold">Acme</span>}><Panel title="Organizações" className="max-w-xl"><p className="p-4 text-sm text-muted-foreground">Sem itens no menu, o conteúdo ocupa a largura toda.</p></Panel></AppLayout>,
}
export const Celular: Story = { render: Padrao.render, globals: { viewport: { value: 'mobile', isRotated: false } } }
