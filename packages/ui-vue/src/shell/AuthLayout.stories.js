import { AuthLayout } from '.'
import { Button } from '../components/button'
import { Input } from '../components/input'
import { PasswordInput } from '../components/password-input'
import { TextLink } from '../components/text-link'
import { SyntelCredit } from '../components/syntel-credit'
import { FormField } from '../blocks/form-field'

const guide = {
  use: 'Nas telas antes de entrar no app: entrar, cadastrar, criar e recuperar a senha, código de dois fatores e avisos de página inteira.',
  avoid: 'Dentro do app, `AppLayout`. Para uma confirmação no meio de uma tarefa, `ConfirmDialog`.',
  content: 'O título diz a tarefa em uma ou duas palavras (**Entrar**, **Criar senha**); a descrição, de onde vêm os dados. O botão repete o título. Campos grandes (`size="lg"`) e o botão principal com `h-14`.',
}

export default {
  title: 'Padrões/AuthLayout',
  tags: ['preview'],
  component: AuthLayout,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      story: { inline: false, iframeHeight: 640 },
      description: {
        component:
          'Telas de entrada: cartão no centro sobre o fundo do projeto (`#background`), com o logotipo à esquerda e o título à direita, para caber sem rolar no celular. `wide` alarga o cartão para um cadastro.',
      },
    },
  },
}

export const Entrar = {
  render: () => ({
    components: { AuthLayout, Button, FormField, Input, PasswordInput, SyntelCredit, TextLink },
    template: `
      <AuthLayout title="Entrar" description="Use o e-mail cadastrado na sua organização.">
        <template #logo><span class="font-heading text-3xl font-semibold">Acme</span></template>
        <form class="space-y-4" @submit.prevent>
          <FormField label="E-mail" v-slot="{ field }"><Input v-bind="field" type="email" size="lg" autocomplete="email" /></FormField>
          <FormField label="Senha" v-slot="{ field }"><PasswordInput v-bind="field" size="lg" autocomplete="current-password" /></FormField>
          <Button type="submit" class="h-14 w-full">Entrar</Button>
        </form>
        <template #footer><TextLink href="#">Esqueci a senha</TextLink></template>
        <template #brand><SyntelCredit source="genesi" campaign="entrada" /></template>
      </AuthLayout>`,
  }),
}
export const ComFundo = {
  name: 'Com fundo do projeto',
  render: () => ({
    components: { AuthLayout, Button, FormField, Input },
    template: `
      <AuthLayout title="Recuperar senha" description="Enviamos um link para o e-mail cadastrado.">
        <template #background><div class="h-full w-full bg-layer-accent" /></template>
        <template #logo><span class="font-heading text-3xl font-semibold">Acme</span></template>
        <form class="space-y-4" @submit.prevent>
          <FormField label="E-mail" v-slot="{ field }"><Input v-bind="field" type="email" size="lg" /></FormField>
          <Button type="submit" class="h-14 w-full">Enviar link</Button>
        </form>
      </AuthLayout>`,
  }),
}
