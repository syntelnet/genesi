import { Breadcrumb } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Caminho até a tela atual, no cabeçalho, para voltar a um nível acima. O `AppLayout` já o desenha a partir de `breadcrumbs`.',
  avoid: 'Em telas de primeiro nível, que já estão no menu. Não inclua a própria tela: o nome dela é o título logo abaixo.',
  keyboard: [
    ['Tab', 'Passa pelos níveis'],
    ['Enter', 'Abre o nível'],
  ],
  content: 'Cada nível com o mesmo nome do item do menu ou do título da tela, sem abreviar.',
}

export default {
  id: 'componentes-breadcrumb',
  title: 'Componentes/Navegação/Breadcrumb',
  tags: ['stable'],
  component: Breadcrumb,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Caminho até a tela atual, no cabeçalho, acima do título. Não inclui a própria tela: o nome dela é o título logo abaixo. Cada tela informa o caminho em `<AppLayout :breadcrumbs="[...]">`; sem isso, aparece só "Início". No celular não aparece: o espaço do cabeçalho vai para o título. Com mais de 4 níveis, os do meio viram "…".',
      },
    },
  },
}

const home = { label: 'Início', href: '#' }

const render = (items, title) => () => ({
  components: { Breadcrumb },
  setup: () => ({ items, title }),
  template: `<div class="max-w-2xl space-y-1">
    <Breadcrumb :items="items" />
    <p class="font-heading text-[28px] font-semibold leading-tight">{{ title }}</p>
  </div>`,
})

export const UmNivel = { name: 'Um nível', render: render([home], 'Clientes') }
export const DoisNiveis = { name: 'Dois níveis', render: render([home, { label: 'Clientes', href: '#' }], 'Acme Co.') }
export const TresNiveis = {
  name: 'Três níveis',
  render: render([home, { label: 'Clientes', href: '#' }, { label: 'Acme Co.', href: '#' }], 'Editar cliente'),
}
export const Longo = {
  name: 'Caminho longo',
  render: render(
    [home, { label: 'Organizações', href: '#' }, { label: 'Região Sul', href: '#' }, { label: 'Escritório Centro', href: '#' }, { label: 'Membros', href: '#' }],
    'Convidar membro',
  ),
}
