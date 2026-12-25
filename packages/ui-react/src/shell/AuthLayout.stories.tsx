import type { Meta, StoryObj } from '@storybook/react-vite'
import { AuthLayout } from '.'
import { FormField } from '../blocks/form-field'
import { Button } from '../components/button'
import { Input } from '../components/input'
import { PasswordInput } from '../components/password-input'
import { SyntelCredit } from '../components/syntel-credit'
import { TextLink } from '../components/text-link'
import { reactDocs } from '../lib/story'

const meta = {
  title: 'Padrões/AuthLayout',
  tags: ['preview'],
  component: AuthLayout,
  parameters: { layout: 'fullscreen', ...reactDocs('Telas de entrada: cartão no centro sobre o fundo do projeto (`background`), com o logotipo à esquerda e o título à direita, para caber sem rolar no celular. `wide` alarga o cartão para um cadastro.') },
  args: { title: 'Entrar' },
} satisfies Meta<typeof AuthLayout>
export default meta
type Story = StoryObj<typeof meta>

const logo = <span className="font-heading text-3xl font-semibold">Acme</span>

export const Entrar: Story = {
  render: () => (
    <AuthLayout title="Entrar" description="Use o e-mail cadastrado na sua organização." logo={logo} footer={<TextLink href="#">Esqueci a senha</TextLink>} brand={<SyntelCredit source="genesi" campaign="entrada" />}>
      <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
        <FormField label="E-mail">{(field) => <Input {...field} type="email" size="lg" autoComplete="email" />}</FormField>
        <FormField label="Senha">{(field) => <PasswordInput {...field} size="lg" autoComplete="current-password" />}</FormField>
        <Button type="submit" className="h-14 w-full">Entrar</Button>
      </form>
    </AuthLayout>
  ),
}
export const ComFundo: Story = {
  name: 'Com fundo do projeto',
  render: () => (
    <AuthLayout title="Recuperar senha" description="Enviamos um link para o e-mail cadastrado." logo={logo} background={<div className="h-full w-full bg-layer-accent" />}>
      <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
        <FormField label="E-mail">{(field) => <Input {...field} type="email" size="lg" />}</FormField>
        <Button type="submit" className="h-14 w-full">Enviar link</Button>
      </form>
    </AuthLayout>
  ),
}
