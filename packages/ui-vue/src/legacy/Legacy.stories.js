// O que só a entrada publicada tem: o crédito, os lugares guardados da casca e a primeira cor sugerida. Não entra no site da
// documentação: aparece só na conferência do publicado (GENESI_DOCS=compat, em apps/docs)
import { ref } from 'vue'
import { ColorPicker } from '../components/color-picker'
import { SyntelCredit } from '../components/syntel-credit'
import { Panel } from '../blocks/panel'
import { AccountMenu, AppLayout, AuthLayout } from '../shell'
import { accountLinks, context, menu, organizations, user } from '../shell/examples.js'

export default {
  title: 'Compatibilidade/Entrada publicada',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
}

export const CascaComCredito = {
  name: 'Casca com crédito',
  render: () => ({
    components: { AccountMenu, AppLayout, Panel },
    setup: () => ({ menu: menu(), user, context, accountLinks, organizations }),
    template: `
      <AppLayout title="Projetos" :menu="menu" :breadcrumbs="[{ label: 'Início', href: '#' }]" credit="exemplo">
        <template #logo="{ collapsed }"><span class="font-heading text-2xl font-semibold text-foreground">{{ collapsed ? 'A' : 'Acme' }}</span></template>
        <template #account><AccountMenu :user="user" :context="context" :links="accountLinks" :switch-to="organizations" /></template>
        <template #footer>Acme Co. · Administradora</template>
        <Panel title="Conteúdo da tela" class="max-w-3xl"><p class="p-4 text-sm text-muted-foreground">A casca como os projetos atuais a usam.</p></Panel>
      </AppLayout>`,
  }),
}
export const CascaVazia = {
  name: 'Casca vazia',
  render: () => ({
    components: { AppLayout, Panel },
    setup: () => ({ menu: menu() }),
    template: `<AppLayout title="Projetos" :menu="menu"><Panel title="Sem logotipo, rodapé e crédito" class="max-w-3xl"><p class="p-4 text-sm text-muted-foreground">Os lugares continuam guardados.</p></Panel></AppLayout>`,
  }),
}
export const EntradaComCredito = {
  name: 'Entrada com crédito',
  render: () => ({
    components: { AuthLayout, SyntelCredit },
    template: `<AuthLayout title="Entrar"><p class="text-sm">Conteúdo da tela.</p><template #brand><SyntelCredit source="exemplo" campaign="entrada" /></template></AuthLayout>`,
  }),
}
export const SugestoesDeCor = {
  name: 'Sugestões de cor',
  parameters: { layout: 'padded' },
  render: () => ({ components: { ColorPicker }, setup: () => ({ value: ref('#960018') }), template: '<div class="max-w-sm"><ColorPicker v-model="value" aria-label="Cor" /></div>' }),
}
