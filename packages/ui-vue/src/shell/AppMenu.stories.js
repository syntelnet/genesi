import { ref } from 'vue'
import { AppMenu } from '../neutral/shell'
import { menu } from './examples.js'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Menu principal do app, o mesmo no computador e no celular, com grupos que abrem no lugar.',
  avoid: 'Em site, `SiteHeader`. Para ações de uma tela, a própria tela.',
  keyboard: [
    ['Tab', 'Passa pelos itens'],
    ['Enter', 'Abre o item ou o grupo'],
    ['Setas', 'Andam pela lista do grupo, minimizado'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Nomes curtos, iguais ao título de cada tela. Cada item e cada grupo com um ícone próprio: minimizado, só ele aparece.',
}

export default {
  id: 'padrões-appmenu',
  title: 'Padrões e exemplos/Aplicação/AppMenu',
  tags: ['preview'],
  component: AppMenu,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Menu principal, o mesmo no computador e no celular. Só desenha: os itens chegam do projeto já filtrados e com o ativo marcado (`active`). Grupos abrem no lugar e a escolha fica no navegador; minimizado, só os ícones, com o nome na dica, e o grupo abre a lista ao lado.',
      },
    },
  },
}

export const Aberto = {
  render: () => ({
    components: { AppMenu },
    setup: () => ({ items: menu() }),
    template: '<div class="w-64 border border-border bg-background py-4"><AppMenu :items="items" /></div>',
  }),
}
export const Minimizado = {
  render: () => ({
    components: { AppMenu },
    setup: () => ({ items: menu('Relatórios') }),
    template: '<div class="w-16 border border-border bg-background py-4"><AppMenu :items="items" collapsed /></div>',
  }),
}
export const SemGrupos = {
  name: 'Sem grupos',
  render: () => ({
    components: { AppMenu },
    setup: () => ({ items: menu('Início').filter((item) => !item.children), collapsed: ref(false) }),
    template: '<div class="w-64 border border-border bg-background py-4"><AppMenu :items="items" /></div>',
  }),
}
