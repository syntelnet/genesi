// O que só a entrada publicada tem: o crédito, os lugares guardados da casca e a primeira cor sugerida. Não entra no site da
// documentação: aparece só na conferência do publicado (GENESI_DOCS=compat, em apps/docs-react)
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { ColorPicker } from '../components/color-picker'
import { SyntelCredit } from '../components/syntel-credit'
import { Panel } from '../blocks/panel'
import { AccountMenu, AppLayout, AuthLayout } from '../shell'
import { accountLinks, context, menu, organizations, user } from '../shell/examples'

const meta = {
  title: 'Compatibilidade/Entrada publicada',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta
export default meta
type Story = StoryObj

export const CascaComCredito: Story = {
  name: 'Casca com crédito',
  render: () => (
    <AppLayout
      title="Projetos"
      menu={menu()}
      breadcrumbs={[{ label: 'Início', href: '#' }]}
      credit="exemplo"
      logo={(collapsed) => <span className="font-heading text-2xl font-semibold text-foreground">{collapsed ? 'A' : 'Acme'}</span>}
      account={<AccountMenu user={user} context={context} links={accountLinks} switchTo={organizations} />}
      footer="Acme Co. · Administradora"
    >
      <Panel title="Conteúdo da tela" className="max-w-3xl"><p className="p-4 text-sm text-muted-foreground">A casca como os projetos atuais a usam.</p></Panel>
    </AppLayout>
  ),
}
export const CascaVazia: Story = {
  name: 'Casca vazia',
  render: () => <AppLayout title="Projetos" menu={menu()}><Panel title="Sem logotipo, rodapé e crédito" className="max-w-3xl"><p className="p-4 text-sm text-muted-foreground">Os lugares continuam guardados.</p></Panel></AppLayout>,
}
export const EntradaComCredito: Story = {
  name: 'Entrada com crédito',
  render: () => <AuthLayout title="Entrar" brand={<SyntelCredit source="exemplo" campaign="entrada" />}><p className="text-sm">Conteúdo da tela.</p></AuthLayout>,
}
const Colors = () => { const [value, setValue] = useState('#960018'); return <div className="max-w-sm"><ColorPicker value={value} onValueChange={setValue} aria-label="Cor" /></div> }
export const SugestoesDeCor: Story = { name: 'Sugestões de cor', parameters: { layout: 'padded' }, render: () => <Colors /> }
