import { Separator } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Linha fina entre grupos de um mesmo bloco: itens de um menu, ações de uma barra, blocos de um painel.',
  avoid: 'Entre partes de uma tela, `Section` já traz a linha. Entre linhas de uma lista, as bordas da própria lista.',
}

export default {
  id: 'componentes-separator',
  title: 'Componentes/Estrutura/Separator',
  tags: ['stable'],
  component: Separator,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Linha fina entre grupos de conteúdo, na horizontal ou na vertical. É só enfeite: o leitor de tela não a anuncia.',
      },
    },
  },
}

export const Horizontal = {
  render: () => ({
    components: { Separator },
    template: '<div class="max-w-sm text-sm"><p>Dados pessoais</p><Separator class="my-4" /><p>Endereço</p></div>',
  }),
}
export const Vertical = {
  render: () => ({
    components: { Separator },
    template: '<div class="flex h-6 items-center gap-4 text-sm"><span>Cliente</span><Separator orientation="vertical" /><span>Serviços</span><Separator orientation="vertical" /><span>Belo Horizonte</span></div>',
  }),
}
