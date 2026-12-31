import { AccountMenu } from '../neutral/shell'
import { accountLinks, context, organizations, user } from './examples.js'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Menu da conta no canto do cabeçalho: a pessoa, a organização, os links da conta, o tema, a troca de organização e o Sair.',
  avoid: 'Para ações da tela, a própria tela. Para navegação, `AppMenu`.',
  keyboard: [
    ['Tab', 'Chega ao botão; no painel, passa pelos links e opções'],
    ['Enter', 'Abre o painel'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Links com o nome da página (**Meu perfil**). **Sair** fica por último, separado.',
}

export default {
  id: 'padrões-accountmenu',
  title: 'Padrões e exemplos/Aplicação/AccountMenu',
  tags: ['preview'],
  component: AccountMenu,
  parameters: {
    docs: {
      guide,
      story: { inline: false, iframeHeight: 560 },
      description: {
        component:
          'Menu da conta, no canto do cabeçalho: a pessoa, a organização em que está, os links da conta, o tema escuro, a troca de organização (com busca a partir de `searchFrom`) e o Sair. O que cada perfil vê chega pronto do projeto; `switch` e `logout` avisam a escolha.',
      },
    },
  },
}

const render = (props) => () => ({
  components: { AccountMenu },
  setup: () => ({ user, context, accountLinks, organizations }),
  template: `<div class="flex justify-end border-b border-border bg-background"><AccountMenu :user="user" ${props} /></div>`,
})

export const Completo = { render: render(':context="context" :links="accountLinks" :switch-to="organizations"') }
export const SoAConta = { name: 'Só a conta', render: render(':links="accountLinks"') }
export const PoucasOrganizacoes = { name: 'Poucas organizações', render: render(':context="context" :links="accountLinks" :switch-to="organizations.slice(0, 3)"') }
