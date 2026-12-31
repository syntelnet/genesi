import { AccountMenu, AppLayout } from '../neutral/shell'
import { Panel } from '../blocks/panel'
import { accountLinks, context, menu, organizations, user } from './examples.js'

const guide = {
  use: 'Em toda tela do app depois da entrada: cabeçalho com o caminho e o título, menu lateral, conteúdo e rodapé. A tela só preenche o conteúdo.',
  avoid: 'Para entrar, cadastrar e recuperar a senha, `AuthLayout`. Para um site público, `SiteHeader` e as composições de site.',
  keyboard: [
    ['Tab', 'Logotipo, caminho, ações, conta, menu e conteúdo, nessa ordem'],
    ['Enter', 'Abre o item do menu, ou abre e fecha o grupo'],
    ['Esc', 'Fecha o menu do celular e o da conta'],
  ],
  content: 'O título é o nome da tela, sem verbo (**Projetos**), e o caminho leva até ela sem repeti-la. Os itens do menu são substantivos curtos e cada um tem ícone próprio: minimizado, só o ícone aparece.',
}

export default {
  id: 'padrões-applayout',
  title: 'Padrões e exemplos/Aplicação/AppLayout',
  tags: ['preview'],
  component: AppLayout,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      story: { inline: false, iframeHeight: 640 },
      description: {
        component:
          'Casca do app: cabeçalho preso ao alto, menu lateral que minimiza (no celular, no botão de menu), conteúdo sobre o fundo da página e rodapé fixo. Itens do menu, conta, logotipo e rodapé vêm do projeto; o link é o do plugin `genesi`. `flush` é para as listas de ponta a ponta.',
      },
    },
  },
}

const shell = (content, props = '') => () => ({
  components: { AccountMenu, AppLayout, Panel },
  setup: () => ({ menu: menu(), user, context, accountLinks, organizations }),
  template: `
    <AppLayout title="Projetos" :menu="menu" :breadcrumbs="[{ label: 'Início', href: '#' }, { label: 'Cadastros', href: '#' }]" ${props}>
      <template #logo="{ collapsed }"><span class="font-heading text-2xl font-semibold text-foreground">{{ collapsed ? 'A' : 'Acme' }}</span></template>
      <template #account><AccountMenu :user="user" :context="context" :links="accountLinks" :switch-to="organizations" /></template>
      <template #footer>Acme Co. · Administradora</template>
      ${content}
    </AppLayout>`,
})

export const Padrao = {
  name: 'Padrão',
  render: shell(`<Panel title="Conteúdo da tela" class="max-w-3xl"><p class="p-4 text-sm text-muted-foreground">A tela compõe componentes e padrões aqui dentro.</p></Panel>`),
}
export const PontaAPonta = {
  name: 'Lista de ponta a ponta',
  render: shell(`<div class="flex flex-1 items-center justify-center border-t border-border bg-background text-sm text-muted-foreground">Tabela da lista (InfiniteTable)</div>`, 'flush'),
}
export const SemMenu = {
  name: 'Sem menu',
  render: () => ({
    components: { AppLayout, Panel },
    template: `<AppLayout title="Escolha a organização" :breadcrumbs="[]"><template #logo><span class="font-heading text-2xl font-semibold">Acme</span></template><Panel title="Organizações" class="max-w-xl"><p class="p-4 text-sm text-muted-foreground">Sem itens no menu, o conteúdo ocupa a largura toda.</p></Panel></AppLayout>`,
  }),
}
export const Celular = { render: Padrao.render, globals: { viewport: { value: 'mobile', isRotated: false } } }
