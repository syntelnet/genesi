import { MapPin } from 'lucide-vue-next'
import Tag from './Tag.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Classificar: tipo, categoria, papel de uma pessoa.',
  avoid: 'Para situação, `StatusIndicator`. Para contagem, `Badge`. Tag não é botão: para filtrar, `ChipGroup`.',
  content: 'Uma ou duas palavras, com os mesmos nomes em todas as telas.',
}

export default {
  id: 'padrões-tag',
  title: 'Componentes/Dados/Tag',
  tags: ['stable'],
  component: Tag,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Classifica: tipo, categoria, papel, plano. `neutral` no dia a dia, `brand` para destacar a organização, `outline` para papel de pessoa. `size="sm"` (20 px) na densidade de documento, como currículo e relatório.',
      },
    },
  },
}

export const Tons = {
  render: () => ({
    components: { Tag },
    template: '<div class="flex flex-wrap gap-2"><Tag>Cliente</Tag><Tag tone="brand">Parceiro</Tag><Tag tone="outline">Administrador</Tag></div>',
  }),
}

// sm: a densidade de documento (currículo, relatório impresso)
export const Tamanhos = {
  render: () => ({
    components: { Tag, MapPin },
    template: `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-2"><Tag>Cliente</Tag><Tag><MapPin aria-hidden="true" />São Paulo, SP</Tag></div>
        <div class="flex flex-wrap items-center gap-1"><Tag size="sm">Cliente</Tag><Tag size="sm"><MapPin aria-hidden="true" />São Paulo, SP</Tag></div>
      </div>`,
  }),
}
