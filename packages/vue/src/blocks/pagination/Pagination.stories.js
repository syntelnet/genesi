import { ref } from 'vue'
import Pagination from './Pagination.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'No rodapé de uma lista: o intervalo à vista, a página e as setas. Com rolagem infinita, acompanha a página à vista.',
  avoid: 'Em listas que cabem numa página. Para mais resultados num painel, um botão **Carregar mais**.',
  keyboard: [
    ['Tab', 'Passa pelas setas e pelo seletor de página'],
    ['Enter', 'Vai à página'],
    ['Setas', 'Trocam a página, no seletor'],
  ],
  content: 'Intervalo com o total: **51–75 de 1.037**. As setas têm nome para o leitor de tela: **Página anterior**, **Próxima página**.',
}

export default {
  id: 'padrões-pagination',
  title: 'Componentes/Navegação/Pagination',
  tags: ['stable'],
  component: Pagination,
  args: { page: 3, last: 42, perPage: 25, total: 1037 },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Posição na lista, no rodapé: o intervalo à vista ("51–75 de 1.037"), a página e as setas. O seletor de página é o do navegador, que no celular abre a roda nativa e aguenta centenas de páginas. Com rolagem infinita, `current` acompanha a página à vista. Emite `go` com o número da página; quem troca a página é a tela.',
      },
    },
  },
}

export const Livre = {
  render: (args) => ({
    components: { Pagination },
    setup: () => {
      const current = ref(args.page)
      return { args, current }
    },
    template: '<div class="max-w-3xl border border-border"><Pagination v-bind="args" v-model:page="current" /></div>',
  }),
}

export const PaginaUnica = {
  name: 'Uma página só',
  args: { page: 1, last: 1, perPage: 25, total: 12 },
  parameters: { docs: { description: { story: 'Com uma página, fica só o total, sem seletor nem setas.' } } },
  render: Livre.render,
}

export const SemTotal = {
  name: 'Sem o total',
  args: { perPage: undefined, total: undefined },
  parameters: { docs: { description: { story: 'Quando a quantidade não pode aparecer, como num site público: só a página e as setas.' } } },
  render: Livre.render,
}

export const NoCelular = {
  name: 'No celular',
  parameters: { viewport: { defaultViewport: 'mobile' } },
  render: Livre.render,
}
