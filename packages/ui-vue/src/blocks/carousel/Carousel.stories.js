import Carousel from './Carousel.vue'
import Tag from '../tag/Tag.vue'
import { Card } from '../../components/card'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Fileira que rola para o lado, quando os itens não cabem: cards de um catálogo, depoimentos, imagens.',
  avoid: 'Para poucos itens que cabem, uma grade. Para escolher entre opções, `ContentSwitcher`. Nada essencial escondido depois do primeiro item.',
  keyboard: [
    ['Tab', 'Chega à fileira e aos botões'],
    ['Seta para a direita', 'Rola para o próximo item'],
    ['Seta para a esquerda', 'Rola para o item anterior'],
  ],
  content: '`label` dá nome à fileira (**Depoimentos**). Nada roda sozinho; os botões dizem a direção: **Próximos**, **Anteriores**.',
}

export default {
  id: 'padrões-carousel',
  title: 'Componentes/Mídia/Carousel',
  tags: ['preview'],
  component: Carousel,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Fileira que rola para o lado: cards de um catálogo, depoimentos, uma imagem por vez. A rolagem é a do navegador (dedo, trackpad e teclado, com a fileira em foco), com parada em cada item; os botões andam uma página e se apagam nas pontas, e só aparecem quando há o que rolar. A largura de cada item vem dele. `counter` mostra a posição ("01 / 04") e avisa o leitor de tela. Nada roda sozinho.',
      },
    },
  },
  args: { label: 'Modelos', counter: false },
}

const items = [
  { title: 'Painel de indicadores', type: 'Modelo', image: 'painel', badge: 'Novo' },
  { title: 'Agenda da equipe', type: 'Modelo', image: 'agenda' },
  { title: 'Mapa de processos', type: 'Guia', image: 'mapa' },
  { title: 'Relatório mensal', type: 'Modelo', image: 'relatorio' },
  { title: 'Apresentação de resultados', type: 'Guia', image: 'apresentacao' },
  { title: 'Calculadora de prazos', type: 'Ferramenta', image: 'calculadora' },
]

export const Padrao = {
  name: 'Fileira de cards',
  render: (args) => ({
    components: { Carousel, Card, Tag },
    setup: () => ({ args, items }),
    template: `<Carousel v-bind="args">
      <template #header><h2 class="font-heading text-2xl font-semibold">Modelos</h2></template>
      <Card v-for="item in items" :key="item.title" href="#" class="group w-72 overflow-hidden">
        <div class="relative aspect-video overflow-hidden bg-layer"><img :src="'./exemplos/capas/' + item.image + '.svg'" alt="" class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]" />
          <Tag v-if="item.badge" tone="brand" class="absolute right-2 top-2">{{ item.badge }}</Tag></div>
        <div class="p-4"><Tag>{{ item.type }}</Tag><p class="mt-2 font-semibold">{{ item.title }}</p></div>
      </Card>
    </Carousel>`,
  }),
}

export const UmPorVez = {
  name: 'Um por vez, com posição',
  args: { label: 'Destaques', counter: true },
  render: (args) => ({
    components: { Carousel },
    setup: () => ({ args, items: items.slice(0, 4) }),
    template: `<Carousel v-bind="args">
      <figure v-for="item in items" :key="item.title" class="w-full"><img :src="'./exemplos/capas/' + item.image + '.svg'" :alt="item.title" class="aspect-video w-full object-cover" /><figcaption class="mt-2 text-sm text-muted-foreground">{{ item.title }}</figcaption></figure>
    </Carousel>`,
  }),
}
