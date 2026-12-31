import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { AccountMenu } from '../neutral/shell'
import { reactDocs } from '../lib/story'
import { accountLinks, context, organizations, user } from './examples'

const meta = {
  id: 'padrões-accountmenu',
  title: 'Padrões e exemplos/Aplicação/AccountMenu',
  tags: ['preview'],
  component: AccountMenu,
  parameters: reactDocs('Menu da conta, no canto do cabeçalho: a pessoa, a organização em que está, os links da conta, o tema escuro, a troca de organização (com busca a partir de `searchFrom`) e o Sair. O que cada perfil vê chega pronto do projeto.'),
  args: { user },
} satisfies Meta<typeof AccountMenu>
export default meta
type Story = StoryObj<typeof meta>

const render = (props: Partial<ComponentProps<typeof AccountMenu>>): Story => ({
  render: () => <div className="flex justify-end border-b border-border bg-background"><AccountMenu user={user} {...props} /></div>,
})
export const Completo: Story = render({ context, links: accountLinks, switchTo: organizations })
export const SoAConta: Story = { name: 'Só a conta', ...render({ links: accountLinks }) }
export const PoucasOrganizacoes: Story = { name: 'Poucas organizações', ...render({ context, links: accountLinks, switchTo: organizations.slice(0, 3) }) }
