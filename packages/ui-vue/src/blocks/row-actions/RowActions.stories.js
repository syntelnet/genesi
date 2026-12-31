import { ExternalLink, Eye, Pencil, Send, Trash2 } from 'lucide-vue-next'
import RowActions from './RowActions.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Ações de uma linha da lista, na coluna Ações do `DataTable`: ver, editar, outras e remover por último.',
  avoid: 'Para a ação principal da tela, a `ListToolbar`. Para ações sobre várias linhas, uma barra de seleção.',
  keyboard: [
    ['Tab', 'Passa pelas ações'],
    ['Enter', 'Executa a ação'],
    ['Setas', 'Andam pelo menu ⋯, no celular'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Verbo curto à vista (**Editar**) e o nome completo para o leitor de tela (**Editar Acme Co.**). O que o perfil não pode fazer fica escondido.',
}

export default {
  id: 'padrões-rowactions',
  title: 'Componentes/Ações/RowActions',
  tags: ['stable'],
  component: RowActions,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Ações de uma linha da lista, na coluna "Ações" do `DataTable`. Na tabela, um botão por ação, com o nome ao passar o mouse e o nome completo para o leitor de tela ("Editar Acme Co."). Nos cartões do celular, vira o menu ⋯ com os nomes escritos, porque ícone solto é ambíguo no toque: o `DataTable` entrega `mobile` no slot. Ordem fixa: ver, editar, as outras, remover por último. `hidden` esconde o que o perfil não pode fazer. `external` abre o link fora do app, numa aba nova.',
      },
    },
  },
}

const actions = [
  { label: 'Ver detalhes', icon: Eye, href: '#' },
  { label: 'Editar', icon: Pencil, href: '#' },
  { label: 'Reenviar convite', icon: Send, onClick: () => {} },
  { label: 'Remover', icon: Trash2, onClick: () => {}, danger: true },
]

export const NaTabela = {
  name: 'Na tabela',
  render: () => ({
    components: { RowActions },
    setup: () => ({ actions }),
    template: '<div class="flex max-w-md items-center justify-between border-b border-border py-3"><span class="text-sm">Acme Co.</span><RowActions subject="Acme Co." :actions="actions" /></div>',
  }),
}

export const SemPermissao = {
  name: 'Só o que o perfil pode',
  render: () => ({
    components: { RowActions },
    setup: () => ({ actions: actions.map((a) => ({ ...a, hidden: a.label !== 'Ver detalhes' })) }),
    template: '<div class="flex max-w-md items-center justify-between border-b border-border py-3"><span class="text-sm">Acme Co.</span><RowActions subject="Acme Co." :actions="actions" /></div>',
  }),
}

export const NoCelular = {
  name: 'No celular (menu)',
  render: () => ({
    components: { RowActions },
    setup: () => ({ actions }),
    template: '<div class="flex max-w-xs items-start justify-between border-b border-border py-3"><span class="text-sm">Acme Co.</span><RowActions subject="Acme Co." :actions="actions" mobile /></div>',
  }),
}

export const LinkExterno = {
  name: 'Link para fora do app',
  render: () => ({
    components: { RowActions },
    setup: () => ({
      actions: [
        { label: 'Abrir no Google Drive', icon: ExternalLink, href: 'https://drive.google.com/', external: true },
        { label: 'Editar', icon: Pencil, onClick: () => {} },
        { label: 'Excluir', icon: Trash2, onClick: () => {}, danger: true },
      ],
    }),
    template: '<div class="flex max-w-md items-center justify-between border-b border-border py-3"><span class="text-sm">Cartaz A3 para a vitrine</span><RowActions subject="Cartaz A3 para a vitrine" :actions="actions" /></div>',
  }),
}
